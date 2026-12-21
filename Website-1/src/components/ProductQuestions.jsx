import { useCallback, useEffect, useRef, useState } from 'react';
import { IconMessageCircle } from './Icons';
import { useFeedback } from './FeedbackProvider';
import { apiFetch } from '../services/http';
import { isServerProduct, presenceText } from '../utils/helpers';

const POLL_MS = 8000;

const clock = (ms) => new Date(ms).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

function stamp(ms) {
    const start = new Date(new Date().setHours(0, 0, 0, 0)).getTime();
    if (ms >= start) return `Hari ini, ${clock(ms)}`;
    if (ms >= start - 86400000) return `Kemarin, ${clock(ms)}`;
    return `${new Date(ms).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}, ${clock(ms)}`;
}

/**
 * Kotak "Tanya Penjual" pada halaman barang. Semua pertanyaan dikirim sebagai pesan chat sungguhan
 * ke penjual (lengkap dengan kartu barang), sehingga balasan penjual tampil di sini dan di menu Chat.
 *  - Pembeli : form tanya + percakapan dengan penjual tentang barang ini.
 *  - Penjual : daftar pertanyaan masuk dari pembeli + tombol balas lewat Chat.
 */
export default function ProductQuestions({
    product,
    currentUser,
    theme,
    isDark,
    isOwner,
    softSurface,
    subtleCard,
    onOpenAuth,
    onChatWith,
    onSellerPresence
}) {
    const { showToast } = useFeedback();
    const [state, setState] = useState({ loading: true, connected: false, role: 'buyer', seller: null, messages: [], questions: [] });
    const [text, setText] = useState('');
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');
    const presenceRef = useRef(onSellerPresence);
    useEffect(() => {
        presenceRef.current = onSellerPresence;
    });

    const serverProduct = isServerProduct(product);
    const fromDb = /^\d+$/.test(String(product?.id ?? ''));
    const productId = product?.id;
    const userId = currentUser?.id;

    const load = useCallback(async () => {
        if (!userId || !serverProduct) {
            setState({ loading: false, connected: false, role: 'buyer', seller: null, messages: [], questions: [] });
            return;
        }
        const { ok, data } = await apiFetch(`/api/products/${productId}/questions`);
        if (!ok) {
            setState((prev) => ({ ...prev, loading: false }));
            return;
        }
        setState({
            loading: false,
            connected: Boolean(data.connected),
            role: data.role || 'buyer',
            seller: data.seller || null,
            messages: data.messages || [],
            questions: data.questions || []
        });
        presenceRef.current?.(data.seller || null);
    }, [userId, serverProduct, productId]);

    useEffect(() => {
        setState((prev) => ({ ...prev, loading: true }));
        load();
        const timer = setInterval(() => {
            if (document.visibilityState === 'visible') load();
        }, POLL_MS);
        return () => clearInterval(timer);
    }, [load]);

    const sellerId = product?.userId;
    const sellerName = product?.seller || 'penjual';
    const firstName = String(sellerName).split(' ')[0];

    const submit = async (e) => {
        e.preventDefault();
        const body = text.trim();
        if (!body || sending) return;
        setSending(true);
        setError('');
        const { ok, data } = await apiFetch(`/api/chats/${sellerId}/messages`, {
            method: 'POST',
            json: { body, productId }
        });
        setSending(false);
        if (!ok) {
            if (data.code !== 'AUTH_REQUIRED') {
                setError(data.message || 'Pertanyaan belum terkirim. Coba lagi sebentar lagi.');
            }
            return;
        }
        setText('');
        setState((prev) => ({ ...prev, connected: true, messages: [...prev.messages, data.message] }));
        showToast({
            type: 'success',
            title: 'Pertanyaan terkirim',
            message: `${firstName} akan membalas di sini dan lewat menu Chat.`
        });
        load();
    };

    const openChat = (info) => onChatWith?.(info);

    const wrapStyle = {
        backgroundColor: softSurface,
        border: `1px solid ${theme.border}`,
        borderRadius: '22px',
        padding: '18px 20px'
    };

    // ===== Penjual: pertanyaan masuk =====
    if (isOwner) {
        const { questions, loading } = state;
        return (
            <div style={wrapStyle} className="mk-qna">
                <div className="mk-qna-head">
                    <h3 className="font-display" style={{ fontSize: '15px', fontWeight: '700', margin: 0, color: theme.textMain }}>
                        Pertanyaan dari Pembeli
                    </h3>
                    {questions.length > 0 && <span className="mk-qna-count">{questions.length}</span>}
                </div>
                {!serverProduct ? (
                    <p className="mk-qna-note" style={{ color: theme.textMuted }}>Barang ini belum terhubung ke akun penjual, jadi belum bisa menerima pertanyaan.</p>
                ) : loading ? (
                    <p className="mk-qna-note" style={{ color: theme.textMuted }}>Memuat pertanyaan…</p>
                ) : questions.length === 0 ? (
                    <p className="mk-qna-note" style={{ color: theme.textMuted }}>
                        Belum ada pertanyaan. Pertanyaan pembeli tentang barang ini akan muncul di sini dan di menu Chat.
                    </p>
                ) : (
                    <div className="mk-qna-list">
                        {questions.map((q) => (
                            <div key={q.id} className="mk-qna-item" style={{ backgroundColor: subtleCard }}>
                                <div className="mk-qna-item-top">
                                    <strong style={{ color: theme.textMain }}>{q.from.name}</strong>
                                    <span className={`mk-qna-presence${q.from.online ? ' is-online' : ''}`}>{presenceText(q.from)}</span>
                                </div>
                                <p style={{ color: theme.textMain }}>{q.body}</p>
                                <div className="mk-qna-item-foot">
                                    <small style={{ color: theme.textMuted }}>{stamp(q.createdAt)}</small>
                                    <button type="button" onClick={() => openChat({ userId: q.from.id, name: q.from.name })}>
                                        <IconMessageCircle size={14} /> Balas di Chat
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    // ===== Pembeli =====
    const { messages, seller, connected, loading } = state;
    const canAsk = Boolean(currentUser && serverProduct && sellerId && connected !== false);

    return (
        <div style={wrapStyle} className="mk-qna">
            <div className="mk-qna-head">
                <h3 className="font-display" style={{ fontSize: '15px', fontWeight: '700', margin: 0, color: theme.textMain }}>
                    Tanya Penjual
                </h3>
                {seller && (
                    <span className={`mk-qna-presence${seller.online ? ' is-online' : ''}`}>{presenceText(seller)}</span>
                )}
            </div>

            {!currentUser ? (
                <div className="mk-qna-login" style={{ color: theme.textMuted }}>
                    <span>Masuk akun mahasiswa untuk bertanya langsung ke penjual.</span>
                    <button type="button" onClick={onOpenAuth} style={{ color: theme.accentGreen }}>Masuk →</button>
                </div>
            ) : !fromDb ? (
                <p className="mk-qna-note" style={{ color: theme.textMuted }}>
                    Ini barang contoh, penjualnya bukan akun terdaftar sehingga belum bisa dichat. Barang dari akun mahasiswa asli bisa ditanya langsung di sini.
                </p>
            ) : !serverProduct || !sellerId || (!loading && connected === false) ? (
                <p className="mk-qna-note" style={{ color: theme.textMuted }}>
                    Akun penjual barang ini belum terhubung ke chat aplikasi. Silakan hubungi lewat tombol WhatsApp di atas.
                </p>
            ) : (
                <>
                    {messages.length > 0 && (
                        <div className="mk-qna-thread">
                            {messages.map((m) => (
                                <div key={m.id} className={`mk-qna-bubble${m.mine ? ' is-mine' : ''}`}>
                                    <span className="mk-qna-who">{m.mine ? 'Kamu' : sellerName}</span>
                                    <p>{m.body}</p>
                                    <small>
                                        {stamp(m.createdAt)}
                                        {m.mine && <em className={m.readAt ? 'is-read' : ''}>{m.readAt ? ' ✓✓ dibaca' : ' ✓ terkirim'}</em>}
                                    </small>
                                </div>
                            ))}
                        </div>
                    )}

                    <form onSubmit={submit} className="mk-qna-form">
                        <input
                            type="text"
                            placeholder="Tanya ukuran, minus, atau janjian ketemuan..."
                            value={text}
                            maxLength={500}
                            onChange={(e) => setText(e.target.value)}
                            className="km-input"
                            style={{
                                backgroundColor: isDark ? 'rgba(8, 20, 15, 0.65)' : '#f8fafc',
                                border: `1px solid ${theme.border}`,
                                color: theme.textMain,
                                borderRadius: '9999px',
                                padding: '10px 16px'
                            }}
                        />
                        <button type="submit" disabled={!text.trim() || sending} className="km-btn km-btn-primary" style={{ padding: '10px 20px', fontSize: '13px', flexShrink: 0 }}>
                            {sending ? 'Mengirim…' : 'Kirim'}
                        </button>
                    </form>
                    {error && <div className="mk-qna-error" role="alert">⚠️ {error}</div>}

                    <div className="mk-qna-foot">
                        <small style={{ color: theme.textMuted }}>
                            {messages.length > 0 ? 'Balasan penjual muncul di sini secara otomatis.' : 'Pertanyaanmu langsung masuk ke Chat penjual.'}
                        </small>
                        <button type="button" onClick={() => openChat({ userId: sellerId, name: sellerName })} style={{ color: theme.accentGreen }}>
                            Buka di Chat →
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
