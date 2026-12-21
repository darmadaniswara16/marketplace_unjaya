import { useCallback, useEffect, useRef, useState } from 'react';
import { IconPackage, IconPlus } from './Icons';
import ProductCard from './ProductCard';
import Pagination, { usePagedList } from './Pagination';
import { useFeedback } from './FeedbackProvider';
import { apiFetch } from '../services/http';
import { isOwnerOf, isServerProduct } from '../utils/helpers';

// Pusat kelola lapak di menu Jualanku: barang dijual, barang terjual, tandai terjual, hapus.
export default function MyShopView({
    currentUser,
    products,
    theme,
    formatProduct,
    onOpenProduct,
    onMarkSold,
    onDeleteProduct,
    onAddProduct
}) {
    const { showConfirm, showToast } = useFeedback();
    const [tab, setTab] = useState('active');
    const [server, setServer] = useState({ loading: Boolean(currentUser?.id), active: [], sold: [] });
    const [busyId, setBusyId] = useState(null);
    const formatRef = useRef(formatProduct);
    useEffect(() => {
        formatRef.current = formatProduct;
    });

    const load = useCallback(async () => {
        if (!currentUser?.id) {
            setServer({ loading: false, active: [], sold: [] });
            return;
        }
        const { ok, data } = await apiFetch(`/api/users/${currentUser.id}/profile`);
        if (!ok) {
            setServer((prev) => ({ ...prev, loading: false }));
            return;
        }
        const format = formatRef.current || ((item) => item);
        setServer({ loading: false, active: (data.active || []).map(format), sold: (data.sold || []).map(format) });
    }, [currentUser?.id]);

    // Muat ulang tiap daftar barang di aplikasi berubah (tambah / hapus / tandai terjual)
    useEffect(() => {
        load();
    }, [load, products]);

    // Barang buatan lokal (server sempat mati saat diunggah) ikut ditampilkan
    const localOwn = products.filter((item) => isOwnerOf(item, currentUser) && !isServerProduct(item));
    const serverIds = new Set(server.active.map((item) => String(item.id)));
    const active = [...server.active, ...localOwn.filter((item) => !serverIds.has(String(item.id)))];
    const sold = server.sold;
    const list = tab === 'active' ? active : sold;
    const { page, totalPages, pageItems, setPage } = usePagedList(list, 8, tab);

    const manage = async (product, action) => {
        const isDelete = action === 'delete';
        const markSold = action === 'sold';
        const ok = await showConfirm({
            badge: 'Kelola Barang',
            title: isDelete ? 'Hapus Barang Ini?' : markSold ? 'Tandai Barang Terjual?' : 'Tampilkan Lagi di Beranda?',
            message: isDelete
                ? `"${product.title}" beserta fotonya akan dihapus permanen dan tidak bisa dikembalikan.`
                : markSold
                    ? `"${product.title}" tidak akan tampil lagi di beranda, tetapi tetap terlihat di profilmu sebagai barang terjual.`
                    : `"${product.title}" akan tampil kembali di beranda dan bisa dilihat pembeli.`,
            confirmText: isDelete ? 'Ya, Hapus Barang' : markSold ? 'Ya, Tandai Terjual' : 'Ya, Tampilkan',
            cancelText: 'Batal',
            danger: isDelete
        });
        if (!ok) return;
        setBusyId(product.id);
        const done = isDelete ? await onDeleteProduct(product) : await onMarkSold(product, markSold);
        setBusyId(null);
        if (done) {
            showToast({
                type: 'success',
                title: isDelete ? 'Barang Dihapus' : markSold ? 'Barang Ditandai Terjual' : 'Barang Tersedia Lagi',
                message: `"${product.title}"`
            });
            load();
        }
    };

    return (
        <div style={{ color: theme.textMain }}>
            <div className="mk-tabs" role="tablist" style={{ marginTop: 0 }}>
                <button type="button" role="tab" aria-selected={tab === 'active'} className={`mk-tab${tab === 'active' ? ' is-active' : ''}`} onClick={() => setTab('active')}>
                    Sedang Dijual<small>({active.length})</small>
                </button>
                <button type="button" role="tab" aria-selected={tab === 'sold'} className={`mk-tab${tab === 'sold' ? ' is-active' : ''}`} onClick={() => setTab('sold')}>
                    Sudah Terjual<small>({sold.length})</small>
                </button>
            </div>

            {server.loading ? (
                <div className="mk-empty">Memuat barangmu…</div>
            ) : list.length === 0 ? (
                <div className="mk-empty">
                    <IconPackage size={26} />
                    <b>{tab === 'active' ? 'Belum ada barang yang kamu jual' : 'Belum ada barang yang terjual'}</b>
                    {tab === 'active' ? 'Pasang barang preloved-mu supaya bisa ditemukan mahasiswa lain.' : 'Barang yang kamu tandai terjual akan muncul di sini.'}
                    {tab === 'active' && (
                        <div style={{ marginTop: 14 }}>
                            <button type="button" className="km-btn km-btn-primary" onClick={onAddProduct} style={{ padding: '10px 20px', fontSize: '13.5px' }}>
                                <IconPlus size={16} />
                                <span>Mulai Jual Barang</span>
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <>
                <div className="lp-grid">
                    {pageItems.map((item) => (
                        <div className="mk-card-wrap" key={item.id}>
                            <ProductCard item={item} onClick={onOpenProduct} currentUser={currentUser} />
                            <div className="mk-card-actions">
                                <button type="button" disabled={busyId === item.id} onClick={() => manage(item, tab === 'active' ? 'sold' : 'available')}>
                                    {tab === 'active' ? 'Tandai Terjual' : 'Tersedia Lagi'}
                                </button>
                                <button type="button" className="is-danger" disabled={busyId === item.id} onClick={() => manage(item, 'delete')}>
                                    Hapus
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
                <Pagination page={page} totalPages={totalPages} onChange={setPage} label="Halaman barang Jualanku" />
                </>
            )}
        </div>
    );
}
