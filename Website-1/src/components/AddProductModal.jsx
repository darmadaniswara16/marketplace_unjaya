import { API_BASE } from '../services/http';
import { useState, useRef } from 'react';
import { IconImages, IconCheckCircle, IconChevronLeft, IconChevronRight, IconMapPin, IconTag, IconX } from './Icons';
import { useFeedback } from './FeedbackProvider';
import { MAX_TITLE_LENGTH, WA_HELP, cleanWaInput, isValidWa } from '../utils/helpers';

const CONDITION_OPTIONS = [
    { value: 'Seperti Baru (Mulus 99%)', label: 'Seperti Baru', desc: 'Mulus, jarang dipakai' },
    { value: 'Baik (Bekas Berkualitas)', label: 'Terawat Baik', desc: 'Siap pakai, normal' },
    { value: 'Cukup (Ada Minus Pemakaian)', label: 'Ada Minus', desc: 'Lecet wajar pemakaian' }
];

const PRICE_TYPE_OPTIONS = [
    { value: 'Bisa Nego', label: 'Bisa Nego' },
    { value: 'Harga Pas (Nett)', label: 'Harga Pas' }
];

const COD_LOCATIONS = [
    'Kampus 1 UNJAYA',
    'Kampus 2 UNJAYA (Gamping)',
    'Area Kost Sekitar Kampus'
];

const QUICK_CATEGORIES = [
    'Buku & Alat tulis',
    'Elektronik',
    'Aksesoris & Gadget',
    'Fashion',
    'Perlengkapan Kost',
    'Perabot Kost',
    'Dapur & Peralatan Makan',
    'Hobi & Koleksi'
];

const MAX_FILES = 4;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 2 * 1024 * 1024;

