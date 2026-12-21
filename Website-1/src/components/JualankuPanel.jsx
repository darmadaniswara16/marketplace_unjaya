import { useCallback, useEffect, useRef, useState } from 'react';
import { IconPackage, IconPlus } from './Icons';
import ProductCard from './ProductCard';
import { useFeedback } from './FeedbackProvider';
import { apiFetch } from '../services/http';
import { isServerProduct } from '../utils/helpers';

const shortDate = (value) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};

/**
 * Isi menu Jualanku: barang yang sedang dijual dan yang sudah terjual.
 * Di sinilah pemilik menandai barang terjual, menampilkannya lagi, atau menghapusnya.
 */
export default function JualankuPanel({
    currentUser,
    theme,
    formatProduct,
    localProducts = [],
    matches,
    reloadKey,
    onOpenProduct,
    onMarkSold,
    onDeleteProduct,
    onSell
}) {
    const { showConfirm, showToast } = useFeedback();
    const [state, setState] = useState({ loading: true, error: '', active: [], sold: [] });
    const [tab, setTab] = useState('active');
    const [busyId, setBusyId] = useState(null);
    const formatRef = useRef(formatProduct);
    useEffect(() => {
        formatRef.current = formatProduct;
    });

    const userId = currentUser?.id;

    const load = useCallback(async () => {
        if (!userId) return;
        const { ok, data } = await apiFetch(`/api/users/${userId}/profile`);
        if (!ok) {
            setState((prev) => ({ ...prev, loading: false, error: data.message || 'Daftar jualanmu belum bisa dimuat.' }));
            return;
        }
        const format = formatRef.current || ((item) => item);
        setState({
            loading: false,
            error: '',
            active: (data.active || []).map(format),
            sold: (data.sold || []).map(format)
        });
    }, [userId]);

    useEffect(() => {
        load();
    }, [load, reloadKey]);

    const manage = async (product, action) => {
        const isDelete = action === 'delete';
        const markSold = action === 'sold';
        const ok = await showConfirm({
            badge: 'Kelola Barang',
            title: isDelete ? 'Hapus Barang Ini?' : markSold ? 'Tandai Barang Terjual?' : 'Tampilkan Lagi di Beranda?',
            message: isDelete
                ? `"${product.title}" beserta fotonya akan dihapus permanen dan tidak bisa dikembalikan.`
                : markSold
                    ? `"${product.title}" tidak akan tampil lagi di beranda, tetapi tetap tercatat di tab Terjual.`
                    : `"${product.title}" akan tampil kembali di beranda dan bisa dilihat pembeli.`,
            confirmText: isDelete ? 'Ya, Hapus Barang' : markSold ? 'Ya, Tandai Terjual' : 'Ya, Tampilkan',
            cancelText: 'Batal',
            danger: isDelete
        });
        if (!ok) return;
        setBusyId(product.id);
        const done = isDelete ? await onDeleteProduct?.(product) : await onMarkSold?.(product, markSold);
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

    const keep = (item) => (matches ? matches(item) : true);
    const serverActive = state.active.filter(keep);
    const localActive = localProducts.filter((item) => !isServerProduct(item)).filter(keep);
    const active = [...localActive, ...serverActive];
    const sold = state.sold.filter(keep);
    const list = tab === 'active' ? active : sold;

    return (
        <div className="km-section-pad mk-jualanku" style={{ maxWidth: '1440px', margin: '0 auto', padding: '0 32px 48px', color: theme.textMain }}>
            <div className="mk-tabs" role="tablist" style={{ marginTop: 4 }}>
                <button type="button" role="tab" aria-selected={tab === 'active'} className={`mk-tab${tab === 'active' ? ' is-active' : ''}`} onClick={() => setTab('active')}>
                    Dijual<small>({active.length})</small>
                </button>
                <button type="button" role="tab" aria-selected={tab === 'sold'} className={`mk-tab${tab === 'sold' ? ' is-active' : ''}`} onClick={() => setTab('sold')}>
                    Terjual<small>({sold.length})</small>
                </button>
            </div>

            {state.error && <div className="mk-chat-error" role="alert" style={{ marginBottom: 12 }}>⚠️ {state.error}</div>}

            {state.loading && list.length === 0 ? (
                <div className="mk-empty">Memuat jualanmu…</div>
            ) : list.length === 0 ? (
                <div className="mk-empty">
                    <IconPackage size={26} />
                    <b>{tab === 'active' ? 'Belum ada barang yang dijual' : 'Belum ada barang yang terjual'}</b>
                    {tab === 'active'
                        ? 'Punya buku kuliah, alat kos, atau gadget tak terpakai? Pasang iklanmu sekarang.'
                        : 'Barang yang kamu tandai terjual akan tercatat di sini.'}
                    {tab === 'active' && (
                        <button type="button" onClick={onSell} className="km-btn km-btn-primary" style={{ marginTop: 14, padding: '10px 20px', fontSize: 13 }}>
                            <IconPlus size={16} />
                            <span>Mulai Jual Barang</span>
                        </button>
                    )}
                </div>
            ) : (
                <div className="lp-grid">
                    {list.map((item) => {
                        const busy = busyId === item.id;
                        const local = !isServerProduct(item);
                        return (
                            <div className="mk-card-wrap" key={item.id}>
                                <ProductCard item={item} onClick={onOpenProduct} currentUser={currentUser} />
                                <div className="mk-card-info">
                                    {tab === 'sold'
                                        ? `Terjual ${shortDate(item.soldAt) || ''}`.trim()
                                        : `Dipasang ${shortDate(item.createdAt) || ''}`.trim()}
                                </div>
                                <div className={`mk-card-actions${local ? ' is-single' : ''}`}>
                                    {!local && (
                                        <button type="button" disabled={busy} onClick={() => manage(item, tab === 'active' ? 'sold' : 'available')}>
                                            {tab === 'active' ? 'Tandai Terjual' : 'Tersedia Lagi'}
                                        </button>
                                    )}
                                    <button type="button" className="is-danger" disabled={busy} onClick={() => manage(item, 'delete')}>
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
