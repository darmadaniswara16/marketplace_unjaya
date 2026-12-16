import {
    IconUser,
    IconShoppingCart,
    getCategoryIcon
} from './Icons';

export default function ProductCard({ item, onClick, theme, currentUser, isWishlisted, onToggleWishlist }) {
    const coverImage = (item.images && item.images.length > 0)
        ? item.images[0]
        : (item.image || 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&q=80');

    const isOwner = currentUser && (
        (item.sellerEmail && item.sellerEmail === currentUser.email) ||
        (item.seller && currentUser.name && item.seller.toLowerCase() === currentUser.name.toLowerCase())
    );
    const shortCondition = String(item.condition || 'Preloved')
        .replace(/\s*\([^)]*\)/g, '')
        .replace('Sangat Baik', 'Sangat baik')
        .replace('Seperti Baru', 'Seperti baru')
        .replace('Baik', 'Baik')
        .trim();
    const shortDescription = String(item.description || 'Barang terawat dan siap digunakan.')
        .replace(/\s+/g, ' ')
        .replace(/\[[^\]]*\]/g, '')
        .trim();

    return (
        <div
            className="km-product-card"
            onClick={() => onClick(item)}
            style={{
                backgroundColor: theme.surfaceBg,
                border: `1px solid ${isOwner ? 'rgba(16, 185, 129, 0.45)' : theme.border}`,
                borderRadius: '20px',
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                minHeight: '356px',
                transition: 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.22s ease, box-shadow 0.22s ease'
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.borderColor = '#10b981';
                e.currentTarget.style.boxShadow = '0 14px 28px rgba(15, 23, 42, 0.12)';
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = isOwner ? 'rgba(16, 185, 129, 0.45)' : theme.border;
                e.currentTarget.style.boxShadow = 'none';
            }}
        >
            {/* FOTO PRODUK BERSIH TANPA IKON BUNDER KUNING/ORANYE & TANPA IKON FOTO */}
            <div className="km-product-card-img" style={{ position: 'relative', width: '100%', height: '200px', flexShrink: 0, backgroundColor: '#0c1d16', overflow: 'hidden' }}>
                <img
                    src={coverImage}
                    alt={item.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.35s ease' }}
                />

                {Number(item.stock || 0) > 0 && <span className="km-product-card-stock">Tersedia</span>}

                {/* Kanan Atas: Tombol Simpan */}
                {!isOwner && onToggleWishlist && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleWishlist(item);
                        }}
                        title={currentUser ? (isWishlisted ? 'Ada di Keranjang' : 'Tambah ke Keranjang') : 'Masuk untuk tambah ke keranjang'}
                        style={{
                            position: 'absolute', top: '10px', right: '10px',
                            width: '32px', height: '32px', borderRadius: '50%',
                            backgroundColor: isWishlisted ? 'rgba(16, 185, 129, 0.95)' : 'rgba(9, 21, 16, 0.68)',
                            backdropFilter: 'blur(6px)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            color: '#ffffff',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer'
                        }}
                    >
                        <IconShoppingCart size={15} />
                    </button>
                )}

                {/* Kanan Bawah: Ikon Kategori */}
                <span
                    title={item.category || 'Preloved'}
                    style={{
                        position: 'absolute', bottom: '10px', right: '10px',
                        width: '30px', height: '30px', borderRadius: '50%',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        backgroundColor: 'rgba(9, 21, 16, 0.76)', backdropFilter: 'blur(6px)',
                        border: '1px solid rgba(255,255,255,0.16)',
                        color: '#34d399'
                    }}
                >
                    {getCategoryIcon(item.category, 15)}
                </span>
            </div>

            {/* DETAIL KARTU RINGKAS */}
            <div className="km-product-card-body" style={{ padding: '14px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                <div>
                    <h4 className="km-product-card-title" style={{
                        margin: '0 0 6px 0',
                        fontSize: '14px',
                        fontWeight: '700',
                        color: theme.textMain,
                        lineHeight: '1.36',
                        height: '38px',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                    }}>
                        {item.title}
                    </h4>

                    <div className="km-card-meta">
                        <span>{item.category || 'Barang preloved'}</span>
                        <span className="km-card-meta-dot">•</span>
                        <span>{item.location || 'Area Kampus UNJAYA'}</span>
                    </div>
                    <div className="km-product-card-price-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                        <div className="font-display km-product-card-price" style={{ fontSize: '16.5px', fontWeight: '800', color: theme.accentGreen, margin: 0 }}>
                            Rp{Number(String(item.price || 0).replace(/\./g, '')).toLocaleString('id-ID')}
                        </div>
                        <span className="km-card-condition">
                            {shortCondition}
                        </span>
                    </div>
                    <p className="km-card-description">{shortDescription}</p>
                </div>

                {/* Footer Penjual */}
                <div style={{
                    borderTop: `1px solid ${theme.border}`,
                    paddingTop: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '9px'
                }}>
                    <div style={{
                        width: '28px', height: '28px', borderRadius: '50%',
                        backgroundColor: 'rgba(16, 185, 129, 0.14)',
                        color: theme.accentGreen,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}>
                        <IconUser size={14} />
                    </div>
                    <div style={{ overflow: 'hidden', flex: 1 }}>
                        <div style={{ fontSize: '12px', fontWeight: '600', color: theme.textMain, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {currentUser ? (isOwner ? 'Kamu (Penjual)' : (item.seller || 'Mahasiswa UNJAYA')) : 'Mahasiswa UNJAYA'}
                        </div>
                        <div style={{ fontSize: '10.5px', color: theme.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {currentUser ? (item.prodi || 'Sistem Informasi') : 'Masuk untuk lihat kontak'}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
