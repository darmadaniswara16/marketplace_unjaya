import { useEffect, useRef, useState } from 'react';
import ProductCard from './ProductCard';
import { IconSearch } from './Icons';

export default function ProductCatalog({
    products = [],
    onSelectProduct,
    onResetFilter,
    theme,
    currentUser,
    wishlistIds = [],
    onToggleWishlist
}) {
    const PER_PAGE = 12;
    const listKey = products.map((p) => p.id || p._id).join();
    const [pager, setPager] = useState({ key: listKey, page: 1 });
    const totalPages = Math.max(1, Math.ceil(products.length / PER_PAGE));
    const page = pager.key === listKey ? Math.min(pager.page, totalPages) : 1;
    const goTo = (next) => {
        setPager({ key: listKey, page: next });
        document.querySelector('.lp-catalog')?.scrollIntoView({ behavior: 'smooth' });
    };

    const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches;
    const [more, setMore] = useState({ key: listKey, count: PER_PAGE });
    const sentinelRef = useRef(null);
    const visibleCount = more.key === listKey ? more.count : PER_PAGE;
    useEffect(() => {
        if (!isMobile || !sentinelRef.current) return undefined;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) setMore((m) => ({ key: listKey, count: (m.key === listKey ? m.count : PER_PAGE) + PER_PAGE }));
        }, { rootMargin: '500px' });
        observer.observe(sentinelRef.current);
        return () => observer.disconnect();
    }, [isMobile, listKey, visibleCount]);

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
                        backgroundColor: 'rgba(90, 158, 124, 0.12)',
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
                    {(isMobile ? products.slice(0, visibleCount) : products.slice((page - 1) * PER_PAGE, page * PER_PAGE)).map((item) => {
                        const pid = String(item.id || item._id);
                        return (
                            <ProductCard
                                key={pid}
                                item={item}
                                onClick={onSelectProduct}
                                currentUser={currentUser}
                                isWishlisted={wishlistIds.includes(pid)}
                                onToggleWishlist={onToggleWishlist}
                            />
                        );
                    })}
                </div>
            )}
            {isMobile && visibleCount < products.length && <div ref={sentinelRef} style={{ height: '1px' }} />}
            {!isMobile && totalPages > 1 && (
                <nav className="lp-pager" aria-label="Halaman katalog">
                    <button type="button" disabled={page === 1} onClick={() => goTo(page - 1)}>Sebelumnya</button>
                    <span>Halaman {page} dari {totalPages}</span>
                    <button type="button" disabled={page === totalPages} onClick={() => goTo(page + 1)}>Berikutnya</button>
                </nav>
            )}
        </div>
    );
}
