import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { IconArrowLeft, IconMessageCircle, IconWhatsApp, IconShieldCheck, IconPackage } from './Icons';
import ProductCard from './ProductCard';
import Pagination, { usePagedList } from './Pagination';
import { apiFetch } from '../services/http';
import { getInitials, presenceText, toWaLink } from '../utils/helpers';
import { demoPresence } from '../utils/demoChat';

const sameName = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();

export default function SellerProfileView({
    userId = null,
    sellerName = '',
    localProducts = [],
    currentUser,
    theme,
    backLabel = 'Kembali',
    onBack,
    onOpenProduct,
    onChatSeller,
    onEditProfile,
    formatProduct,
    wishlistIds = [],
    onToggleWishlist
}) {
    const hasAccount = userId !== null && userId !== undefined;
    const [state, setState] = useState({ loading: hasAccount, error: '', user: null, active: [], sold: [] });
    const [tab, setTab] = useState('active');
    const formatRef = useRef(formatProduct);
    useEffect(() => {
        formatRef.current = formatProduct;
    });

    const isMe = Boolean(hasAccount && currentUser && Number(currentUser.id) === Number(userId));

    const load = useCallback(async (silent = false) => {
        const { ok, data } = await apiFetch(`/api/users/${userId}/profile`);
        if (!ok) {
            if (!silent) {
                setState({ loading: false, error: data.message || 'Profil penjual tidak bisa dimuat.', user: null, active: [], sold: [] });
            }
            return;
        }
        const format = formatRef.current || ((item) => item);
        setState({
            loading: false,
            error: '',
            user: data.user,
            active: (data.active || []).map(format),
            sold: (data.sold || []).map(format)
        });
    }, [userId]);

    useEffect(() => {
        setTab('active');
        if (!hasAccount) return undefined;
        setState((prev) => ({ ...prev, loading: true }));
        load();
        // Status online diperbarui berkala selama halaman terbuka & terlihat
        const timer = setInterval(() => {
            if (document.visibilityState === 'visible') load(true);
        }, 30000);
        return () => clearInterval(timer);
    }, [userId, hasAccount, load]);

    // Penjual tanpa akun (barang contoh): profil dibangun dari barang yang ia jual di katalog
    const localProfile = useMemo(() => {
        if (hasAccount) return null;
        const items = localProducts.filter((item) => sameName(item.seller, sellerName));
        const first = items[0] || {};
        return {
            user: {
                id: null,
                name: first.seller || sellerName || 'Mahasiswa UNJAYA',
                prodi: first.prodi || 'Mahasiswa UNJAYA',
                fakultas: '',
                angkatan: '',
                whatsapp: first.whatsapp || '',
                avatarUrl: first.sellerAvatar || '',
                joinedAt: null,
                online: false,
                lastSeenAt: null,
                demo: true
            },
            active: items,
            sold: []
        };
    }, [hasAccount, localProducts, sellerName]);

    const view = hasAccount ? state : { loading: false, error: '', ...localProfile };
    const { user, active, sold, loading, error } = view;
    const list = tab === 'active' ? active : sold;
    const { page, totalPages, pageItems, setPage } = usePagedList(list, 8, tab);
    const avatar = isMe ? (currentUser.avatarUrl || user?.avatarUrl) : user?.avatarUrl;
    const joined = user?.joinedAt
        ? new Date(user.joinedAt).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
        : '';

    return (
        <div className="mk-profile" style={{ color: theme.textMain }}>
            <div className="mk-profile-top">
                <button type="button" onClick={onBack} className="km-back-btn" style={{ backgroundColor: '#fff', color: theme.textMain, border: '1.5px solid #cbd5e1' }}>
                    <IconArrowLeft size={19} />
                    <span>{backLabel}</span>
                </button>
            </div>

            {loading ? (
                <div className="mk-empty">Memuat profil…</div>
            ) : error ? (
                <div className="mk-empty">
                    <b>Profil tidak tersedia</b>
                    {error}
                </div>
            ) : (
                <>
                    <section className="mk-hero" aria-label={`Profil ${user.name}`}>
                        <div className="mk-avatar">
                            {avatar ? <img src={avatar} alt={user.name} /> : getInitials(user.name)}
                        </div>
                        <div>
                            <h1 className="font-display">{isMe ? `${user.name} (Kamu)` : user.name}</h1>
                            <div className="mk-hero-meta">
                                <span>{user.prodi}</span>
                                {user.fakultas && <span>{user.fakultas.replace(/\s*\([^)]*\)/, '')}</span>}
                                {user.angkatan && <span>Angkatan {user.angkatan}</span>}
                                {joined && <span>Bergabung {joined}</span>}
                            </div>
                            {!isMe && (() => {
                                const presence = user.demo ? demoPresence(user.name) : user;
                                return <span className={`mk-presence${presence.online ? ' is-online' : ''}`}>{presenceText(presence)}</span>;
                            })()}
                            <div className="mk-stats">
                                <div className="mk-stat"><b>{active.length}</b><span>Sedang dijual</span></div>
                                <div className="mk-stat"><b>{sold.length}</b><span>Sudah terjual</span></div>
                            </div>
                            <div className="mk-hero-actions">
                                {isMe ? (
                                    <>
                                        <button
                                            type="button"
                                            className="km-btn km-btn-primary"
                                            onClick={onEditProfile}
                                        >
                                            <IconShieldCheck size={16} />
                                            <span>Edit Profil</span>
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            type="button"
                                            className="km-btn km-btn-primary"
                                            onClick={() => onChatSeller?.(user.demo
                                                ? { demo: true, name: user.name, prodi: user.prodi }
                                                : { userId: user.id, name: user.name, prodi: user.prodi })}
                                        >
                                            <IconMessageCircle size={16} />
                                            <span>Chat</span>
                                        </button>
                                        {user.whatsapp && (
                                            <a
                                                className="km-btn"
                                                href={toWaLink(user.whatsapp, `Halo ${user.name}, saya lihat profilmu di LanjutPakai UNJAYA.`)}
                                                target="_blank"
                                                rel="noreferrer"
                                                style={{ border: '1px solid #cfe0d5', background: '#fff', color: '#14321f', textDecoration: 'none' }}
                                            >
                                                <IconWhatsApp size={16} />
                                                <span>WhatsApp</span>
                                            </a>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </section>

                    <div className="mk-tabs" role="tablist">
                        <button type="button" role="tab" aria-selected={tab === 'active'} className={`mk-tab${tab === 'active' ? ' is-active' : ''}`} onClick={() => setTab('active')}>
                            Dijual<small>({active.length})</small>
                        </button>
                        <button type="button" role="tab" aria-selected={tab === 'sold'} className={`mk-tab${tab === 'sold' ? ' is-active' : ''}`} onClick={() => setTab('sold')}>
                            Terjual<small>({sold.length})</small>
                        </button>
                    </div>

                    {list.length === 0 ? (
                        <div className="mk-empty">
                            <IconPackage size={26} />
                            <b>{tab === 'active' ? 'Belum ada barang yang dijual' : 'Belum ada barang yang terjual'}</b>
                            {tab === 'active'
                                ? (isMe ? 'Pasang barang preloved-mu dari tombol Jual di beranda.' : 'Penjual ini belum memasang barang.')
                                : (isMe ? 'Barang yang kamu tandai terjual akan muncul di sini.' : 'Riwayat barang terjual penjual ini akan tampil di sini.')}
                        </div>
                    ) : (
                        <>
                        <div className="lp-grid">
                            {pageItems.map((item) => (
                                <ProductCard
                                    key={item.id}
                                    item={item}
                                    onClick={onOpenProduct}
                                    currentUser={currentUser}
                                    isWishlisted={wishlistIds.includes(String(item.id))}
                                    onToggleWishlist={tab === 'active' ? onToggleWishlist : undefined}
                                />
                            ))}
                        </div>
                        <Pagination page={page} totalPages={totalPages} onChange={setPage} label="Halaman barang penjual" />
                        </>
                    )}
                </>
            )}
        </div>
    );
}
