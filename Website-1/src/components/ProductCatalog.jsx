import ProductCard from './ProductCard';
import Pagination, { usePagedList } from './Pagination';
import { IconSearch } from './Icons';

export default function ProductCatalog({
    products = [],
    onSelectProduct,
    onResetFilter,
    theme,
    currentUser,
    wishlistIds = [],
    onToggleWishlist,
    onOpenSeller
}) {
    const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches;
    const perPage = isMobile ? 8 : 12;
    const listKey = products.map((p) => p.id || p._id).join();
    const { page, totalPages, pageItems, setPage } = usePagedList(products, perPage, listKey);
    const goTo = (next) => {
        setPage(next);
        document.querySelector('.lp-catalog')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="km-section-pad lp-catalog" style={{ maxWidth: '1440px', margin: '0 auto', padding: '0 32px 48px' }}>
            {products.length === 0 ? (
                <div style={{
                    backgroundColor: theme.surfaceBg,
                    border: `1px solid ${theme.border}`,
                    borderRadius: '20px',
                    padding: '48px 24px',
                    textAlign: 'center',
                    marginTop: '8px'
                }}>
                    <div style={{
                        width: '48px', height: '48px', borderRadius: '50%',
                        backgroundColor: 'rgba(76, 172, 141, 0.12)',
                        color: theme.accentGreen,
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        marginBottom: '12px'
                    }}>
                        <IconSearch size={22} />
                    </div>
                    <h3 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: '700', color: theme.textMain }}>
                        Belum ada barang di sini
                    </h3>
                    <p style={{ margin: '0 0 18px 0', fontSize: '13px', color: theme.textMuted }}>
                        Coba pilih kategori lain atau kembali ke semua katalog.
                    </p>
                    {onResetFilter && (
                        <button
                            type="button"
                            onClick={onResetFilter}
                            className="km-btn km-btn-primary"
                            style={{ padding: '9px 20px', fontSize: '13px' }}
                        >
                            Lihat Semua Barang
                        </button>
                    )}
                </div>
            ) : (
                <div className="lp-grid">
                    {pageItems.map((item) => {
                        const pid = String(item.id || item._id);
                        return (
                            <ProductCard
                                key={pid}
                                item={item}
                                onClick={onSelectProduct}
                                currentUser={currentUser}
                                isWishlisted={wishlistIds.includes(pid)}
                                onToggleWishlist={onToggleWishlist}
                                onOpenSeller={onOpenSeller}
                            />
                        );
                    })}
                </div>
            )}
            <Pagination page={page} totalPages={totalPages} onChange={goTo} label="Halaman katalog" />
        </div>
    );
}
