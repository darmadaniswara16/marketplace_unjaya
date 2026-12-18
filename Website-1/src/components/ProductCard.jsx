import {
    IconUser,
    IconShoppingCart,
    getCategoryIcon
} from './Icons';

export default function ProductCard({
    item,
    onClick,
    theme,
    currentUser,
    isWishlisted,
    onToggleWishlist
}) {
    const coverImage =
        item.images && item.images.length > 0
            ? item.images[0]
            : (
                item.image ||
                'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&q=80'
            );

    // Identifikasi pemilik produk
    const isOwner = currentUser && (
        (item.sellerEmail &&
            item.sellerEmail === currentUser.email) ||
        (item.seller &&
            currentUser.name &&
            item.seller.toLowerCase() === currentUser.name.toLowerCase())
    );

    // Kondisi barang
    const shortCondition = String(item.condition || 'Preloved')
        .replace(/\s*\([^)]*\)/g, '')
        .replace('Sangat Baik', 'Sangat baik')
        .replace('Seperti Baru', 'Seperti baru')
        .trim();

    // Deskripsi produk
    const shortDescription = String(
        item.description || 'Barang terawat dan siap digunakan.'
    )
        .replace(/\s+/g, ' ')
        .replace(/\[[^\]]*\]/g, '')
        .trim();

    // Format harga
    const formattedPrice = Number(
        String(item.price || 0).replace(/\./g, '')
    ).toLocaleString('id-ID');

    return (
        <div
            className="km-product-card"
            onClick={() => onClick(item)}
            style={{
                backgroundColor: theme.surfaceBg,
                border: `1px solid ${
                    isOwner
                        ? 'rgba(16, 185, 129, 0.45)'
                        : theme.border
                }`,
                borderRadius: '20px',
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                minHeight: '356px',
                transition:
                    'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease'
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.borderColor = '#10b981';
                e.currentTarget.style.boxShadow =
                    '0 14px 30px rgba(15, 23, 42, 0.12)';
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = isOwner
                    ? 'rgba(16, 185, 129, 0.45)'
                    : theme.border;

                e.currentTarget.style.boxShadow = 'none';
            }}
        >

            {/* FOTO PRODUK */}
            <div
                className="km-product-card-img"
                style={{
                    position: 'relative',
                    width: '100%',
                    height: '200px',
                    flexShrink: 0,
                    backgroundColor: '#0c1d16',
                    overflow: 'hidden'
                }}
            >
                <img
                    src={coverImage}
                    alt={item.title || 'Foto produk'}
                    loading="lazy"
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.4s ease'
                    }}
                />

                {/* KATEGORI PRODUK */}
                <div
                    className="km-product-card-topline"
                    style={{
                        position: 'absolute',
                        top: '12px',
                        left: '12px',
                        display: 'flex',
                        alignItems: 'center'
                    }}
                >
                    <span
                        className="km-product-card-category"
                        style={{
                            padding: '6px 12px',
                            borderRadius: '30px',
                            backgroundColor: 'rgba(9, 21, 16, 0.78)',
                            backdropFilter: 'blur(8px)',
                            color: '#ffffff',
                            fontSize: '10px',
                            fontWeight: '700',
                            letterSpacing: '0.3px',
                            border: '1px solid rgba(255,255,255,0.15)'
                        }}
                    >
                        {item.category || 'Preloved'}
                    </span>
                </div>

                {/* TOMBOL SIMPAN PRODUK */}
                {!isOwner && onToggleWishlist && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleWishlist(item);
                        }}
                        title={
                            currentUser
                                ? (
                                    isWishlisted
                                        ? 'Tersimpan'
                                        : 'Simpan produk'
                                )
                                : 'Masuk untuk menyimpan produk'
                        }
                        aria-label="Simpan produk"
                        style={{
                            position: 'absolute',
                            top: '10px',
                            right: '10px',
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            backgroundColor: isWishlisted
                                ? 'rgba(16, 185, 129, 0.95)'
                                : 'rgba(9, 21, 16, 0.72)',
                            backdropFilter: 'blur(8px)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <IconShoppingCart size={16} />
                    </button>
                )}

                {/* IKON KATEGORI */}
                <span
                    title={item.category || 'Preloved'}
                    style={{
                        position: 'absolute',
                        bottom: '12px',
                        right: '12px',
                        width: '34px',
                        height: '34px',
                        borderRadius: '50%',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'rgba(9, 21, 16, 0.78)',
                        backdropFilter: 'blur(8px)',
                        border: '1px solid rgba(255,255,255,0.16)',
                        color: '#34d399'
                    }}
                >
                    {getCategoryIcon(item.category, 16)}
                </span>
            </div>

            {/* DETAIL PRODUK */}
            <div
                className="km-product-card-body"
                style={{
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                    justifyContent: 'space-between'
                }}
            >
                <div>

                    {/* NAMA PRODUK */}
                    <h4
                        className="km-product-card-title"
                        style={{
                            margin: '0 0 8px 0',
                            fontSize: '14px',
                            fontWeight: '700',
                            color: theme.textMain,
                            lineHeight: '1.4',
                            minHeight: '39px',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                        }}
                    >
                        {item.title}
                    </h4>

                    {/* KATEGORI DAN LOKASI */}
                    <div
                        className="km-card-meta"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '5px',
                            fontSize: '10.5px',
                            color: theme.textMuted,
                            marginBottom: '12px'
                        }}
                    >
                        <span>
                            {item.category || 'Barang preloved'}
                        </span>

                        <span className="km-card-meta-dot">•</span>

                        <span>
                            {item.location || 'Area Kampus UNJAYA'}
                        </span>
                    </div>

                    {/* HARGA DAN KONDISI */}
                    <div
                        className="km-product-card-price-row"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '6px',
                            flexWrap: 'wrap',
                            marginBottom: '12px'
                        }}
                    >
                        <div
                            className="font-display km-product-card-price"
                            style={{
                                fontSize: '17px',
                                fontWeight: '800',
                                color: theme.accentGreen,
                                margin: 0
                            }}
                        >
                            Rp{formattedPrice}
                        </div>

                        <span className="km-card-condition">
                            {shortCondition}
                        </span>
                    </div>

                    {/* DESKRIPSI PRODUK */}
                    <p
                        className="km-card-description"
                        style={{
                            fontSize: '11.5px',
                            lineHeight: '1.6',
                            color: theme.textMuted,
                            margin: '0 0 14px 0',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                        }}
                    >
                        {shortDescription}
                    </p>
                </div>

                {/* INFORMASI PENJUAL */}
                <div
                    style={{
                        borderTop: `1px solid ${theme.border}`,
                        paddingTop: '11px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '9px'
                    }}
                >
                    {/* AVATAR */}
                    <div
                        style={{
                            width: '30px',
                            height: '30px',
                            borderRadius: '50%',
                            backgroundColor: 'rgba(16, 185, 129, 0.14)',
                            color: theme.accentGreen,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                        }}
                    >
                        <IconUser size={15} />
                    </div>

                    {/* BIODATA PENJUAL */}
                    <div
                        style={{
                            overflow: 'hidden',
                            flex: 1
                        }}
                    >
                        <div
                            style={{
                                fontSize: '12px',
                                fontWeight: '700',
                                color: theme.textMain,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                            }}
                        >
                            {currentUser
                                ? (
                                    isOwner
                                        ? 'Kamu (Penjual)'
                                        : (item.seller || 'Mahasiswa UNJAYA')
                                )
                                : 'Mahasiswa UNJAYA'}
                        </div>

                        <div
                            style={{
                                fontSize: '10.5px',
                                color: theme.textMuted,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                marginTop: '2px'
                            }}
                        >
                            {currentUser
                                ? (item.prodi || 'Sistem Informasi')
                                : 'Masuk untuk lihat kontak'}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}