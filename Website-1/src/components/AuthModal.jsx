import { API_BASE } from '../services/http';
import ForgotPassword from './ForgotPassword';
import { useState, useEffect } from 'react';
import {
    IconGraduation,
    IconEye,
    IconEyeOff,
    IconShieldCheck,
    IconHandshake,
    IconArrowRight,
    IconArrowLeft,
    IconX,
    IconCheck,
    IconIdCard,
    IconLock,
    IconUser,
    IconPhone,
    IconMail,
    IconAlertCircle
} from './Icons';
import { useFeedback } from './FeedbackProvider';
import { FAKULTAS_PRODI, ANGKATAN_OPTIONS, parseNpm, validateNpmAcademic } from '../data/npmRules';
import { WA_HELP, cleanWaInput, isValidWa } from '../utils/helpers';

const LOCAL_USERS_KEY = 'kampus_market_registered_users';
const API_BASE_URL = API_BASE;

export default function AuthModal({ isOpen, onClose, onLoginSuccess }) {
    const { showToast, showPopup } = useFeedback();
    const [isLoginMode, setIsLoginMode] = useState(true);
    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hoveredBenefit, setHoveredBenefit] = useState(null);
    const [focusedField, setFocusedField] = useState('');
    const [formNotice, setFormNotice] = useState('');


    const defaultFaculty = 'Fakultas Teknik dan Teknologi Informasi (FTTI)';

    const [formData, setFormData] = useState({
        loginNpm: '',
        registerNpm: '',
        name: '',
        faculty: defaultFaculty,
        prodi: FAKULTAS_PRODI[defaultFaculty][0],
        angkatan: '2026',
        whatsapp: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [isForgot, setIsForgot] = useState(false);
    const [npmTaken, setNpmTaken] = useState(false);

    // Begitu NPM 9 digit terisi, cek ke server apakah sudah terdaftar
    useEffect(() => {
        if (isLoginMode || !/^\d{9}$/.test(formData.registerNpm)) {
            setNpmTaken(false);
            return undefined;
        }
        let cancelled = false;
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/api/auth/check-npm?npm=${formData.registerNpm}`);
                const data = await res.json();
                if (!cancelled) setNpmTaken(Boolean(data.exists));
            } catch {
                if (!cancelled) setNpmTaken(false);
            }
        }, 350);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [isLoginMode, formData.registerNpm]);

    if (!isOpen) return null;

    const warnNpmTaken = (npm) => {
        setNpmTaken(true);
        setFormNotice(`NPM ${npm} sudah terdaftar. Silakan masuk dengan akun tersebut.`);
        showPopup({
            type: 'warning',
            badge: 'NPM Sudah Terdaftar',
            title: 'NPM Sudah Terdaftar',
            message: `NPM ${npm} sudah memiliki akun LanjutPakai. Silakan masuk memakai NPM tersebut, atau gunakan "Lupa kata sandi" jika kamu lupa sandinya.`,
            confirmText: 'Masuk ke Akun',
            onConfirm: () => {
                setIsLoginMode(true);
                setStep(1);
                setFormNotice('');
                setFormData((prev) => ({ ...prev, loginNpm: npm }));
            }
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormNotice('');
        if (name === 'faculty') {
            setFormData((prev) => ({
                ...prev,
                faculty: value,
                prodi: FAKULTAS_PRODI[value][0]
            }));
            return;
        }
        if (name === 'registerNpm') {
            const digitsOnly = value.replace(/\D/g, '').slice(0, 9);
            setFormData((prev) => ({
                ...prev,
                registerNpm: digitsOnly,
                email: digitsOnly ? `${digitsOnly}@student.unjaya.ac.id` : ''
            }));
            return;
        }
        if (name === 'whatsapp') {
            setFormData((prev) => ({ ...prev, whatsapp: cleanWaInput(value) }));
            return;
        }
        if (name === 'loginNpm') {
            const cleanInput = value.trim();
            setFormData((prev) => ({ ...prev, loginNpm: cleanInput }));
            return;
        }
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const isRegisterNpmInvalid = formData.registerNpm.length > 0 && !/^\d{9}$/.test(formData.registerNpm);
    const npmAcademicError = !isLoginMode
        ? validateNpmAcademic({
            npm: formData.registerNpm,
            angkatan: formData.angkatan,
            faculty: formData.faculty,
            prodi: formData.prodi
        })
        : '';
    const isWaInvalid = formData.whatsapp.length > 0 && !isValidWa(formData.whatsapp);
    const isPasswordMismatch = formData.confirmPassword && formData.password !== formData.confirmPassword;

    const getPasswordStrength = (pwd) => {
        if (!pwd) return { text: '', color: '#64748b', level: 0 };
        if (pwd.length < 6) return { text: 'Minimal 6 karakter agar akunmu terlindungi', color: '#dc2626', level: 1 };
        const hasLetter = /[a-zA-Z]/.test(pwd);
        const hasNumber = /\d/.test(pwd);
        const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);

        if (hasLetter && hasNumber && hasSymbol && pwd.length >= 8) {
            return { text: 'Sandi sangat kuat & aman', color: '#17795a', level: 3 };
        }
        return { text: 'Cukup baik — kombinasikan angka & simbol agar lebih kuat', color: '#d97706', level: 2 };
    };

    const passStrength = getPasswordStrength(formData.password);

    const getLocalUsers = () => {
        try {
            const raw = localStorage.getItem(LOCAL_USERS_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    };

    const saveLocalUser = (userObj) => {
        const list = getLocalUsers();
        const filtered = list.filter((u) => u.npm !== userObj.npm && u.email !== userObj.email);
        localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify([userObj, ...filtered]));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormNotice('');
        let payload = { ...formData };


        if (isLoginMode) {
            const rawIdentifier = formData.loginNpm.trim();

            if (!rawIdentifier) {
                setFocusedField('loginNpm');
                setFormNotice('Masukkan NPM atau email kampusmu terlebih dahulu ya.');
                showPopup({
                    type: 'warning',
                    badge: 'Lengkapi Data Masuk',
                    title: 'NPM Belum Diisi',
                    message: 'Silakan masukkan Nomor Pokok Mahasiswa (NPM) UNJAYA kamu terlebih dahulu sebelum masuk.',
                    confirmText: 'Isi NPM'
                });
                return;
            }
            if (!formData.password || !formData.password.trim()) {
                setFocusedField('loginPassword');
                setFormNotice('Kata sandi wajib diisi untuk melindungi akun mahasiswamu.');
                showPopup({
                    type: 'warning',
                    badge: 'Keamanan Akun',
                    title: 'Kata Sandi Belum Diisi',
                    message: 'Masukkan kata sandi akun LanjutPakai kamu terlebih dahulu agar proses masuk dapat dilanjutkan.',
                    confirmText: 'Isi Kata Sandi'
                });
                return;
            }
            const cleanNpm = rawIdentifier.includes('@') ? rawIdentifier.split('@')[0] : rawIdentifier;
            payload.email = rawIdentifier.includes('@') ? rawIdentifier.toLowerCase() : `${cleanNpm}@student.unjaya.ac.id`;
            payload.npm = cleanNpm;
        } else {
            if (!formData.email || !formData.email.trim()) {
                setFocusedField('email');
                setFormNotice('Email kampus UNJAYA wajib diisi.');
                showPopup({
                    type: 'warning',
                    badge: 'Verifikasi Kampus',
                    title: 'Email Kampus Belum Diisi',
                    message: 'Masukkan alamat email @student.unjaya.ac.id kamu untuk menyelesaikan pendaftaran.',
                    confirmText: 'Lengkapi Email'
                });
                return;
            }
            if (!formData.password || formData.password.length < 6) {
                setFocusedField('regPassword');
                setFormNotice('Buat kata sandi minimal 6 karakter terlebih dahulu ya.');
                showPopup({
                    type: 'warning',
                    badge: 'Keamanan Akun',
                    title: formData.password ? 'Kata Sandi Terlalu Pendek' : 'Kata Sandi Belum Diisi',
                    message: 'Gunakan kata sandi minimal 6 karakter agar akun LanjutPakai kamu tetap aman.',
                    confirmText: 'Atur Kata Sandi'
                });
                return;
            }
            if (!formData.confirmPassword || isPasswordMismatch) {
                setFocusedField('confirmPassword');
                setFormNotice('Konfirmasi kata sandi belum cocok. Pastikan keduanya sama ya.');
                showPopup({
                    type: 'warning',
                    badge: 'Konfirmasi Sandi',
                    title: 'Konfirmasi Kata Sandi Belum Sesuai',
                    message: 'Ketik ulang kata sandi yang sama pada kolom konfirmasi sebelum menyelesaikan pendaftaran.',
                    confirmText: 'Periksa Sandi'
                });
                return;
            }
            if (npmAcademicError) {
                setStep(2);
                setFormNotice(npmAcademicError);
                showPopup({
                    type: 'warning',
                    badge: 'Verifikasi NPM',
                    title: 'NPM Tidak Sesuai',
                    message: npmAcademicError,
                    confirmText: 'Periksa Data'
                });
                return;
            }
            payload.npm = formData.registerNpm;
            payload.fakultas = formData.faculty;
            payload.email = (formData.email || `${formData.registerNpm}@student.unjaya.ac.id`).trim().toLowerCase();
        }

        const endpoint = isLoginMode ? `${API_BASE_URL}/api/login` : `${API_BASE_URL}/api/register`;
        setIsSubmitting(true);

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            let result = {};
            try {
                result = await response.json();
            } catch {
                result = {};
            }

            if (response.ok && result.success && result.user) {
                saveLocalUser({ ...result.user, password: formData.password });
                if (onLoginSuccess) onLoginSuccess({ ...result.user, token: result.token });
                onClose();
                showToast({
                    type: 'success',
                    title: isLoginMode ? `Selamat datang kembali, ${result.user.name || 'Mahasiswa'}!` : 'Akun Mahasiswa Berhasil Dibuat!',
                    message: isLoginMode
                        ? 'Kamu siap menjelajahi katalog dan bertransaksi dengan teman satu kampus.'
                        : 'Akun UNJAYA kamu sudah aktif. Yuk mulai jual atau cari barang preloved!'
                });
            } else {
                if (!isLoginMode && result.code === 'NPM_EXISTS') {
                    setStep(1);
                    warnNpmTaken(payload.npm);
                } else {
                    const errMsg = result.message || 'Periksa kembali NPM dan kata sandi kamu ya.';
                    setFormNotice(errMsg);
                }
            }
        } catch {
            // Fallback lokal otomatis ketika server backend sedang tidak aktif (mode offline / preview)
            const localUsers = getLocalUsers();
            if (isLoginMode) {
                const matched = localUsers.find(
                    (u) => u.npm === payload.npm || (u.email || '').toLowerCase() === payload.email
                );
                if (matched && matched.password && matched.password !== formData.password) {
                    setFormNotice('Kata sandi yang kamu masukkan belum sesuai.');
                    setIsSubmitting(false);
                    return;
                }
                const sessionUser = matched || {
                    npm: payload.npm,
                    name: payload.npm === '252103002' ? 'Christian Darmawangsa' : `Mahasiswa ${payload.npm}`,
                    fakultas: 'Fakultas Teknik dan Teknologi Informasi (FTTI)',
                    prodi: 'Sistem Informasi (S-1)',
                    angkatan: '2025',
                    whatsapp: '6281234567890',
                    email: payload.email
                };
                if (onLoginSuccess) onLoginSuccess(sessionUser);
                onClose();
                showToast({
                    type: 'success',
                    title: `Halo, ${sessionUser.name}!`,
                    message: 'Berhasil masuk ke LanjutPakai UNJAYA.'
                });
            } else {
                const newUser = {
                    npm: payload.npm,
                    name: formData.name.trim(),
                    fakultas: formData.faculty,
                    prodi: formData.prodi,
                    angkatan: formData.angkatan,
                    whatsapp: formData.whatsapp.trim(),
                    email: payload.email,
                    password: formData.password
                };
                saveLocalUser(newUser);
                const { password: _, ...safeUser } = newUser;
                if (onLoginSuccess) onLoginSuccess(safeUser);
                onClose();
                showPopup({
                    type: 'success',
                    badge: 'Civitas Akademika UNJAYA',
                    title: 'Pendaftaran Berhasil!',
                    message: `Selamat bergabung di LanjutPakai, ${safeUser.name}. Kamu sekarang bisa langsung memasang iklan barang preloved atau menghubungi penjual.`,
                    confirmText: 'Mulai Jelajahi'
                });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const stepLabels = ['Identitas', 'Akademik', 'Keamanan'];

    const getFieldWrapperStyle = (fieldName, hasError = false) => ({
        display: 'flex',
        alignItems: 'center',
        backgroundColor: focusedField === fieldName ? '#ffffff' : '#f8faf9',
        border: `1.5px solid ${hasError ? '#f43f5e' : focusedField === fieldName ? '#1f8d6a' : '#dce1e7'}`,
        borderRadius: '15px',
        transition: 'all 0.2s ease',
        boxShadow: focusedField === fieldName ? '0 0 0 4px rgba(31, 141, 106, 0.12)' : 'none',
        overflow: 'hidden'
    });

    const benefits = [
        {
            id: 'verified',
            icon: <IconShieldCheck size={19} />,
            iconBg: 'rgba(93, 248, 199, 0.18)',
            iconColor: '#7cc2ac',
            title: 'Eksklusif Civitas UNJAYA',
            subtitle: 'Terhubung aman dengan sesama mahasiswa aktif'
        },
        {
            id: 'friendly',
            icon: <IconHandshake size={19} />,
            iconBg: 'rgba(253, 224, 71, 0.18)',
            iconColor: '#e3bc55',
            title: 'Hemat & Bisa Nego Santai',
            subtitle: 'Ketemuan langsung (COD) di area Kampus 1 & 2'
        }
    ];

    return (
        <div
            className="km-modal-overlay"
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(7, 23, 18, 0.62)',
                backdropFilter: 'blur(8px)',
                zIndex: 1300,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px'
            }}
        >
            <div
                className="km-modal-card km-auth-split km-auth-card km-pop-animate"
                onClick={(e) => e.stopPropagation()}
                style={{
                    background: '#ffffff',
                    border: '1px solid rgba(31, 141, 106, 0.22)',
                    borderRadius: '28px',
                    width: '100%',
                    maxWidth: '850px',
                    display: 'flex',
                    overflow: 'hidden',
                    color: '#0f182a',
                    position: 'relative',
                    boxShadow: '0 28px 70px rgba(2, 28, 20, 0.32)',
                    maxHeight: '92vh'
                }}
            >
                {/* PANEL KIRI: VISUAL HANGAT, TIPOGRAFI EDITORIAL & KARTU INTERAKTIF */}
                <div
                    className="km-auth-aside"
                    style={{
                        width: '355px',
                        flexShrink: 0,
                        background: 'linear-gradient(160deg, rgba(2, 50, 35, .88), rgba(4, 97, 68, .78)), url("/Gedung%20unjaya.jpeg") center / cover no-repeat',
                        padding: '36px 30px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        position: 'relative',
                        overflow: 'hidden',
                        color: '#ffffff'
                    }}
                >
                    {/* Ornamen Lingkaran Cahaya Halus */}
                    <div
                        aria-hidden="true"
                        style={{
                            position: 'absolute',
                            top: '-55px',
                            right: '-55px',
                            width: '180px',
                            height: '180px',
                            borderRadius: '50%',
                            background: 'radial-gradient(circle, rgba(253, 224, 71, 0.22) 0%, transparent 70%)',
                            pointerEvents: 'none'
                        }}
                    />

                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '9px',
                                backgroundColor: 'rgba(255, 255, 255, 0.13)',
                                backdropFilter: 'blur(8px)',
                                border: '1px solid rgba(254, 240, 138, 0.34)',
                                padding: '7px 15px',
                                borderRadius: '9999px',
                                color: '#f0dca0',
                                fontSize: '12px',
                                fontWeight: '700',
                                letterSpacing: '0.01em',
                                marginBottom: '24px'
                            }}
                        >
                            <img
                                src="/lp-logo.png"
                                alt="Logo LanjutPakai"
                                style={{
                                    width: '20px',
                                    height: '20px',
                                    borderRadius: '6px',
                                    objectFit: 'cover'
                                }}
                            />
                            <span className="font-display lp-brand" style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff', whiteSpace: 'nowrap' }}>Lanjut<span style={{ color: '#e3bc55' }}>Pakai</span></span>
                        </div>

                        <h2
                            className="font-display"
                            style={{
                                fontSize: '25px',
                                fontWeight: '800',
                                lineHeight: '1.26',
                                margin: '0 0 14px 0',
                                color: '#ffffff',
                                letterSpacing: '-0.02em'
                            }}
                        >
                            {isLoginMode ? (
                                <>
                                    Selamat datang kembali di{' '}
                                    <span className="font-display lp-brand" style={{ color: '#ffffff', fontWeight: 800 }}>Lanjut<span style={{ color: '#e3bc55' }}>Pakai</span></span>
                                </>
                            ) : (
                                <>
                                    Mulai berbagi barang{' '}
                                    <span style={{ color: '#e3bc55' }}>berkualitas</span> di kampus.
                                </>
                            )}
                        </h2>

                        <p
                            style={{
                                fontSize: '13.5px',
                                lineHeight: '1.68',
                                color: 'rgba(236, 253, 248, 0.88)',
                                margin: 0,
                                fontWeight: '400'
                            }}
                        >
                            {isLoginMode
                                ? 'Ruang jual-beli barang preloved terpercaya untuk menunjang kuliah dan kebutuhan kosmu bersama teman satu kampus.'
                                : 'Daftarkan NPM aktifmu dalam 1 menit untuk mulai memasang iklan atau janjian COD langsung di sekitar kampus.'}
                        </p>
                    </div>

                    {/* Kartu Keunggulan Interaktif */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '28px', position: 'relative', zIndex: 1 }}>
                        {benefits.map((b) => {
                            const isHovered = hoveredBenefit === b.id;
                            return (
                                <div
                                    key={b.id}
                                    onMouseEnter={() => setHoveredBenefit(b.id)}
                                    onMouseLeave={() => setHoveredBenefit(null)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '13px',
                                        backgroundColor: isHovered ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.10)',
                                        backdropFilter: 'blur(10px)',
                                        padding: '12px 14px',
                                        borderRadius: '18px',
                                        border: `1px solid ${isHovered ? 'rgba(254, 240, 138, 0.42)' : 'rgba(255, 255, 255, 0.16)'}`,
                                        transform: isHovered ? 'translateX(4px)' : 'translateX(0)',
                                        transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                                        cursor: 'default'
                                    }}
                                >
                                    <div
                                        style={{
                                            width: '38px',
                                            height: '38px',
                                            borderRadius: '12px',
                                            backgroundColor: b.iconBg,
                                            color: b.iconColor,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                            transform: isHovered ? 'scale(1.08)' : 'scale(1)',
                                            transition: 'transform 0.22s ease'
                                        }}
                                    >
                                        {b.icon}
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontSize: '12.5px', color: '#ffffff', fontWeight: '700', lineHeight: '1.3' }}>
                                            {b.title}
                                        </div>
                                        <div style={{ fontSize: '11.5px', color: 'rgba(236, 253, 248, 0.8)', lineHeight: '1.4', marginTop: '2px' }}>
                                            {b.subtitle}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* PANEL KANAN: FORM INTERAKTIF & MODERN */}
                <div
                    className="km-auth-main"
                    style={{
                        flex: 1,
                        padding: '32px 34px 30px',
                        overflowY: 'auto',
                        position: 'relative',
                        backgroundColor: '#ffffff'
                    }}
                >
                    {isForgot && (
                        <ForgotPassword
                            initialEmail={formData.email}
                            apiBaseUrl={API_BASE_URL}
                            onBack={() => setIsForgot(false)}
                        />
                    )}
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup"
                        style={{
                            position: 'absolute',
                            top: '20px',
                            right: '20px',
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            backgroundColor: '#f1f5f9',
                            border: '1px solid #e2e8f0',
                            color: '#475569',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                    >
                        <IconX size={18} />
                    </button>

                    {/* Segmented Mode Switcher */}
                    <div
                        style={{
                            display: 'inline-flex',
                            backgroundColor: '#f1f5f9',
                            padding: '4px',
                            borderRadius: '9999px',
                            border: '1px solid #e2e8f0',
                            marginBottom: '20px'
                        }}
                    >
                        <button
                            type="button"
                            onClick={() => { setIsLoginMode(true); setStep(1); setFormNotice(''); }}
                            style={{
                                padding: '8px 22px',
                                borderRadius: '9999px',
                                border: 'none',
                                fontSize: '13px',
                                fontWeight: '700',
                                cursor: 'pointer',
                                transition: 'all 0.22s ease',
                                backgroundColor: isLoginMode ? '#17795a' : 'transparent',
                                color: isLoginMode ? '#ffffff' : '#475569',
                                boxShadow: isLoginMode ? '0 4px 12px rgba(6, 149, 104, 0.26)' : 'none'
                            }}
                        >
                            Masuk
                        </button>
                        <button
                            type="button"
                            onClick={() => { setIsLoginMode(false); setStep(1); setFormNotice(''); }}
                            style={{
                                padding: '8px 22px',
                                borderRadius: '9999px',
                                border: 'none',
                                fontSize: '13px',
                                fontWeight: '700',
                                cursor: 'pointer',
                                transition: 'all 0.22s ease',
                                backgroundColor: !isLoginMode ? '#17795a' : 'transparent',
                                color: !isLoginMode ? '#ffffff' : '#475569',
                                boxShadow: !isLoginMode ? '0 4px 12px rgba(6, 149, 104, 0.26)' : 'none'
                            }}
                        >
                            Daftar Akun
                        </button>
                    </div>

                    {/* Heading Form */}
                    <div style={{ marginBottom: '20px' }}>
                        <h3 className="font-display" style={{ margin: '0 0 6px 0', fontSize: '21px', fontWeight: '800', color: '#0f182a', letterSpacing: '-0.015em' }}>
                            {isLoginMode ? 'Masuk ke Akun Mahasiswa' : 'Buat Akun Mahasiswa Baru'}
                        </h3>
                        <p style={{ fontSize: '13px', color: '#64748b', margin: 0, lineHeight: '1.5' }}>
                            {isLoginMode
                                ? 'Gunakan NPM UNJAYA dan kata sandi untuk mengakses lapak & keranjangmu.'
                                : 'Isi 3 langkah singkat berikut untuk mulai bertransaksi di kampus.'}
                        </p>
                    </div>

                    {/* Banner Notifikasi Halus di Dalam Form */}
                    {formNotice && (
                        <div
                            className="km-pop-animate"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '11px 14px',
                                borderRadius: '14px',
                                backgroundColor: '#fff1f2',
                                border: '1px solid #fecdd3',
                                color: '#be123c',
                                fontSize: '12.5px',
                                fontWeight: '600',
                                marginBottom: '16px'
                            }}
                        >
                            <IconAlertCircle size={17} />
                            <span style={{ flex: 1, lineHeight: '1.45' }}>{formNotice}</span>
                        </div>
                    )}

                    {/* Stepper Pill untuk Register */}
                    {!isLoginMode && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                            {stepLabels.map((label, idx) => {
                                const stepNum = idx + 1;
                                const isActive = step === stepNum;
                                const isDone = step > stepNum;
                                return (
                                    <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        <div
                                            style={{
                                                height: '5px',
                                                borderRadius: '9999px',
                                                backgroundColor: isDone || isActive ? '#1f8d6a' : '#e2e8f0',
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        />
                                        <span
                                            style={{
                                                fontSize: '11.5px',
                                                fontWeight: isActive ? '700' : '600',
                                                color: isActive ? '#17795a' : isDone ? '#057753' : '#64748b',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '4px'
                                            }}
                                        >
                                            {isDone && <IconCheck size={12} />}
                                            {stepNum}. {label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} noValidate autoComplete="off" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {/* ================= MODE LOGIN ================= */}
                        {isLoginMode && (
                            <>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', marginBottom: '7px', color: '#1e293b' }}>
                                        Nomor Pokok Mahasiswa (NPM)
                                    </label>
                                    <div style={getFieldWrapperStyle('loginNpm')}>
                                        <span style={{ paddingLeft: '14px', color: focusedField === 'loginNpm' ? '#17795a' : '#64748b', display: 'flex' }}>
                                            <IconIdCard size={17} />
                                        </span>
                                        <input
                                            type="text"
                                            name="loginNpm"
                                            autoComplete="off"
                                            data-lpignore="true"
                                            data-1p-ignore
                                            placeholder="Contoh: 252103002"
                                            value={formData.loginNpm}
                                            onChange={handleChange}
                                            onFocus={() => setFocusedField('loginNpm')}
                                            onBlur={() => setFocusedField('')}
                                            required
                                            style={{
                                                flex: 1,
                                                padding: '12px 12px',
                                                background: 'transparent',
                                                border: 'none',
                                                color: '#0f182a',
                                                fontSize: '14px',
                                                outline: 'none',
                                                minWidth: 0
                                            }}
                                        />
                                        <span
                                            style={{
                                                padding: '0 13px',
                                                fontSize: '11.5px',
                                                fontWeight: '600',
                                                color: '#057753',
                                                backgroundColor: '#ecfdf8',
                                                borderLeft: '1px solid #cefdee',
                                                display: 'flex',
                                                alignItems: 'center',
                                                height: '44px',
                                                userSelect: 'none',
                                                whiteSpace: 'nowrap'
                                            }}
                                        >
                                            @student.unjaya.ac.id
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', marginBottom: '7px', color: '#1e293b' }}>
                                        Kata Sandi
                                    </label>
                                    <div style={getFieldWrapperStyle('loginPassword')}>
                                        <span style={{ paddingLeft: '14px', color: focusedField === 'loginPassword' ? '#17795a' : '#64748b', display: 'flex' }}>
                                            <IconLock size={16} />
                                        </span>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            autoComplete="new-password"
                                            data-lpignore="true"
                                            data-1p-ignore
                                            placeholder="Masukkan kata sandimu"
                                            value={formData.password}
                                            onChange={handleChange}
                                            onFocus={() => setFocusedField('loginPassword')}
                                            onBlur={() => setFocusedField('')}
                                            required
                                            style={{
                                                flex: 1,
                                                padding: '12px 12px',
                                                background: 'transparent',
                                                border: 'none',
                                                color: '#0f182a',
                                                fontSize: '14px',
                                                outline: 'none'
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            aria-label="Tampilkan atau sembunyikan kata sandi"
                                            style={{
                                                padding: '0 14px',
                                                background: 'none',
                                                border: 'none',
                                                color: '#64748b',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center'
                                            }}
                                        >
                                            {showPassword ? <IconEyeOff size={17} /> : <IconEye size={17} />}
                                        </button>
                                    </div>
                                </div>

                                <button type="button" className="lp-link" onClick={() => setIsForgot(true)}>Lupa kata sandi?</button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="km-btn km-btn-primary"
                                    style={{
                                        marginTop: '6px',
                                        padding: '13.5px 20px',
                                        fontSize: '14px',
                                        width: '100%'
                                    }}
                                >
                                    <span>{isSubmitting ? 'Menghubungkan ke Akun...' : 'Masuk ke LanjutPakai'}</span>
                                    {!isSubmitting && <IconArrowRight size={17} />}
                                </button>
                            </>
                        )}

                        {/* ================= REGISTER TAHAP 1 ================= */}
                        {!isLoginMode && step === 1 && (
                            <>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', marginBottom: '7px', color: '#1e293b' }}>
                                        NPM UNJAYA (9 Digit)
                                    </label>
                                    <div style={getFieldWrapperStyle('registerNpm', isRegisterNpmInvalid)}>
                                        <span style={{ paddingLeft: '14px', color: '#64748b', display: 'flex' }}>
                                            <IconIdCard size={17} />
                                        </span>
                                        <input
                                            type="text"
                                            name="registerNpm"
                                            placeholder="Contoh: 252103002"
                                            value={formData.registerNpm}
                                            onChange={handleChange}
                                            onFocus={() => setFocusedField('registerNpm')}
                                            onBlur={() => setFocusedField('')}
                                            required
                                            style={{
                                                flex: 1,
                                                padding: '12px 12px',
                                                background: 'transparent',
                                                border: 'none',
                                                color: '#0f182a',
                                                fontSize: '14px',
                                                outline: 'none'
                                            }}
                                        />
                                    </div>
                                    {isRegisterNpmInvalid && (
                                        <span style={{ fontSize: '11.5px', color: '#dc2626', marginTop: '5px', display: 'block' }}>
                                            NPM UNJAYA terdiri dari 9 digit angka.
                                        </span>
                                    )}
                                    {npmTaken && !isRegisterNpmInvalid && (
                                        <span role="alert" style={{ fontSize: '12px', fontWeight: 700, color: '#b45309', background: '#f0f4fa', border: '1px solid #fcd34d', borderRadius: '10px', padding: '7px 10px', marginTop: '7px', display: 'block' }}>
                                            ⚠️ NPM {formData.registerNpm} sudah terdaftar. Silakan masuk dengan akun tersebut.
                                        </span>
                                    )}
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', marginBottom: '7px', color: '#1e293b' }}>
                                        Nama Lengkap (Sesuai KTM)
                                    </label>
                                    <div style={getFieldWrapperStyle('name')}>
                                        <span style={{ paddingLeft: '14px', color: '#64748b', display: 'flex' }}>
                                            <IconUser size={16} />
                                        </span>
                                        <input
                                            type="text"
                                            name="name"
                                            placeholder="Masukkan nama lengkap kamu"
                                            value={formData.name}
                                            onChange={handleChange}
                                            onFocus={() => setFocusedField('name')}
                                            onBlur={() => setFocusedField('')}
                                            required
                                            style={{
                                                flex: 1,
                                                padding: '12px 12px',
                                                background: 'transparent',
                                                border: 'none',
                                                color: '#0f182a',
                                                fontSize: '14px',
                                                outline: 'none'
                                            }}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={async () => {
                                        if (!formData.registerNpm || !formData.name.trim() || isRegisterNpmInvalid) {
                                            setFormNotice('Lengkapi NPM 9 digit dan nama lengkapmu terlebih dahulu ya.');
                                            return;
                                        }
                                        const npmInfo = parseNpm(formData.registerNpm);
                                        if (!npmInfo) {
                                            setFormNotice('NPM tidak dikenali sebagai NPM resmi UNJAYA. Periksa kembali angkanya ya.');
                                            return;
                                        }
                                        try {
                                            const res = await fetch(`${API_BASE_URL}/api/auth/check-npm?npm=${formData.registerNpm}`);
                                            const data = await res.json();
                                            if (data.exists) {
                                                warnNpmTaken(formData.registerNpm);
                                                return;
                                            }
                                        } catch {
                                            // Server tidak aktif: lanjut ke mode offline seperti sebelumnya
                                        }
                                        // Isi otomatis angkatan, fakultas, dan prodi sesuai NPM
                                        setFormData((prev) => ({
                                            ...prev,
                                            faculty: npmInfo.faculty,
                                            prodi: npmInfo.prodi,
                                            angkatan: npmInfo.angkatan
                                        }));
                                        setStep(2);
                                    }}
                                    className="km-btn km-btn-primary"
                                    style={{ marginTop: '6px', padding: '13px 20px', fontSize: '13.5px', width: '100%' }}
                                >
                                    <span>Lanjut ke Info Akademik</span>
                                    <IconArrowRight size={16} />
                                </button>
                            </>
                        )}

                        {/* ================= REGISTER TAHAP 2 ================= */}
                        {!isLoginMode && step === 2 && (
                            <>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', marginBottom: '7px', color: '#1e293b' }}>
                                        Fakultas
                                    </label>
                                    <select
                                        name="faculty"
                                        value={formData.faculty}
                                        onChange={handleChange}
                                        className="km-input"
                                        style={{
                                            width: '100%',
                                            padding: '12px 14px',
                                            borderRadius: '15px',
                                            backgroundColor: '#f8faf9',
                                            border: '1.5px solid #dce1e7',
                                            color: '#0f182a',
                                            fontSize: '13.5px'
                                        }}
                                    >
                                        {Object.keys(FAKULTAS_PRODI).map((fak) => (
                                            <option key={fak} value={fak}>{fak}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', marginBottom: '7px', color: '#1e293b' }}>
                                        Program Studi
                                    </label>
                                    <select
                                        name="prodi"
                                        value={formData.prodi}
                                        onChange={handleChange}
                                        className="km-input"
                                        style={{
                                            width: '100%',
                                            padding: '12px 14px',
                                            borderRadius: '15px',
                                            backgroundColor: '#f8faf9',
                                            border: '1.5px solid #dce1e7',
                                            color: '#0f182a',
                                            fontSize: '13.5px'
                                        }}
                                    >
                                        {FAKULTAS_PRODI[formData.faculty]?.map((pr) => (
                                            <option key={pr} value={pr}>{pr}</option>
                                        ))}
                                    </select>
                                </div>

                                <div style={{ display: 'flex', gap: '12px' }}>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', marginBottom: '7px', color: '#1e293b' }}>
                                            Angkatan
                                        </label>
                                        <select
                                            name="angkatan"
                                            value={formData.angkatan}
                                            onChange={handleChange}
                                            style={{
                                                width: '100%',
                                                padding: '12px 12px',
                                                borderRadius: '15px',
                                                backgroundColor: '#f8faf9',
                                                border: '1.5px solid #dce1e7',
                                                color: '#0f182a',
                                                fontSize: '13.5px'
                                            }}
                                        >
                                            {ANGKATAN_OPTIONS.map((th) => (
                                                <option key={th} value={th}>{th}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div style={{ flex: 2 }}>
                                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', marginBottom: '7px', color: '#1e293b' }}>
                                            Nomor WhatsApp
                                        </label>
                                        <div style={getFieldWrapperStyle('whatsapp', isWaInvalid)}>
                                            <span style={{ paddingLeft: '12px', color: '#64748b', display: 'flex' }}>
                                                <IconPhone size={15} />
                                            </span>
                                            <input
                                                type="text"
                                                name="whatsapp"
                                                placeholder="081234567890"
                                                value={formData.whatsapp}
                                                onChange={handleChange}
                                                onFocus={() => setFocusedField('whatsapp')}
                                                onBlur={() => setFocusedField('')}
                                                required
                                                style={{
                                                    flex: 1,
                                                    padding: '12px 10px',
                                                    background: 'transparent',
                                                    border: 'none',
                                                    color: '#0f182a',
                                                    fontSize: '13.5px',
                                                    outline: 'none'
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div
                                    role="status"
                                    style={{
                                        fontSize: '12px',
                                        fontWeight: '600',
                                        lineHeight: 1.5,
                                        padding: '9px 12px',
                                        borderRadius: '12px',
                                        color: npmAcademicError ? '#8f2f27' : '#076044',
                                        backgroundColor: npmAcademicError ? '#fff1ef' : '#ecf7f4',
                                        border: `1px solid ${npmAcademicError ? '#efb3ac' : '#b0e3d3'}`
                                    }}
                                >
                                    {npmAcademicError || `NPM ${formData.registerNpm} sesuai dengan angkatan ${formData.angkatan} dan prodi ${formData.prodi}.`}
                                </div>

                                <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                                    <button
                                        type="button"
                                        onClick={() => { setStep(1); setFormNotice(''); }}
                                        className="km-btn"
                                        style={{
                                            flex: 1,
                                            padding: '12px',
                                            fontSize: '13px',
                                            backgroundColor: '#f1f5f9',
                                            color: '#334155',
                                            border: '1px solid #cbd5e1'
                                        }}
                                    >
                                        <IconArrowLeft size={15} />
                                        <span>Kembali</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (!formData.whatsapp || isWaInvalid) {
                                                setFormNotice(WA_HELP);
                                                return;
                                            }
                                            if (npmAcademicError) {
                                                setFormNotice(npmAcademicError);
                                                return;
                                            }
                                            setStep(3);
                                        }}
                                        className="km-btn km-btn-primary"
                                        style={{ flex: 2, padding: '12px', fontSize: '13.5px' }}
                                    >
                                        <span>Lanjut ke Keamanan</span>
                                        <IconArrowRight size={15} />
                                    </button>
                                </div>
                            </>
                        )}

                        {/* ================= REGISTER TAHAP 3 ================= */}
                        {!isLoginMode && step === 3 && (
                            <>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', marginBottom: '7px', color: '#1e293b' }}>
                                        Email Kampus UNJAYA
                                    </label>
                                    <div style={getFieldWrapperStyle('email')}>
                                        <span style={{ paddingLeft: '14px', color: '#64748b', display: 'flex' }}>
                                            <IconMail size={16} />
                                        </span>
                                        <input
                                            type="email"
                                            name="email"
                                            placeholder={`${formData.registerNpm || 'npm'}@student.unjaya.ac.id`}
                                            value={formData.email}
                                            onChange={handleChange}
                                            onFocus={() => setFocusedField('email')}
                                            onBlur={() => setFocusedField('')}
                                            required
                                            style={{
                                                flex: 1,
                                                padding: '12px 12px',
                                                background: 'transparent',
                                                border: 'none',
                                                color: '#0f182a',
                                                fontSize: '13.5px',
                                                outline: 'none'
                                            }}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', marginBottom: '7px', color: '#1e293b' }}>
                                        Buat Kata Sandi
                                    </label>
                                    <div style={getFieldWrapperStyle('regPassword')}>
                                        <span style={{ paddingLeft: '14px', color: '#64748b', display: 'flex' }}>
                                            <IconLock size={16} />
                                        </span>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            placeholder="Minimal 6 karakter"
                                            value={formData.password}
                                            onChange={handleChange}
                                            onFocus={() => setFocusedField('regPassword')}
                                            onBlur={() => setFocusedField('')}
                                            required
                                            style={{
                                                flex: 1,
                                                padding: '12px 12px',
                                                background: 'transparent',
                                                border: 'none',
                                                color: '#0f182a',
                                                fontSize: '13.5px',
                                                outline: 'none'
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            style={{
                                                padding: '0 14px',
                                                background: 'none',
                                                border: 'none',
                                                color: '#64748b',
                                                cursor: 'pointer',
                                                display: 'flex'
                                            }}
                                        >
                                            {showPassword ? <IconEyeOff size={17} /> : <IconEye size={17} />}
                                        </button>
                                    </div>
                                    {formData.password.length > 0 && (
                                        <span style={{ fontSize: '11.5px', fontWeight: '600', color: passStrength.color, marginTop: '5px', display: 'block' }}>
                                            {passStrength.text}
                                        </span>
                                    )}
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', marginBottom: '7px', color: '#1e293b' }}>
                                        Konfirmasi Kata Sandi
                                    </label>
                                    <div style={getFieldWrapperStyle('confirmPassword', Boolean(isPasswordMismatch))}>
                                        <span style={{ paddingLeft: '14px', color: '#64748b', display: 'flex' }}>
                                            <IconLock size={16} />
                                        </span>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            name="confirmPassword"
                                            placeholder="Ketik ulang kata sandi"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            onFocus={() => setFocusedField('confirmPassword')}
                                            onBlur={() => setFocusedField('')}
                                            required
                                            style={{
                                                flex: 1,
                                                padding: '12px 12px',
                                                background: 'transparent',
                                                border: 'none',
                                                color: '#0f182a',
                                                fontSize: '13.5px',
                                                outline: 'none'
                                            }}
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                                    <button
                                        type="button"
                                        onClick={() => { setStep(2); setFormNotice(''); }}
                                        className="km-btn"
                                        style={{
                                            flex: 1,
                                            padding: '12px',
                                            fontSize: '13px',
                                            backgroundColor: '#f1f5f9',
                                            color: '#334155',
                                            border: '1px solid #cbd5e1'
                                        }}
                                    >
                                        <IconArrowLeft size={15} />
                                        <span>Kembali</span>
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="km-btn km-btn-primary"
                                        style={{ flex: 2, padding: '12px', fontSize: '13.5px' }}
                                    >
                                        <span>{isSubmitting ? 'Menyimpan Akun...' : 'Selesaikan Pendaftaran'}</span>
                                        {!isSubmitting && <IconCheck size={16} />}
                                    </button>
                                </div>
                            </>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
}