function AddProductForm({ isOpen, onClose, onProductAdded, currentUser, isDarkMode = false }) {
    const { showToast, showPopup, showConfirm } = useFeedback();
    const [formData, setFormData] = useState({
        title: '',
        category: 'Buku & Alat tulis',
        condition: 'Seperti Baru (Mulus 99%)',
        brand: '',
        price: '',
        kelengkapan: '',
        isNego: 'Bisa Nego',
        whatsapp: currentUser?.whatsapp || '',
        location: 'Kampus 1 UNJAYA',
        description: ''
    });

    const [selectedFiles, setSelectedFiles] = useState([]);
    const [fileError, setFileError] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef(null);
    const categoryRailRef = useRef(null);
    const photoRailRef = useRef(null);
    const formRef = useRef(null);

    const focusField = (fieldName) => {
        setTimeout(() => {
            const el = formRef.current?.querySelector(`[name="${fieldName}"]`);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                el.focus();
            }
        }, 60);
    };

    if (!isOpen) return null;

    const palette = isDarkMode
        ? {
            overlay: 'rgba(2, 11, 8, 0.72)',
            surface: '#08231a',
            surfaceElevated: '#0d2e23',
            fieldBg: 'rgba(255, 255, 255, 0.04)',
            fieldBorder: 'rgba(159, 251, 222, 0.14)',
            textMain: '#f8fafc',
            textSoft: '#cbd5e1',
            textMuted: '#94a3b8',
            accent: '#1f8d6a',
            accentSoft: 'rgba(31, 141, 106, 0.14)',
            accentText: '#7cc2ac',
            divider: 'rgba(255, 255, 255, 0.08)'
        }
        : {
            overlay: 'rgba(15, 24, 42, 0.52)',
            surface: '#ffffff',
            surfaceElevated: '#f8faf8',
            fieldBg: '#f6f8f7',
            fieldBorder: '#e2e8f0',
            textMain: '#0f182a',
            textSoft: '#334155',
            textMuted: '#64748b',
            accent: '#17795a',
            accentSoft: '#ecfdf8',
            accentText: '#057753',
            divider: '#edf2f7'
        };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'price') {
            const digitsOnly = value.replace(/\D/g, '');
            setFormData((prev) => ({ ...prev, price: digitsOnly }));
            return;
        }
        if (name === 'whatsapp') {
            setFormData((prev) => ({ ...prev, whatsapp: cleanWaInput(value) }));
            return;
        }
        if (name === 'title') {
            setFormData((prev) => ({ ...prev, title: value.slice(0, MAX_TITLE_LENGTH) }));
            return;
        }
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const processFiles = (incomingFiles) => {
        setFileError('');
        if (!incomingFiles || incomingFiles.length === 0) return;

        const remainingSlots = MAX_FILES - selectedFiles.length;
        if (remainingSlots <= 0) {
            setFileError('Sudah 4 foto terpasang. Hapus salah satu dulu jika ingin mengganti.');
            return;
        }

        const validFiles = [];
        for (const file of incomingFiles) {
            if (!ALLOWED_TYPES.includes(file.type)) {
                setFileError('Pilih foto berformat JPG, PNG, atau WEBP.');
                return;
            }
            if (file.size > MAX_SIZE) {
                setFileError(`Ukuran "${file.name}" melebihi 2MB. Gunakan foto yang lebih ringan.`);
                return;
            }
            if (validFiles.length < remainingSlots) {
                validFiles.push(file);
            }
        }

        if (incomingFiles.length > remainingSlots) {
            setFileError(`${remainingSlots} foto ditambahkan (maksimal 4 foto).`);
        }

        setSelectedFiles((prev) => [...prev, ...validFiles]);
    };

    const handleFileChange = (e) => {
        processFiles(Array.from(e.target.files || []));
        e.target.value = '';
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        processFiles(Array.from(e.dataTransfer.files || []));
    };

    const formatRupiah = (val) => {
        if (!val) return 'Rp 0';
        return Number(val).toLocaleString('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (selectedFiles.length === 0) {
            setFileError('Unggah minimal 1 foto agar barangmu mudah dilihat calon pembeli.');
            showPopup({
                type: 'warning',
                badge: 'Foto Barang',
                title: 'Foto Barang Belum Diunggah',
                message: 'Unggah minimal 1 foto barang preloved kamu agar mudah dilihat calon pembeli.',
                confirmText: 'Pilih Foto Barang',
                onConfirm: () => {
                    setTimeout(() => fileInputRef.current?.click(), 80);
                }
            });
            return;
        }

        if (!formData.title || !formData.title.trim()) {
            showPopup({
                type: 'warning',
                badge: 'Lengkapi Informasi Barang',
                title: 'Judul Barang Belum Diisi',
                message: 'Tuliskan nama atau judul barang preloved yang ingin kamu jual terlebih dahulu.',
                confirmText: 'Isi Judul Barang',
                onConfirm: () => focusField('title')
            });
            return;
        }

        if (!formData.price || Number(String(formData.price).replace(/\D/g, '')) <= 0) {
            showPopup({
                type: 'warning',
                badge: 'Lengkapi Informasi Barang',
                title: 'Harga Jual Belum Diisi',
                message: 'Masukkan harga jual barang yang wajar agar calon pembeli mudah mempertimbangkannya.',
                confirmText: 'Isi Harga Jual',
                onConfirm: () => focusField('price')
            });
            return;
        }

        if (!formData.kelengkapan || !formData.kelengkapan.trim()) {
            showPopup({
                type: 'warning',
                badge: 'Lengkapi Informasi Barang',
                title: 'Kelengkapan Barang Belum Diisi',
                message: 'Jelaskan kelengkapan barang (misalnya: unit saja, charger ori, box lengkap) sebelum menayangkan.',
                confirmText: 'Isi Kelengkapan',
                onConfirm: () => focusField('kelengkapan')
            });
            return;
        }

        if (!formData.whatsapp || !formData.whatsapp.trim()) {
            showPopup({
                type: 'warning',
                badge: 'Kontak COD',
                title: 'Nomor WhatsApp Belum Diisi',
                message: 'Masukkan nomor WhatsApp aktif agar pembeli bisa menghubungi untuk janjian COD di kampus.',
                confirmText: 'Isi WhatsApp',
                onConfirm: () => focusField('whatsapp')
            });
            return;
        }

        if (!isValidWa(formData.whatsapp)) {
            showPopup({
                type: 'warning',
                badge: 'Kontak COD',
                title: 'Format WhatsApp Belum Sesuai',
                message: WA_HELP,
                confirmText: 'Perbaiki Nomor',
                onConfirm: () => focusField('whatsapp')
            });
            return;
        }

        if (!formData.description || !formData.description.trim()) {
            showPopup({
                type: 'warning',
                icon: 'detail',
                badge: 'Detail Barang',
                title: 'Detail Barang Belum Diisi',
                message: 'Tuliskan kondisi, kelayakan pakai, alasan dijual, atau bagian minus secara jujur sebelum menayangkan barang.',
                confirmText: 'Isi Detail Barang',
                onConfirm: () => focusField('description')
            });
            return;
        }

        const confirmed = await showConfirm({
            badge: 'Konfirmasi Penayangan',
            title: 'Tayangkan barang sekarang?',
            message: `Pastikan foto, harga, dan detail "${formData.title}" sudah benar. Barang akan ditampilkan di katalog LanjutPakai dan dapat dihubungi calon pembeli.`,
            confirmText: 'Ya, Tayangkan',
            cancelText: 'Periksa Kembali'
        });
        if (!confirmed) return;

        setIsSubmitting(true);
        const dataToSend = new FormData();
        dataToSend.append('title', formData.title);
        dataToSend.append('category', formData.category);
        dataToSend.append('condition', formData.condition);
        dataToSend.append('brand', formData.brand);
        dataToSend.append('price', formData.price);
        dataToSend.append('kelengkapan', formData.kelengkapan);
        dataToSend.append('isNego', formData.isNego);
        dataToSend.append('whatsapp', formData.whatsapp);
        dataToSend.append('location', formData.location);
        dataToSend.append('description', formData.description);
        dataToSend.append(
            'sellerNpm',
            currentUser?.npm || (currentUser?.email ? currentUser.email.split('@')[0] : '252103002')
        );
        dataToSend.append('seller', currentUser?.name || 'Mahasiswa UNJAYA');
        dataToSend.append('prodi', currentUser?.prodi || 'Sistem Informasi (S-1)');

        selectedFiles.slice(0, MAX_FILES).forEach((file) => {
            dataToSend.append('images', file);
        });

        const fileToDataUrl = (file) =>
            new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => resolve('');
                reader.readAsDataURL(file);
            });

        try {
            const response = await fetch(`${API_BASE}/api/products`, {
                method: 'POST',
                headers: currentUser?.token ? { Authorization: `Bearer ${currentUser.token}` } : {},
                body: dataToSend
            });

            let result = {};
            try {
                result = await response.json();
            } catch {
                result = {};
            }

            if (response.status === 401) {
                window.dispatchEvent(new Event('km_session_expired'));
                if (onClose) onClose();
                return;
            }

            if (response.ok && result.success) {
                setSelectedFiles([]);
                setFileError('');
                if (onProductAdded) onProductAdded(result.product || result.data);
                if (onClose) onClose();

            } else {
                showPopup({
                    type: 'error',
                    badge: 'Perlu Diperiksa',
                    title: 'Belum Berhasil Ditayangkan',
                    message: result.message || 'Periksa kembali kelengkapan foto dan informasi barangmu ya.',
                    confirmText: 'Perbaiki Isian'
                });
            }
        } catch {
            // Fallback penyimpanan lokal jika server backend sedang tidak aktif
            const dataUrls = await Promise.all(selectedFiles.slice(0, MAX_FILES).map(fileToDataUrl));
            const validUrls = dataUrls.filter(Boolean);
            const fallbackProduct = {
                id: `local-${Date.now()}`,
                title: formData.title,
                price: formData.price,
                category: formData.category,
                condition: formData.condition,
                brand: formData.brand,
                kelengkapan: formData.kelengkapan,
                isNego: formData.isNego === 'Bisa Nego',
                whatsapp: formData.whatsapp || currentUser?.whatsapp || '6281234567890',
                location: formData.location,
                description: formData.description,
                image: validUrls[0] || '',
                images: validUrls,
                seller: currentUser?.name || 'Mahasiswa UNJAYA',
                sellerEmail: currentUser?.email || '',
                prodi: currentUser?.prodi || 'Sistem Informasi (S-1)',
                views: 1,
                stock: 1,
                dateAdded: 'Baru saja'
            };
            setSelectedFiles([]);
            setFileError('');
            if (onProductAdded) onProductAdded(fallbackProduct);
            if (onClose) onClose();

        } finally {
            setIsSubmitting(false);
        }
    };

    const labelStyle = {
        display: 'block',
        fontSize: '12.5px',
        fontWeight: '600',
        marginBottom: '7px',
        color: palette.textSoft,
        letterSpacing: '-0.005em'
    };

    const fieldStyle = {
        width: '100%',
        boxSizing: 'border-box',
        padding: '12px 14px',
        borderRadius: '14px',
        border: `1px solid ${palette.fieldBorder}`,
        backgroundColor: palette.fieldBg,
        color: palette.textMain,
        fontSize: '13.5px',
        outline: 'none'
    };

    return (
        <div
            onClick={onClose}
            className="km-modal-overlay km-sell-overlay"
            style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: palette.overlay,
                zIndex: 1300,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px'
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="km-modal-card km-sell-card"
                style={{
                    backgroundColor: palette.surface,
                    border: `1px solid ${palette.fieldBorder}`,
                    borderRadius: '28px',
                    width: '100%',
                    maxWidth: '760px',
                    padding: '30px 30px 32px',
                    color: palette.textMain,
                    position: 'relative',
                    boxShadow: isDarkMode
                        ? '0 28px 70px rgba(0, 0, 0, 0.6)'
                        : '0 24px 60px rgba(15, 24, 42, 0.16)',
                    maxHeight: '92vh',
                    overflowY: 'auto'
                }}
            >
                {/* Header Bersih & Tenang */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '20px' }}>
                    <div>
                        <h3
                            className="font-display"
                            style={{
                                margin: '0 0 4px 0',
                                fontSize: '21px',
                                fontWeight: '800',
                                color: palette.textMain,
                                letterSpacing: '-0.02em'
                            }}
                        >
                            Tawarkan Barang Preloved
                        </h3>
                        <p style={{ margin: 0, fontSize: '13px', color: palette.textMuted, lineHeight: 1.5 }}>
                            Lengkapi detail singkat di bawah agar teman kampus langsung tertarik.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup jendela"
                        style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            border: `1px solid ${palette.fieldBorder}`,
                            backgroundColor: palette.fieldBg,
                            color: palette.textSoft,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            flexShrink: 0
                        }}
                    >
                        <IconX size={16} />
                    </button>
                </div>

                <form className="km-sell-form" ref={formRef} onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    {/* 1. Foto Produk Utama di Atas (Visual First, Smooth Dropzone) */}
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label style={{ ...labelStyle, marginBottom: 0 }}>Foto Barang</label>
                            <span style={{ fontSize: '11.5px', color: selectedFiles.length > 0 ? palette.accentText : palette.textMuted, fontWeight: '600' }}>
                                {selectedFiles.length} dari {MAX_FILES} foto
                            </span>
                        </div>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png, image/jpeg, image/webp"
                            multiple
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />

                        <div
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={(e) => {
                                e.preventDefault();
                                setIsDragging(true);
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={handleDrop}
                            style={{
                                borderRadius: '18px',
                                border: `1.5px dashed ${isDragging ? palette.accent : palette.fieldBorder}`,
                                backgroundColor: isDragging ? palette.accentSoft : palette.surfaceElevated,
                                padding: selectedFiles.length > 0 ? '14px' : '22px 16px',
                                textAlign: 'center',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            {selectedFiles.length === 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                                    <div
                                        style={{
                                            width: '42px',
                                            height: '42px',
                                            borderRadius: '14px',
                                            backgroundColor: palette.accentSoft,
                                            color: palette.accentText,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            marginBottom: '2px'
                                        }}
                                    >
                                        <IconImages size={20} />
                                    </div>
                                    <div style={{ fontSize: '13.5px', fontWeight: '600', color: palette.textMain }}>
                                        Ketuk untuk unggah foto terbaik barangmu
                                    </div>
                                    <div style={{ fontSize: '12px', color: palette.textMuted }}>
                                        Maksimal 4 foto (JPG, PNG, WEBP · maks. 2MB)
                                    </div>
                                </div>
                            ) : (
                                <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="km-swipe-rail"
                                    ref={photoRailRef}
                                    style={{
                                        display: 'flex',
                                        gap: '10px',
                                        flexWrap: 'nowrap',
                                        overflowX: 'auto',
                                        scrollSnapType: 'x mandatory',
                                        WebkitOverflowScrolling: 'touch',
                                        alignItems: 'center',
                                        paddingBottom: '4px'
                                    }}
                                >
                                    {selectedFiles.map((file, index) => {
                                        const previewUrl = URL.createObjectURL(file);
                                        return (
                                            <div
                                                key={`${file.name}-${index}`}
                                                style={{
                                                    position: 'relative',
                                                    width: '86px',
                                                    height: '86px',
                                                    flexShrink: 0,
                                                    scrollSnapAlign: 'start',
                                                    borderRadius: '14px',
                                                    overflow: 'hidden',
                                                    border: `1px solid ${palette.fieldBorder}`
                                                }}
                                            >
                                                <img
                                                    src={previewUrl}
                                                    alt={`Pratinjau ${index + 1}`}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedFiles((prev) => prev.filter((_, i) => i !== index))}
                                                    aria-label="Hapus foto"
                                                    style={{
                                                        position: 'absolute',
                                                        top: '4px',
                                                        right: '4px',
                                                        width: '20px',
                                                        height: '20px',
                                                        borderRadius: '50%',
                                                        border: 'none',
                                                        backgroundColor: 'rgba(15, 24, 42, 0.78)',
                                                        color: '#ffffff',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    <IconX size={11} />
                                                </button>
                                            </div>
                                        );
                                    })}

                                    {selectedFiles.length < MAX_FILES && (
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            style={{
                                                width: '86px',
                                                height: '86px',
                                                flexShrink: 0,
                                                scrollSnapAlign: 'start',
                                                borderRadius: '14px',
                                                border: `1.5px dashed ${palette.fieldBorder}`,
                                                backgroundColor: 'transparent',
                                                color: palette.accentText,
                                                fontSize: '12px',
                                                fontWeight: '600',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '4px'
                                            }}
                                        >
                                            <span style={{ fontSize: '18px', lineHeight: 1 }}>+</span>
                                            <span>Tambah</span>
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        {fileError && (
                            <div style={{ marginTop: '7px', fontSize: '12px', color: '#f87171', fontWeight: '500' }}>
                                {fileError}
                            </div>
                        )}
                    </div>

                    <div className="km-sell-details">
                    {/* 2. Nama Barang */}
                    <div>
                        <label style={labelStyle}>Nama Barang</label>
                        <input
                            type="text"
                            name="title"
                            className="km-sell-field"
                            placeholder="Contoh: Buku Algoritma & Struktur Data, Lampu Meja Belajar"
                            value={formData.title}
                            onChange={handleChange}
                            maxLength={MAX_TITLE_LENGTH}
                            required
                            style={fieldStyle}
                        />
                        <div style={{
                            marginTop: '5px', textAlign: 'right', fontSize: '11.5px', fontWeight: '600',
                            color: formData.title.length >= MAX_TITLE_LENGTH ? '#dc2626' : palette.textMuted
                        }}>
                            {formData.title.length}/{MAX_TITLE_LENGTH} karakter
                        </div>
                    </div>

                    {/* 3. Kategori (Geser-geser / Swipe) & Merek */}
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '7px' }}>
                            <label style={{ ...labelStyle, marginBottom: 0 }}>Kategori (Geser untuk memilih)</label>
                            <div style={{ display: 'flex', gap: '4px' }}>
                                <button
                                    type="button"
                                    aria-label="Geser kategori ke kiri"
                                    onClick={() => categoryRailRef.current?.scrollBy({ left: -170, behavior: 'smooth' })}
                                    style={{
                                        width: '26px',
                                        height: '26px',
                                        borderRadius: '50%',
                                        border: `1px solid ${palette.fieldBorder}`,
                                        backgroundColor: palette.fieldBg,
                                        color: palette.textSoft,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <IconChevronLeft size={13} />
                                </button>
                                <button
                                    type="button"
                                    aria-label="Geser kategori ke kanan"
                                    onClick={() => categoryRailRef.current?.scrollBy({ left: 170, behavior: 'smooth' })}
                                    style={{
                                        width: '26px',
                                        height: '26px',
                                        borderRadius: '50%',
                                        border: `1px solid ${palette.fieldBorder}`,
                                        backgroundColor: palette.fieldBg,
                                        color: palette.textSoft,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <IconChevronRight size={13} />
                                </button>
                            </div>
                        </div>

                        <div
                            ref={categoryRailRef}
                            className="km-swipe-rail"
                            style={{
                                display: 'flex',
                                gap: '8px',
                                overflowX: 'auto',
                                scrollSnapType: 'x mandatory',
                                WebkitOverflowScrolling: 'touch',
                                paddingBottom: '4px',
                                marginBottom: '12px'
                            }}
                        >
                            {QUICK_CATEGORIES.map((cat) => {
                                const active = formData.category === cat;
                                return (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setFormData((prev) => ({ ...prev, category: cat }))}
                                        className="km-sell-pill-option"
                                        style={{
                                            flexShrink: 0,
                                            scrollSnapAlign: 'start',
                                            padding: '9px 14px',
                                            borderRadius: '9999px',
                                            border: `1px solid ${active ? palette.accent : palette.fieldBorder}`,
                                            backgroundColor: active ? palette.accentSoft : palette.fieldBg,
                                            color: active ? palette.accentText : palette.textSoft,
                                            fontSize: '12.5px',
                                            fontWeight: active ? '700' : '600',
                                            whiteSpace: 'nowrap'
                                        }}
                                    >
                                        {cat}
                                    </button>
                                );
                            })}
                        </div>

                        <div>
                            <label style={labelStyle}>Merek atau Seri</label>
                            <input
                                type="text"
                                name="brand"
                                className="km-sell-field"
                                placeholder="Contoh: Logitech, Uniqlo, Polos"
                                value={formData.brand}
                                onChange={handleChange}
                                required
                                style={fieldStyle}
                            />
                        </div>
                    </div>

                    {/* 4. Kondisi Barang (Pilihan Pill Interaktif, Bukan Dropdown Kaku) */}
                    <div>
                        <label style={labelStyle}>Kondisi Barang</label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                            {CONDITION_OPTIONS.map((opt) => {
                                const active = formData.condition === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setFormData((prev) => ({ ...prev, condition: opt.value }))}
                                        className="km-sell-pill-option"
                                        style={{
                                            padding: '10px 10px',
                                            borderRadius: '14px',
                                            border: `1px solid ${active ? palette.accent : palette.fieldBorder}`,
                                            backgroundColor: active ? palette.accentSoft : palette.fieldBg,
                                            textAlign: 'left',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '2px'
                                        }}
                                    >
                                        <span style={{ fontSize: '12.5px', fontWeight: '700', color: active ? palette.accentText : palette.textMain }}>
                                            {opt.label}
                                        </span>
                                        <span style={{ fontSize: '10.5px', color: palette.textMuted, lineHeight: 1.3 }}>
                                            {opt.desc}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* 5. Harga & Opsi Nego */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px', alignItems: 'start' }}>
                        <div>
                            <label style={labelStyle}>Harga Jual</label>
                            <input
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                name="price"
                                className="km-sell-field km-price-input-no-spin"
                                placeholder="Contoh: 45000"
                                value={formData.price}
                                onChange={handleChange}
                                required
                                style={fieldStyle}
                            />
                            <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: palette.accentText, fontWeight: '600' }}>
                                <IconTag size={13} />
                                <span>{formatRupiah(formData.price)}</span>
                            </div>
                        </div>

                        <div>
                            <label style={labelStyle}>Fleksibilitas Harga</label>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                {PRICE_TYPE_OPTIONS.map((opt) => {
                                    const active = formData.isNego === opt.value;
                                    return (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => setFormData((prev) => ({ ...prev, isNego: opt.value }))}
                                            className="km-sell-pill-option"
                                            style={{
                                                flex: 1,
                                                padding: '12px 8px',
                                                borderRadius: '14px',
                                                border: `1px solid ${active ? palette.accent : palette.fieldBorder}`,
                                                backgroundColor: active ? palette.accentSoft : palette.fieldBg,
                                                color: active ? palette.accentText : palette.textSoft,
                                                fontSize: '12px',
                                                fontWeight: '700'
                                            }}
                                        >
                                            {opt.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* 6. Kelengkapan & WhatsApp */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
                        <div>
                            <label style={labelStyle}>Kelengkapan Barang</label>
                            <input
                                type="text"
                                name="kelengkapan"
                                className="km-sell-field"
                                placeholder="Contoh: Unit + kotak + charger"
                                value={formData.kelengkapan}
                                onChange={handleChange}
                                required
                                style={fieldStyle}
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>WhatsApp untuk Janjian</label>
                            <input
                                type="text"
                                name="whatsapp"
                                className="km-sell-field"
                                placeholder="081234567890"
                                inputMode="numeric"
                                maxLength={13}
                                value={formData.whatsapp}
                                onChange={handleChange}
                                required
                                style={fieldStyle}
                            />
                            {formData.whatsapp && !isValidWa(formData.whatsapp) && (
                                <div style={{ marginTop: '5px', fontSize: '11.5px', fontWeight: '600', color: '#dc2626' }}>
                                    Harus diawali 08 dan 10–13 digit.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 7. Titik COD Kampus (Pill Cepat) */}
                    <div>
                        <label style={labelStyle}>Titik Ketemuan (COD)</label>
                        <div
                            className="km-swipe-rail"
                            style={{
                                display: 'flex',
                                gap: '8px',
                                overflowX: 'auto',
                                scrollSnapType: 'x mandatory',
                                WebkitOverflowScrolling: 'touch',
                                paddingBottom: '2px'
                            }}
                        >
                            {COD_LOCATIONS.map((loc) => {
                                const active = formData.location === loc;
                                return (
                                    <button
                                        key={loc}
                                        type="button"
                                        onClick={() => setFormData((prev) => ({ ...prev, location: loc }))}
                                        className="km-sell-pill-option"
                                        style={{
                                            flexShrink: 0,
                                            scrollSnapAlign: 'start',
                                            padding: '8px 13px',
                                            borderRadius: '9999px',
                                            border: `1px solid ${active ? palette.accent : palette.fieldBorder}`,
                                            backgroundColor: active ? palette.accentSoft : palette.fieldBg,
                                            color: active ? palette.accentText : palette.textSoft,
                                            fontSize: '12px',
                                            fontWeight: '600',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '5px',
                                            whiteSpace: 'nowrap'
                                        }}
                                    >
                                        <IconMapPin size={13} />
                                        <span>{loc}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* 8. Detail Barang */}
                    <div>
                        <label style={labelStyle}>Detail Barang</label>
                        <textarea
                            name="description"
                            rows="3"
                            className="km-sell-field"
                            placeholder="Tuliskan detail kondisi, kelayakan pakai, alasan dijual, atau bagian minus secara jujur..."
                            value={formData.description}
                            onChange={handleChange}
                            required
                            style={{ ...fieldStyle, resize: 'vertical', minHeight: '84px', lineHeight: 1.55 }}
                        />
                    </div>

                    {/* Tombol Submit Ramah & Smooth */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="km-btn km-btn-primary"
                        style={{
                            marginTop: '4px',
                            width: '100%',
                            padding: '14px 22px',
                            borderRadius: '16px',
                            fontSize: '14.5px',
                            fontWeight: '700',
                            letterSpacing: '0.01em',
                            opacity: isSubmitting ? 0.75 : 1
                        }}
                    >
                        <IconCheckCircle size={17} />
                        <span>{isSubmitting ? 'Sedang Menayangkan...' : 'Tayangkan Barang Sekarang'}</span>
                    </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// Form dibuat ulang setiap dibuka, jadi isian lama tidak ikut terbawa.
export default function AddProductModal(props) {
    return props.isOpen ? <AddProductForm {...props} /> : null;
}
