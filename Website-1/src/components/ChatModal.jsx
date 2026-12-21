import { useState, useEffect, useRef, useCallback } from 'react';
import {
    IconX,
    IconMessageCircle,
    IconArrowRight,
    IconArrowLeft,
    IconSearch
} from './Icons';
import { apiFetch, absoluteUrl } from '../services/http';
import { getInitials, presenceText } from '../utils/helpers';
import { loadDemoThreads, appendDemoMessage, demoAutoReply, demoKey, isDemoKey, withDemoPresence } from '../utils/demoChat';

const AVATAR_GRADIENTS = [
    'linear-gradient(135deg, #2f7d5b 0%, #256b4c 100%)',
    'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
    'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    'linear-gradient(135deg, #ec4899 0%, #db2777 100%)'
];

const QUICK_REPLIES = [
    'Halo kak, barangnya masih ready?',
    'Bisa COD di kampus UNJAYA?',
    'Boleh nego tipis kak?',
    'Kondisi minusnya apa saja ya?'
];

const LIST_POLL_MS = 5000;
const ROOM_POLL_MS = 3000;

const formatPrice = (price) => Number(price || 0).toLocaleString('id-ID');
const clock = (ms) => new Date(ms).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
const startOfToday = () => new Date(new Date().setHours(0, 0, 0, 0)).getTime();

function listTime(ms) {
    if (ms >= startOfToday()) return clock(ms);
    if (ms >= startOfToday() - 86400000) return 'Kemarin';
    return new Date(ms).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function dayLabel(ms) {
    if (ms >= startOfToday()) return 'Hari ini';
    if (ms >= startOfToday() - 86400000) return 'Kemarin';
    return new Date(ms).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function Avatar({ peer, size = 42, showDot = false }) {
    const seed = [...String(peer?.id ?? '0')].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    const gradient = AVATAR_GRADIENTS[seed % AVATAR_GRADIENTS.length];
    return (
        <span className="mk-contact-avatar">
            <span className="mk-avatar-sm" style={{ width: size, height: size, background: peer?.avatarUrl ? undefined : gradient, fontSize: size < 40 ? 12 : 13 }}>
                {peer?.avatarUrl ? <img src={peer.avatarUrl} alt="" /> : getInitials(peer?.name)}
            </span>
            {showDot && peer?.online && <span className="mk-dot" />}
        </span>
    );
}

export default function ChatModal({
    isOpen,
    onClose,
    currentUser,
    initialSeller = null,
    theme,
    onOpenSeller,
    onUnreadChange
}) {
    const [conversations, setConversations] = useState([]);
    const [listLoaded, setListLoaded] = useState(false);
    const [activeId, setActiveId] = useState(null);
    const [room, setRoom] = useState({ peerId: null, peer: null, messages: [], loaded: false });
    const [contactSearch, setContactSearch] = useState('');
    const [mobileView, setMobileView] = useState('list');
    const [draft, setDraft] = useState('');
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');
    const [contextProduct, setContextProduct] = useState(null);
    const [demoThreads, setDemoThreads] = useState(loadDemoThreads);

    const activeIdRef = useRef(null);
    const endRef = useRef(null);
    const lastMsgIdRef = useRef(null);
    const draftRef = useRef(null);
    useEffect(() => {
        activeIdRef.current = activeId;
    }, [activeId]);

    const myId = currentUser?.id;

    // Daftar percakapan
    const loadList = useCallback(async () => {
        const { ok, data } = await apiFetch('/api/chats');
        if (!ok) return;
        setConversations(data.conversations || []);
        setListLoaded(true);
        onUnreadChange?.(data.unreadTotal || 0);
    }, [onUnreadChange]);

    // Isi ruang aktif; markRead=1 menandai pesan masuk sudah dibaca
    const loadRoom = useCallback(async (peerId) => {
        const { ok, data } = await apiFetch(`/api/chats/${peerId}/messages?markRead=1`);
        if (activeIdRef.current !== peerId) return;
        if (!ok) {
            if (data.message) setError(data.message);
            return;
        }
        setRoom((prev) => {
            const same = prev.peerId === peerId
                && prev.messages.length === data.messages.length
                && prev.messages.every((m, i) => m.id === data.messages[i].id && m.readAt === data.messages[i].readAt)
                && prev.peer?.online === data.peer.online
                && prev.peer?.lastSeenAt === data.peer.lastSeenAt;
            return same ? prev : { peerId, peer: data.peer, messages: data.messages, loaded: true };
        });
    }, []);

    // Saat modal dibuka: tentukan ruang awal
    useEffect(() => {
        if (!isOpen) return;
        setError('');
        setDraft('');
        setContactSearch('');
        setListLoaded(false);
        setDemoThreads(loadDemoThreads());
        const productContext = initialSeller?.productId ? {
            id: initialSeller.productId,
            title: initialSeller.productTitle,
            price: initialSeller.productPrice,
            image: initialSeller.productImage,
            condition: initialSeller.productCondition,
            location: initialSeller.productLocation
        } : null;
        if (initialSeller?.demo && initialSeller.name) {
            setActiveId(demoKey(initialSeller.name));
            setMobileView('room');
            setContextProduct(productContext);
        } else if (initialSeller?.userId && String(initialSeller.userId) !== String(myId)) {
            setActiveId(String(initialSeller.userId));
            setMobileView('room');
            setContextProduct(productContext);
        } else {
            setActiveId(null);
            setMobileView('list');
            setContextProduct(null);
        }
        setRoom({ peerId: null, peer: null, messages: [], loaded: false });
    }, [isOpen, initialSeller, myId]);

    useEffect(() => {
        const sync = () => setDemoThreads(loadDemoThreads());
        window.addEventListener('km_demo_threads_updated', sync);
        return () => window.removeEventListener('km_demo_threads_updated', sync);
    }, []);

    const demoConversations = Object.values(demoThreads)
        .filter((thread) => thread?.messages?.length)
        .map((thread) => ({ peer: withDemoPresence(thread.peer), last: thread.messages[thread.messages.length - 1], unread: 0 }));
    const allConversations = [...conversations, ...demoConversations]
        .sort((a, b) => b.last.createdAt - a.last.createdAt);

    useEffect(() => {
        if (!isOpen || !currentUser) return undefined;
        loadList();
        const timer = setInterval(() => {
            if (document.visibilityState === 'visible') loadList();
        }, LIST_POLL_MS);
        return () => clearInterval(timer);
    }, [isOpen, currentUser, loadList]);

    // Desktop: buka percakapan teratas bila belum ada yang dipilih
    useEffect(() => {
        if (!isOpen || activeId || allConversations.length === 0) return;
        if (window.matchMedia('(min-width: 721px)').matches) {
            setActiveId(String(allConversations[0].peer.id));
        }
    }, [isOpen, activeId, allConversations]);

    useEffect(() => {
        if (!isOpen || !activeId || isDemoKey(activeId)) return undefined;
        loadRoom(activeId);
        const timer = setInterval(() => {
            if (document.visibilityState === 'visible') loadRoom(activeId);
        }, ROOM_POLL_MS);
        return () => clearInterval(timer);
    }, [isOpen, activeId, loadRoom]);

    const activeMessages = isDemoKey(activeId) ? (demoThreads[activeId]?.messages || []) : room.messages;
    useEffect(() => {
        const last = activeMessages[activeMessages.length - 1]?.id ?? null;
        if (last !== lastMsgIdRef.current) {
            lastMsgIdRef.current = last;
            endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }
    }, [activeMessages]);

    useEffect(() => {
        lastMsgIdRef.current = null;
    }, [activeId]);

    if (!isOpen || !currentUser) return null;

    const safeTheme = {
        surfaceBg: theme?.surfaceBg || '#ffffff',
        textMain: theme?.textMain || '#0f172a',
        border: theme?.border || '#e2e8f0'
    };

    const activeIsDemo = isDemoKey(activeId);
    const activeConv = allConversations.find((c) => String(c.peer.id) === activeId) || null;
    const seedMatches = initialSeller && (initialSeller.demo
        ? demoKey(initialSeller.name) === activeId
        : String(initialSeller.userId) === activeId);
    const seedPeer = seedMatches
        ? { id: activeId, name: initialSeller.name || 'Mahasiswa UNJAYA', prodi: initialSeller.prodi || '', avatarUrl: '', online: false, lastSeenAt: null, demo: Boolean(initialSeller.demo) }
        : null;
    const rawPeer = activeIsDemo
        ? (demoThreads[activeId]?.peer || activeConv?.peer || seedPeer)
        : ((room.peerId === activeId && room.peer) || activeConv?.peer || seedPeer);
    const peer = withDemoPresence(rawPeer);

    const statusLabel = peer ? presenceText(peer) : '';
    const messages = activeIsDemo ? activeMessages : (room.peerId === activeId ? room.messages : []);
    const roomReady = activeIsDemo ? true : (room.loaded && room.peerId === activeId);

    const filtered = allConversations.filter((c) =>
        c.peer.name.toLowerCase().includes(contactSearch.toLowerCase()) ||
        String(c.peer.prodi || '').toLowerCase().includes(contactSearch.toLowerCase())
    );

    const send = async (text, productId) => {
        const body = String(text || '').trim();
        if (!body || !activeId || sending) return;

        if (activeIsDemo && peer) {
            const product = contextProduct
                ? { id: contextProduct.id, title: contextProduct.title, price: contextProduct.price, image: contextProduct.image, status: 'active' }
                : null;
            appendDemoMessage(peer, { mine: true, body, product });
            const ctx = contextProduct;
            setTimeout(() => {
                appendDemoMessage(peer, { mine: false, body: demoAutoReply(body, ctx?.condition, ctx?.location) });
            }, 1100);
            setDraft('');
            setContextProduct(null);
            if (draftRef.current) draftRef.current.style.height = 'auto';
            return;
        }

        setSending(true);
        setError('');
        const attached = productId ?? contextProduct?.id ?? undefined;
        const { ok, data } = await apiFetch(`/api/chats/${activeId}/messages`, {
            method: 'POST',
            json: { body, productId: attached }
        });
        setSending(false);
        if (!ok) {
            setError(data.message || 'Pesan gagal dikirim. Coba lagi.');
            return;
        }
        setRoom((prev) => ({
            peerId: activeId,
            peer: prev.peerId === activeId && prev.peer ? prev.peer : peer,
            loaded: true,
            messages: prev.peerId === activeId ? [...prev.messages, data.message] : [data.message]
        }));
        setDraft('');
        setContextProduct(null);
        if (draftRef.current) draftRef.current.style.height = 'auto';
        loadList();
    };

    const sendProductInterest = () => {
        if (!contextProduct) return;
        send(
            `Halo kak, saya tertarik dengan "${contextProduct.title}" (Rp${formatPrice(contextProduct.price)}). Apakah masih tersedia?`,
            contextProduct.id
        );
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            send(draft);
        }
    };

    const handleInput = (e) => {
        setDraft(e.target.value);
        e.target.style.height = 'auto';
        e.target.style.height = `${Math.min(e.target.scrollHeight, 110)}px`;
    };

    const selectConversation = (id) => {
        setActiveId(String(id));
        setMobileView('room');
        setError('');
        setContextProduct(null);
    };

    const rendered = [];
    let lastDay = '';
    messages.forEach((m) => {
        const day = new Date(m.createdAt).toDateString();
        if (day !== lastDay) {
            lastDay = day;
            rendered.push(<div key={`day-${m.id}`} className="mk-day">{dayLabel(m.createdAt)}</div>);
        }
        rendered.push(
            <div key={m.id} className={`mk-bubble${m.mine ? ' is-mine' : ''}`}>
                {m.product && (
                    <div className="mk-bubble-product">
                        {m.product.image ? <img src={absoluteUrl(m.product.image)} alt="" /> : <span style={{ width: 38, height: 38 }} />}
                        <div>
                            <b>{m.product.deleted ? 'Barang sudah dihapus' : m.product.title}</b>
                            {!m.product.deleted && <span>Rp{formatPrice(m.product.price)}{m.product.status === 'sold' ? ' · Terjual' : ''}</span>}
                        </div>
                    </div>
                )}
                {m.body}
                <div className="mk-bubble-meta">
                    <span>{clock(m.createdAt)}</span>
                    {m.mine && <span className={`mk-tick${m.readAt ? ' is-read' : ''}`} title={m.readAt ? 'Sudah dibaca' : 'Terkirim'}>{m.readAt ? '✓✓' : '✓'}</span>}
                </div>
            </div>
        );
    });

    return (
        <div
            className="km-modal-overlay"
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(6, 15, 11, 0.72)',
                backdropFilter: 'blur(8px)',
                zIndex: 1350,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px'
            }}
        >
            <div
                className="km-modal-card km-mp-chat-modal"
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '100%',
                    maxWidth: '980px',
                    height: 'min(640px, 90vh)',
                    minHeight: '420px',
                    backgroundColor: safeTheme.surfaceBg,
                    color: safeTheme.textMain,
                    border: `1px solid ${safeTheme.border}`,
                    borderRadius: '24px',
                    display: 'flex',
                    overflow: 'hidden',
                    boxShadow: '0 28px 72px rgba(0, 0, 0, 0.35)'
                }}
            >
                <aside className={`mk-chat-sidebar${mobileView === 'room' && activeId ? ' is-hidden-mobile' : ''}`}>
                    <div className="mk-chat-sidehead">
                        <div className="mk-chat-title">
                            <div className="mk-chat-title-l">
                                <span className="mk-chat-logo"><IconMessageCircle size={17} /></span>
                                <span className="font-display">Chat</span>
                                {allConversations.length > 0 && <span className="mk-badge" style={{ background: '#ecfdf5', color: '#256b4c' }}>{allConversations.length}</span>}
                            </div>
                            <button type="button" className="mk-chat-close" onClick={onClose} aria-label="Tutup chat">
                                <IconX size={15} />
                            </button>
                        </div>
                        <div className="mk-chat-search">
                            <IconSearch size={14} />
                            <input
                                type="text"
                                value={contactSearch}
                                onChange={(e) => setContactSearch(e.target.value)}
                                placeholder="Cari obrolan..."
                            />
                        </div>
                    </div>

                    <div className="mk-chat-list">
                        {filtered.length === 0 ? (
                            <div className="mk-chat-empty">
                                <b>{!listLoaded && allConversations.length === 0 ? 'Memuat percakapan…' : allConversations.length === 0 ? 'Belum ada percakapan' : 'Obrolan tidak ditemukan'}</b>
                                {(listLoaded || allConversations.length > 0) && (allConversations.length === 0
                                    ? 'Buka halaman barang lalu tekan "Chat Penjual di Aplikasi" untuk mulai berdiskusi atau janjian COD.'
                                    : 'Coba kata kunci nama atau prodi yang lain.')}
                            </div>
                        ) : filtered.map((c) => (
                            <button
                                key={c.peer.id}
                                type="button"
                                className={`mk-contact${Number(c.peer.id) === activeId ? ' is-active' : ''}`}
                                onClick={() => selectConversation(c.peer.id)}
                            >
                                <Avatar peer={c.peer} showDot />
                                <span className="mk-contact-body">
                                    <span className="mk-contact-row">
                                        <span className="mk-contact-name">{c.peer.name}</span>
                                        <span className={`mk-contact-time${c.unread ? ' is-unread' : ''}`}>{listTime(c.last.createdAt)}</span>
                                    </span>
                                    <span className="mk-contact-row">
                                        <span className="mk-contact-prev">{c.last.mine ? 'Anda: ' : ''}{c.last.body}</span>
                                        {c.unread > 0 && <span className="mk-badge">{c.unread > 99 ? '99+' : c.unread}</span>}
                                    </span>
                                </span>
                            </button>
                        ))}
                    </div>
                </aside>

                {peer ? (
                    <section className={`mk-chat-room${mobileView === 'list' ? ' is-hidden-mobile' : ''}`}>
                        <header className="mk-chat-roomhead">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                                <button type="button" className="mk-chat-back" onClick={() => setMobileView('list')} aria-label="Kembali ke daftar chat">
                                    <IconArrowLeft size={16} />
                                </button>
                                <button type="button" className="mk-chat-peer" onClick={() => onOpenSeller?.(peer.demo ? { name: peer.name } : { userId: peer.id, name: peer.name })} title={`Lihat profil ${peer.name}`}>
                                    <Avatar peer={peer} size={38} showDot />
                                    <span style={{ minWidth: 0 }}>
                                        <span className="mk-chat-peer-name" style={{ display: 'block' }}>{peer.name}</span>
                                        {statusLabel && (
                                            <span className={`mk-chat-peer-status${peer.online ? ' is-online' : ''}`} style={{ display: 'block' }}>
                                                {statusLabel}
                                            </span>
                                        )}
                                    </span>
                                </button>
                            </div>
                            <button type="button" className="mk-chat-xclose" onClick={onClose} aria-label="Tutup chat">
                                <IconX size={16} />
                            </button>
                        </header>

                        {contextProduct && (
                            <div className="mk-chat-product">
                                {contextProduct.image ? <img src={contextProduct.image} alt="" /> : <span className="ph" />}
                                <div className="mk-chat-product-info">
                                    <b>{contextProduct.title}</b>
                                    <span>Rp{formatPrice(contextProduct.price)}</span>
                                </div>
                                <button type="button" onClick={sendProductInterest} disabled={sending}>Kirim info barang</button>
                            </div>
                        )}

                        <div className="mk-chat-msgs">
                            {rendered.length === 0 && (
                                <div className="mk-chat-empty" style={{ margin: 'auto' }}>
                                    <b>{roomReady ? 'Mulai percakapan' : 'Memuat pesan…'}</b>
                                    {roomReady && `Sapa ${peer.name.split(' ')[0]} atau pilih pesan cepat di bawah.`}
                                </div>
                            )}
                            {rendered}
                            <div ref={endRef} />
                        </div>

                        {error && <div className="mk-chat-error" role="alert">⚠️ {error}</div>}

                        {messages.length === 0 && roomReady && (
                            <div className="mk-chat-quick">
                                {QUICK_REPLIES.map((text) => (
                                    <button key={text} type="button" onClick={() => send(text)} disabled={sending}>{text}</button>
                                ))}
                            </div>
                        )}

                        <form className="mk-chat-compose" onSubmit={(e) => { e.preventDefault(); send(draft); }}>
                            <textarea
                                ref={draftRef}
                                rows={1}
                                value={draft}
                                maxLength={1000}
                                onChange={handleInput}
                                onKeyDown={handleKeyDown}
                                placeholder="Tulis pesan…"
                                aria-label="Tulis pesan"
                            />
                            <button type="submit" className="mk-chat-send" disabled={!draft.trim() || sending} aria-label="Kirim pesan">
                                <IconArrowRight size={18} />
                            </button>
                        </form>
                    </section>
                ) : (
                    <section className={`mk-chat-room${mobileView === 'list' ? ' is-hidden-mobile' : ''}`}>
                        <div className="mk-chat-placeholder" style={{ position: 'relative' }}>
                            <button type="button" className="mk-chat-xclose" onClick={onClose} aria-label="Tutup chat" style={{ position: 'absolute', top: 12, right: 12 }}>
                                <IconX size={16} />
                            </button>
                            <div>
                                <IconMessageCircle size={34} />
                                <p style={{ margin: '10px 0 0' }}>Pilih percakapan di samping untuk mulai mengobrol.</p>
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}
