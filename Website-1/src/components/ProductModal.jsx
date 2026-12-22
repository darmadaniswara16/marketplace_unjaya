import { IconWhatsApp } from './Icons';
import { useState } from 'react';

export default function ProductModal({ product, onClose, currentUser, onOpenAuth, theme }) {
    if (!product) return null;

    // Mendukung multi-gambar
    const images = (product.images && product.images.length > 0)
        ? product.images
        : [product.image || 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=800&q=80'];

    const [activeImgIndex, setActiveImgIndex] = useState(0);
    const [isSaved, setIsSaved] = useState(false);

    const nextImage = () => setActiveImgIndex((prev) => (prev + 1) % images.length);
    const prevImage = () => setActiveImgIndex((prev) => (prev - 1 + images.length) % images.length);

    const handleBuyOrChat = () => {
        if (!currentUser) {
            onClose();
            onOpenAuth();
            return;
        }
        const phone = product.whatsapp || '6281234567890';
        const text = `Halo kak ${product.seller || ''}, saya mahasiswa UNJAYA tertarik dengan barang *${product.title}* (Rp ${Number(product.price || 0).toLocaleString('id-ID')}) di LanjutPakai. Apakah masih tersedia?`;
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1300, padding: '20px', backdropFilter: 'blur(4px)'
        }}>
            <div style={{
                backgroundColor: theme.surfaceBg,
                border: `1px solid ${theme.border}`,
                borderRadius: '16px',
                width: '100%',
                maxWidth: '900px',
                maxHeight: '90vh',
                overflowY: 'auto',
                position: 'relative',
                boxShadow: '0 20px 40px rgba(0, 0, 0,0.4)',
                color: theme.textMain,
                padding: '24px'
            }}>

                {/* Tombol Tutup (X) */}
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute', top: '16px', right: '16px',
                        backgroundColor: theme.cardBg, border: `1px solid ${theme.border}`,
                        color: theme.textMain, width: '34px', height: '34px', borderRadius: '50%',
                        cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10
                    }}
                >
                    ✕
                </button>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '24px',
                    alignItems: 'start',
                    marginTop: '10px'
                }}>

                    {/* SISI KIRI: GALERI FOTO DALAM MODAL */}
                    <div>
                        <div style={{
                            position: 'relative',
                            width: '100%',
                            aspectRatio: '1 / 1',
                            backgroundColor: '#091914',
                            borderRadius: '12px',
                            overflow: 'hidden',
                            border: `1px solid ${theme.border}`
                        }}>
                            <img
                                src={images[activeImgIndex]}
                                alt={product.title}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />

                            {images.length > 1 && (
                                <>
                                    <button onClick={prevImage} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0, 0, 0,0.7)', color: '#fff', border: 'none', width: '30px', height: '30px', borderRadius: '50%', cursor: 'pointer' }}>‹</button>
                                    <button onClick={nextImage} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0, 0, 0,0.7)', color: '#fff', border: 'none', width: '30px', height: '30px', borderRadius: '50%', cursor: 'pointer' }}>›</button>
                                </>
                            )}
                        </div>

                        {/* Thumbnail kecil */}
                        <div style={{ display: 'flex', gap: '8px', marginTop: '10px', overflowX: 'auto' }}>
                            {images.map((img, idx) => (
                                <div
                                    key={idx}
                                    onClick={() => setActiveImgIndex(idx)}
                                    style={{
                                        width: '55px', height: '55px', borderRadius: '8px', overflow: 'hidden', cursor: 'pointer',
                                        border: activeImgIndex === idx ? '2px solid #387ef8' : `1px solid ${theme.border}`,
                                        opacity: activeImgIndex === idx ? 1 : 0.6
                                    }}
                                >
                                    <img src={img} alt="thumb" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* SISI KANAN: DETAIL & AKSI */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}`, padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: '600' }}>
                                🏷️ {product.category || 'Preloved'}
                            </span>
                            <span style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}`, padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: '600' }}>
                                {product.condition || 'Cukup Baik'}
                            </span>
                        </div>

                        <h2 style={{ fontSize: '20px', fontWeight: '800', margin: 0, lineHeight: '1.3' }}>
                            {product.title}
                        </h2>

                        <div style={{ fontSize: '24px', fontWeight: '800', color: '#387ef8' }}>
                            Rp{Number(product.price || 0).toLocaleString('id-ID')}
                        </div>

                        {/* Tombol Beli */}
                        <button
                            onClick={handleBuyOrChat}
                            style={{
                                backgroundColor: '#1f8d6a', color: '#ffffff', border: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                padding: '12px', borderRadius: '10px', fontWeight: '800', fontSize: '13.5px', cursor: 'pointer'
                            }}
                        >
                            {currentUser ? (<><IconWhatsApp size={17} /><span>Chat Penjual via WhatsApp</span></>) : 'Masuk untuk Membeli'}
                        </button>

                        {/* Info Penjual */}
                        <div style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}`, padding: '12px', borderRadius: '8px', fontSize: '12px' }}>
                            <strong>👤 Penjual:</strong> {product.seller || 'Mahasiswa UNJAYA'} ({product.prodi || 'Sistem Informasi'})<br />
                            <strong>📍 Lokasi:</strong> {product.location || 'Kampus 1 UNJAYA'}
                        </div>

                        <div>
                            <h4 style={{ fontSize: '13px', margin: '0 0 6px 0' }}>Deskripsi</h4>
                            <p style={{ fontSize: '12.5px', color: theme.textMuted, margin: 0, whiteSpace: 'pre-line', lineHeight: '1.5' }}>
                                {product.description || 'Tidak ada deskripsi.'}
                            </p>
                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
}