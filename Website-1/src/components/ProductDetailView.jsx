import { useState } from 'react';
import {
    IconArrowLeft,
    IconMessageCircle,
    IconWhatsApp,
    IconShoppingCart,
    IconShare,
    IconFlag,
    IconMapPin,
    IconPackage,
    IconCheck,
    IconShieldCheck,
    IconHandshake,
    IconChevronLeft,
    IconChevronRight,
    IconX,
    getCategoryIcon
} from './Icons';
import { useFeedback } from './FeedbackProvider';

export default function ProductDetailView({
    product,
    onBack,
    currentUser,
    onOpenAuth,
    theme,
    isWishlisted = false,
    onToggleWishlist,
    onDeleteProduct,
    productQuestions = [],
    onAddProductQuestion
}) {
    const { showToast, showPopup, showConfirm } = useFeedback();
    const images = (product.images && product.images.length > 0)
        ? product.images
        : [product.image || 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=800&q=80'];

    const numericPrice = Number(String(product.price || 0).replace(/\./g, '')) || 0;

    const [activeImgIndex, setActiveImgIndex] = useState(0);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);
    const [activeDetailTab, setActiveDetailTab] = useState('deskripsi');
    const [selectedOffer, setSelectedOffer] = useState(numericPrice);
    const [reviewText, setReviewText] = useState('');
    const [localReviews, setLocalReviews] = useState([]);
    const reviews = productQuestions.length > 0 ? productQuestions : localReviews;
    const [copiedToast, setCopiedToast] = useState(false);

    const isDark = theme.bg === '#0b1913' || theme.bg === '#08140f';

    const isOwner = currentUser && (
        (product.sellerEmail && product.sellerEmail === currentUser.email) ||
        (product.seller && currentUser.name && product.seller.toLowerCase() === currentUser.name.toLowerCase())
    );

    const nextImage = () => setActiveImgIndex((prev) => (prev + 1) % images.length);
    const prevImage = () => setActiveImgIndex((prev) => (prev - 1 + images.length) % images.length);

    const handleShare = () => {
        navigator.clipboard?.writeText(window.location.href);
        setCopiedToast(true);
        setTimeout(() => setCopiedToast(false), 2400);
    };

    const offerOptions = [
        { label: 'Harga Pas', value: numericPrice },
        { label: 'Nego Tipis (-10%)', value: Math.max(5000, Math.round((numericPrice * 0.9) / 1000) * 1000) },
        { label: 'Nego Santai (-15%)', value: Math.max(5000, Math.round((numericPrice * 0.85) / 1000) * 1000) }
    ];

    const handleBuyOrChat = () => {
        if (!currentUser) {
            onOpenAuth();
            return;
        }
        const phone = product.whatsapp || '6281234567890';
        const text = `Halo kak ${product.seller || ''}, saya ${currentUser.name || 'mahasiswa UNJAYA'} tertarik dengan barang *${product.title}* (Rp ${numericPrice.toLocaleString('id-ID')}) di KampusMarket. Masih tersedia kak?`;
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
    };

    const handleSaveClick = () => {
        if (!currentUser) {
            onOpenAuth();
            return;
        }
        onToggleWishlist?.(product);
    };

    const handleReportClick = () => {
        if (!currentUser) {
            onOpenAuth();
            return;
        }
        showPopup({
            type: 'success',
            badge: 'Keamanan Komunitas',
            title: 'Laporan Berhasil Dikirim',
            message: 'Terima kasih telah menjaga kenyamanan KampusMarket. Tim moderator UNJAYA akan segera meninjau iklan ini.',
            confirmText: 'Selesai'
        });
    };

    const handleAddReview = (e) => {
        e.preventDefault();
        if (!reviewText.trim()) return;
        const entry = {
            id: Date.now(),
            author: currentUser.name || 'Mahasiswa UNJAYA',
            prodi: currentUser.prodi || 'Mahasiswa Aktif',
            text: reviewText.trim(),
            date: 'Baru saja'
        };
        if (onAddProductQuestion) {
            onAddProductQuestion(reviewText.trim());
        } else {
            setLocalReviews((prev) => [entry, ...prev]);
        }
        setReviewText('');
    };

    const sellerName = currentUser ? (product.seller || 'Mahasiswa UNJAYA') : 'Mahasiswa UNJAYA';
    const sellerInitials = sellerName
        .split(' ')
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase())
        .join('');

    const softSurface = isDark ? 'rgba(18, 38, 29, 0.88)' : '#ffffff';
    const subtleCard = isDark ? 'rgba(12, 29, 22, 0.78)' : '#f8faf8';
    const warmTint = isDark ? 'rgba(251, 191, 36, 0.14)' : '#fef9c3';
    const mintTint = isDark ? 'rgba(16, 185, 129, 0.16)' : '#ecfdf5';
    const subtleShadow = isDark
        ? '0 18px 40px rgba(0, 0, 0, 0.28)'
        : '0 14px 36px rgba(15, 23, 42, 0.06)';

    const descriptionLines = (product.description || 'Barang preloved terawat milik mahasiswa UNJAYA. Siap janjian di area kampus atau sekitar kos.')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

    return (
        <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>
            <div
                className="km-section-pad"
                style={{
                    position: 'relative',
                    maxWidth: '1240px',
                    margin: '0 auto',
                    padding: '28px 32px 56px',
                    color: theme.textMain
                }}
            >
                {/* BAR NAVIGASI ATAS YANG JELAS & MUDAH DILIHAT */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '14px',
                    marginBottom: '26px',
                    flexWrap: 'wrap'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                        <button
                            type="button"
                            onClick={onBack}
                            className="km-back-btn"
                            style={{
                                backgroundColor: isDark ? '#1c3b2d' : '#ffffff',
                                color: theme.textMain,
                                border: `1.5px solid ${isDark ? '#34d399' : '#cbd5e1'}`,
                                boxShadow: '0 6px 18px rgba(15, 23, 42, 0.08)'
                            }}
                        >
                            <IconArrowLeft size={19} />
                            <span>Kembali ke Katalog</span>
                        </button>

                        <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            backgroundColor: mintTint,
                            border: `1px solid ${isDark ? 'rgba(52, 211, 153, 0.3)' : '#a7f3d0'}`,
                            color: theme.accentGreen,
                            padding: '8px 16px',
                            borderRadius: '9999px',
                            fontSize: '13.5px',
                            fontWeight: '700'
                        }}>
                            {getCategoryIcon(product.category, 20)}
                            <span>{product.category || 'Preloved'}</span>
                        </div>
                    </div>

                    {copiedToast && (
                        <div
                            className="km-modal-card"
                            style={{
                                backgroundColor: '#10b981',
                                color: '#ffffff',
                                padding: '8px 18px',
                                borderRadius: '9999px',
                                fontSize: '13px',
                                fontWeight: '600',
                                boxShadow: '0 8px 20px rgba(16, 185, 129, 0.35)'
                            }}
                        >
                            ✓ Tautan barang disalin
                        </div>
                    )}
                </div>

                {/* TATA LETAK 2 KOLOM INTERAKTIF */}
                <div className="km-pdp-grid" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                    gap: '38px',
                    alignItems: 'start'
                }}>
                    {/* KOLOM KIRI: GALERI FOTO INTERAKTIF (BISA DIPERBESAR) */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div
                            className="km-pdp-main-img"
                            onClick={() => setIsLightboxOpen(true)}
                            title="Klik untuk memperbesar foto"
                            style={{
                                position: 'relative',
                                width: '100%',
                                aspectRatio: '1 / 1',
                                maxHeight: '500px',
                                backgroundColor: softSurface,
                                borderRadius: '28px',
                                overflow: 'hidden',
                                boxShadow: subtleShadow,
                                border: `1px solid ${theme.border}`,
                                cursor: 'zoom-in'
                            }}
                        >
                            <img
                                src={images[activeImgIndex]}
                                alt={product.title}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.35s ease' }}
                            />

                            <span style={{
                                position: 'absolute',
                                bottom: '14px',
                                right: '14px',
                                backgroundColor: 'rgba(15, 23, 42, 0.65)',
                                backdropFilter: 'blur(6px)',
                                color: '#ffffff',
                                fontSize: '11.5px',
                                fontWeight: '600',
                                padding: '5px 12px',
                                borderRadius: '9999px'
                            }}>
                                Klik foto untuk perbesar
                            </span>

                            {!isOwner && (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleSaveClick();
                                    }}
                                    aria-label="Simpan barang"
                                    style={{
                                        position: 'absolute',
                                        top: '16px',
                                        right: '16px',
                                        width: '44px',
                                        height: '44px',
                                        borderRadius: '50%',
                                        backgroundColor: isWishlisted ? '#10b981' : 'rgba(255, 255, 255, 0.92)',
                                        backdropFilter: 'blur(8px)',
                                        border: 'none',
                                        color: isWishlisted ? '#ffffff' : '#0f172a',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        boxShadow: '0 6px 18px rgba(0,0,0,0.16)'
                                    }}
                                >
                                    <IconShoppingCart size={19} />
                                </button>
                            )}

                            {images.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            prevImage();
                                        }}
                                        aria-label="Foto sebelumnya"
                                        style={{
                                            position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
                                            width: '42px', height: '42px', borderRadius: '50%',
                                            border: 'none',
                                            backgroundColor: 'rgba(255, 255, 255, 0.92)',
                                            color: '#0f172a',
                                            cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            boxShadow: '0 6px 16px rgba(0,0,0,0.16)'
                                        }}
                                    >
                                        <IconChevronLeft size={19} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            nextImage();
                                        }}
                                        aria-label="Foto berikutnya"
                                        style={{
                                            position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)',
                                            width: '42px', height: '42px', borderRadius: '50%',
                                            border: 'none',
                                            backgroundColor: 'rgba(255, 255, 255, 0.92)',
                                            color: '#0f172a',
                                            cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            boxShadow: '0 6px 16px rgba(0,0,0,0.16)'
                                        }}
                                    >
                                        <IconChevronRight size={19} />
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Baris Thumbnail & Aksi */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                            flexWrap: 'wrap'
                        }}>
                            <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', padding: '2px' }}>
                                {images.map((imgUrl, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => setActiveImgIndex(idx)}
                                        style={{
                                            width: '70px',
                                            height: '70px',
                                            borderRadius: '16px',
                                            overflow: 'hidden',
                                            cursor: 'pointer',
                                            border: activeImgIndex === idx ? '2.5px solid #10b981' : `1px solid ${theme.border}`,
                                            opacity: activeImgIndex === idx ? 1 : 0.65,
                                            transition: 'all 0.2s ease',
                                            flexShrink: 0
                                        }}
                                    >
                                        <img src={imgUrl} alt={`thumb-${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </div>
                                ))}
                            </div>

                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                    type="button"
                                    onClick={handleShare}
                                    className="km-btn"
                                    style={{
                                        backgroundColor: softSurface,
                                        color: theme.textMain,
                                        border: `1px solid ${theme.border}`,
                                        padding: '10px 16px',
                                        fontSize: '13px'
                                    }}
                                >
                                    <IconShare size={15} />
                                    <span>Bagikan</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleReportClick}
                                    className="km-btn"
                                    title="Laporkan iklan"
                                    style={{
                                        backgroundColor: softSurface,
                                        color: theme.textMuted,
                                        border: `1px solid ${theme.border}`,
                                        padding: '10px 14px',
                                        fontSize: '13px'
                                    }}
                                >
                                    <IconFlag size={15} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* KOLOM KANAN: INFORMASI INTERAKTIF, SIMULASI NEGO & KONTAK */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                        {/* Status Kondisi & Nego */}
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                            <span style={{
                                backgroundColor: warmTint,
                                color: isDark ? '#fde047' : '#92400e',
                                padding: '6px 14px',
                                borderRadius: '9999px',
                                fontSize: '12.5px',
                                fontWeight: '700'
                            }}>
                                Kondisi: {product.condition || 'Sangat Baik'}
                            </span>

                            {product.isNego !== false && (
                                <span style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '5px',
                                    backgroundColor: mintTint,
                                    color: theme.accentGreen,
                                    padding: '6px 14px',
                                    borderRadius: '9999px',
                                    fontSize: '12.5px',
                                    fontWeight: '700'
                                }}>
                                    <IconCheck size={14} />
                                    <span>Bisa Nego Santai</span>
                                </span>
                            )}
                        </div>

                        {/* Judul & Harga */}
                        <div>
                            <h1 className="font-display" style={{
                                fontSize: 'clamp(24px, 2.6vw, 32px)',
                                fontWeight: '800',
                                margin: '0 0 8px 0',
                                lineHeight: '1.24',
                                letterSpacing: '-0.02em',
                                color: theme.textMain
                            }}>
                                {product.title}
                            </h1>

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                                <span className="font-display" style={{
                                    fontSize: '34px',
                                    fontWeight: '800',
                                    color: theme.accentGreen,
                                    letterSpacing: '-0.02em'
                                }}>
                                    Rp{numericPrice.toLocaleString('id-ID')}
                                </span>
                            </div>
                        </div>

                        {/* TAB INTERAKTIF: DESKRIPSI BARANG & PANDUAN TRANSAKSI */}
                        <div style={{
                            backgroundColor: softSurface,
                            border: `1px solid ${theme.border}`,
                            borderRadius: '24px',
                            padding: '20px',
                            boxShadow: subtleShadow
                        }}>
                            <div className="km-pdp-tabs" style={{
                                display: 'flex',
                                gap: '8px',
                                marginBottom: '16px',
                                borderBottom: `1px solid ${theme.border}`,
                                paddingBottom: '12px',
                                flexWrap: 'wrap'
                            }}>
                                <button
                                    type="button"
                                    onClick={() => setActiveDetailTab('deskripsi')}
                                    className="km-chip"
                                    style={{
                                        backgroundColor: activeDetailTab === 'deskripsi' ? '#10b981' : subtleCard,
                                        color: activeDetailTab === 'deskripsi' ? '#ffffff' : theme.textMain,
                                        border: 'none',
                                        padding: '7px 15px',
                                        fontSize: '12.5px'
                                    }}
                                >
                                    Deskripsi Barang
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveDetailTab('tips')}
                                    className="km-chip"
                                    style={{
                                        backgroundColor: activeDetailTab === 'tips' ? '#10b981' : subtleCard,
                                        color: activeDetailTab === 'tips' ? '#ffffff' : theme.textMain,
                                        border: 'none',
                                        padding: '7px 15px',
                                        fontSize: '12.5px'
                                    }}
                                >
                                    Cara Transaksi Nyaman
                                </button>
                            </div>

                            {activeDetailTab === 'deskripsi' ? (
                                <>
                                    <div style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '8px',
                                        fontSize: '14px',
                                        color: theme.textMain,
                                        lineHeight: '1.68',
                                        marginBottom: '16px'
                                    }}>
                                        {descriptionLines.map((line, idx) => (
                                            <p key={idx} style={{ margin: 0 }}>{line}</p>
                                        ))}
                                    </div>

                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                                        gap: '8px',
                                        paddingTop: '14px',
                                        borderTop: `1px solid ${theme.border}`
                                    }}>
                                        <div style={{ backgroundColor: subtleCard, borderRadius: '14px', padding: '10px 12px' }}>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: theme.textMuted }}>
                                                <IconCheck size={13} />
                                                <span>Ketersediaan Stok</span>
                                            </span>
                                            <div style={{ fontSize: '12.5px', fontWeight: '700', color: Number(product.stock ?? 1) > 0 ? theme.accentGreen : '#ef4444', marginTop: '3px' }}>
                                                {Number(product.stock ?? 1) > 0 ? `Tersedia (${product.stock || 1} unit)` : 'Stok habis'}
                                            </div>
                                        </div>

                                        <div style={{ backgroundColor: subtleCard, borderRadius: '14px', padding: '10px 12px' }}>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: theme.textMuted }}>
                                                <IconMapPin size={13} />
                                                <span>Area Kampus</span>
                                            </span>
                                            <div style={{ fontSize: '12px', fontWeight: '700', color: theme.textMain, marginTop: '3px' }}>
                                                {product.location || 'Kampus 1 UNJAYA'}
                                            </div>
                                        </div>

                                        <div style={{ backgroundColor: subtleCard, borderRadius: '14px', padding: '10px 12px' }}>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: theme.textMuted }}>
                                                <IconPackage size={13} />
                                                <span>Estimasi Berat</span>
                                            </span>
                                            <div style={{ fontSize: '12px', fontWeight: '700', color: theme.textMain, marginTop: '3px' }}>
                                                {product.weight || '500g'}
                                            </div>
                                        </div>

                                    </div>
                                </>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13.5px', color: theme.textMain, lineHeight: '1.6' }}>
                                    <div>1. Chat penjual via WhatsApp untuk memastikan ketersediaan dan detail fisik barang.</div>
                                    <div>2. Sepakati waktu ketemuan di area kampus yang tidak menggangu jam kuliah.</div>
                                    <div>3. Cek langsung fungsi dan kelengkapan barang sebelum melakukan pembayaran.</div>
                                </div>
                            )}
                        </div>

                        {/* KARTU PENJUAL & TOMBOL HUBUNGI */}
                        <div style={{
                            backgroundColor: softSurface,
                            border: `1px solid ${theme.border}`,
                            borderRadius: '22px',
                            padding: '18px 20px',
                            boxShadow: subtleShadow,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '15px'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '13px' }}>
                                <div style={{
                                    width: '46px',
                                    height: '46px',
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #34d399 0%, #059669 100%)',
                                    color: '#ffffff',
                                    fontWeight: '800',
                                    fontSize: '15px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    {sellerInitials || 'MU'}
                                </div>
                                <div>
                                    <div style={{ fontWeight: '700', fontSize: '14.5px', color: theme.textMain }}>
                                        {currentUser ? sellerName : 'Mahasiswa UNJAYA'}
                                    </div>
                                    <div style={{ fontSize: '12px', color: theme.textMuted, marginTop: '2px' }}>
                                        {currentUser ? (product.prodi || 'Sistem Informasi (S-1)') : 'Identitas terbuka setelah masuk akun'}
                                    </div>
                                    <div style={{ fontSize: '11.5px', color: theme.accentGreen, fontWeight: '600', marginTop: '2px' }}>
                                        Mahasiswa UNJAYA
                                    </div>
                                </div>
                            </div>

                            {isOwner ? (
                                <button
                                    type="button"
                                    onClick={async () => {
                                        const ok = await showConfirm({
                                            badge: 'Kelola Iklan',
                                            title: 'Tandai Terjual & Hapus Iklan?',
                                            message: `Iklan "${product.title}" akan dihapus dari katalog publik KampusMarket.`,
                                            confirmText: 'Ya, Hapus Iklan',
                                            cancelText: 'Batal',
                                            danger: true
                                        });
                                        if (ok) {
                                            onDeleteProduct?.(product);
                                            showToast({
                                                type: 'success',
                                                title: 'Iklan Berhasil Dihapus',
                                                message: `"${product.title}" telah ditandai selesai dan dihapus dari katalog.`
                                            });
                                            onBack();
                                        }
                                    }}
                                    className="km-btn"
                                    style={{
                                        width: '100%',
                                        padding: '13px 20px',
                                        fontSize: '14px',
                                        backgroundColor: 'rgba(239, 68, 68, 0.12)',
                                        color: '#ef4444',
                                        border: '1px solid rgba(239, 68, 68, 0.28)'
                                    }}
                                >
                                    Tandai Terjual / Hapus Iklan
                                </button>
                            ) : currentUser ? (
                                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                    <button
                                        type="button"
                                        onClick={handleBuyOrChat}
                                        className="km-btn km-btn-primary"
                                        style={{ width: '100%', padding: '13px 20px', fontSize: '14px' }}
                                    >
                                        <IconWhatsApp size={18} />
                                        <span>Chat Penjual via WhatsApp</span>
                                    </button>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={onOpenAuth}
                                    className="km-btn km-btn-primary"
                                    style={{ width: '100%', padding: '13px 20px', fontSize: '14px' }}
                                >
                                    <IconShieldCheck size={18} />
                                    <span>Masuk Akun Mahasiswa untuk Hubungi Penjual</span>
                                </button>
                            )}
                        </div>

                        {/* TANYA PENJUAL */}
                        <div style={{
                            backgroundColor: softSurface,
                            border: `1px solid ${theme.border}`,
                            borderRadius: '22px',
                            padding: '18px 20px'
                        }}>
                            <h3 className="font-display" style={{ fontSize: '15px', fontWeight: '700', margin: '0 0 12px 0', color: theme.textMain }}>
                                Tanya Penjual
                            </h3>

                            {currentUser ? (
                                <form onSubmit={handleAddReview} style={{ display: 'flex', gap: '8px', marginBottom: reviews.length > 0 ? '14px' : '0' }}>
                                    <input
                                        type="text"
                                        placeholder="Tanya ukuran, minus, atau janjian ketemuan..."
                                        value={reviewText}
                                        onChange={(e) => setReviewText(e.target.value)}
                                        className="km-input"
                                        style={{
                                            backgroundColor: isDark ? 'rgba(8, 20, 15, 0.65)' : '#f8fafc',
                                            border: `1px solid ${theme.border}`,
                                            color: theme.textMain,
                                            borderRadius: '9999px',
                                            padding: '10px 16px'
                                        }}
                                    />
                                    <button type="submit" className="km-btn km-btn-primary" style={{ padding: '10px 20px', fontSize: '13px', flexShrink: 0 }}>
                                        Kirim
                                    </button>
                                </form>
                            ) : (
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '12px',
                                    flexWrap: 'wrap',
                                    fontSize: '13px',
                                    color: theme.textMuted
                                }}>
                                    <span>Masuk akun mahasiswa untuk meninggalkan pertanyaan.</span>
                                    <button
                                        type="button"
                                        onClick={onOpenAuth}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: theme.accentGreen,
                                            fontWeight: '700',
                                            fontSize: '13px',
                                            cursor: 'pointer',
                                            padding: 0
                                        }}
                                    >
                                        Masuk →
                                    </button>
                                </div>
                            )}

                            {reviews.length > 0 && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {reviews.map((rev) => (
                                        <div
                                            key={rev.id}
                                            style={{
                                                backgroundColor: subtleCard,
                                                borderRadius: '14px',
                                                padding: '11px 14px'
                                            }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                                                <strong style={{ color: theme.textMain }}>{rev.author}</strong>
                                                <span style={{ color: theme.textMuted }}>{rev.date}</span>
                                            </div>
                                            <p style={{ margin: 0, fontSize: '13px', color: theme.textMuted }}>{rev.text}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* LIGHTBOX PERBESAR FOTO INTERAKTIF */}
            {isLightboxOpen && (
                <div
                    onClick={() => setIsLightboxOpen(false)}
                    className="km-modal-overlay"
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(9, 20, 15, 0.86)',
                        zIndex: 2500,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '24px'
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{ position: 'relative', maxWidth: '820px', width: '100%' }}
                    >
                        <button
                            type="button"
                            onClick={() => setIsLightboxOpen(false)}
                            aria-label="Tutup pratinjau"
                            style={{
                                position: 'absolute',
                                top: '-46px',
                                right: 0,
                                width: '38px',
                                height: '38px',
                                borderRadius: '50%',
                                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                                border: '1px solid rgba(255, 255, 255, 0.25)',
                                color: '#ffffff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer'
                            }}
                        >
                            <IconX size={18} />
                        </button>
                        <img
                            src={images[activeImgIndex]}
                            alt={product.title}
                            style={{
                                width: '100%',
                                maxHeight: '80vh',
                                objectFit: 'contain',
                                borderRadius: '20px',
                                backgroundColor: '#0b1913'
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
