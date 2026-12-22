import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
    IconCheckCircle,
    IconAlertCircle,
    IconInfo,
    IconSparkles,
    IconX,
    IconArrowRight,
    IconShoppingCart,
} from './Icons';

const FeedbackContext = createContext(null);

// Ikon dipilih sesuai isi konfirmasi.
const EMOJI = [
    [/keluar/, '👋'], [/terjual/, '🤝'], [/hapus/, '🗑️'], [/tayang/, '🛍️'], [/lapor/, '🚩'],
    [/foto/, '📷'], [/harga/, '🏷️'], [/whatsapp|nomor/, '💬'], [/sandi|password/, '🔑'], [/judul|detail|kelengkapan|lengkapi|data|npm|email|nama/, '📝'],
    [/keranjang/, '🧺'], [/masuk|selamat/, '😊']
];
const pickEmoji = ({ title = '', badge = '', type }) => {
    for (const text of [title, badge]) {
        const hit = EMOJI.find(([re]) => re.test(text.toLowerCase()));
        if (hit) return hit[1];
    }
    return type === 'success' ? '🎉' : type === 'error' || type === 'warning' ? '🤔' : '💡';
};

const AUTH_ART = {
    lock: 'M14 22v-5a10 10 0 0 1 20 0v5M11 22h26v18H11zM24 29v5',
    cap: 'M4 19 24 10l20 9-20 9zM13 24v10c6 6 16 6 22 0V24M44 19v13',
    mail: 'M7 13h34v23H7zM7 14l17 13 17-13'
};
const authArt = ({ title = '', badge = '', type }) => {
    // Popup "Masuk ke Keranjang" memakai ikon keranjang yang sama dengan ikon di header & kartu produk
    if (/keranjang/i.test(title) && !/hapus/i.test(title)) return <IconShoppingCart size={24} />;
    if (type === 'success' && /masuk|daftar|selamat datang|akun/i.test(title)) return (
        <svg width="84" height="84" viewBox="0 0 84 84" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="42" cy="42" r="32" fill="#13684d" />
            <path d="M20 37 42 27l22 10-22 10z" fill="#e3bc55" />
            <path d="M30 43v11c7 6 17 6 24 0V43l-12 6z" fill="#f6e3ab" />
            <path d="M64 37v14" stroke="#e3bc55" strokeWidth="3" />
            <path d="M11 15v9M7 19h9M71 61v9M67 65h9" stroke="#e3bc55" strokeWidth="3" />
            <circle cx="70" cy="14" r="4" fill="#4cac8d" /><circle cx="13" cy="66" r="3" fill="#c96f5a" />
        </svg>
    );
    const t = `${title} ${badge}`.toLowerCase();
    const art = (bg, body) => (
        <svg width="84" height="84" viewBox="0 0 84 84" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="42" cy="42" r="32" fill={bg} />{body}
        </svg>
    );
    // Data profil berhasil diperbarui: kartu identitas dengan lencana centang
    if (/profil diperbarui/.test(t)) return art('#1e40af', <>
        <rect x="19" y="27" width="44" height="31" rx="6" fill="#fff" />
        <circle cx="31" cy="39" r="5.5" fill="#047857" />
        <path d="M22.5 53q8.500-11 17 0z" fill="#047857" />
        <path d="M45 37h12M45 44h9" stroke="#93c5fd" strokeWidth="3.4" />
        <g style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: 'lpPopI 1.6s cubic-bezier(.3,1.6,.5,1) infinite' }}>
            <circle cx="61" cy="58" r="12" fill="#e3bc55" stroke="#fff" strokeWidth="3" />
            <path d="m55.500 58.500 4 4 7-8" stroke="#0e382b" strokeWidth="3.4" />
        </g>
        <path d="M13 17v8M9 21h8M70 18v8M66 22h8" stroke="#e3bc55" strokeWidth="3" />
    </>);
    // Pesan / pertanyaan terkirim: pesawat kertas meluncur
    if (/terkirim/.test(t) && !/belum|gagal/.test(t)) return art('#13684d', <>
        <g style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: 'lpFly 1.8s ease-in-out infinite' }}>
            <path d="M22 41 63 23 51 61 41 48z" fill="#f6e3ab" />
            <path d="M41 48 63 23 33 44z" fill="#e3bc55" />
            <path d="M41 48v11l6-7" fill="#c9a24a" stroke="none" />
        </g>
        <path d="M12 50h9M9 58h13" stroke="#e3bc55" strokeWidth="3" />
        <path d="M66 12v8M62 16h8" stroke="#f6e3ab" strokeWidth="3" />
        <circle cx="14" cy="24" r="3" fill="#4cac8d" />
    </>);
    // Barang tersedia lagi: kotak barang dengan lencana centang emas
    if (/tersedia lagi|tampilkan lagi/.test(t)) return art('#13684d', <>
        <path d="M22 34 40 26 58 34V54L40 62 22 54z" fill="#f6e3ab" />
        <path d="M22 34 40 42 58 34M40 42v20" stroke="#13684d" strokeWidth="2.6" />
        <path d="M31 30 49 38" stroke="#c9a24a" strokeWidth="2.6" />
        <g style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: 'lpPopI 1.6s cubic-bezier(.3,1.6,.5,1) infinite' }}>
            <circle cx="60" cy="26" r="11" fill="#e3bc55" stroke="#fff" strokeWidth="3" />
            <path d="m54.5 26.5 4 4 7-8" stroke="#0e382b" strokeWidth="3.2" />
        </g>
        <path d="M11 50v8M7 54h8" stroke="#e3bc55" strokeWidth="3" />
        <circle cx="70" cy="62" r="3" fill="#4cac8d" />
    </>);
    if (/terjual/.test(t)) return art('#13684d', <><path d="M26 30h20l14 14-16 16-18-18z" fill="#f6e3ab" /><circle cx="34" cy="38" r="3" fill="#13684d" /><path d="M42 50l5 5 11-12" stroke="#13684d" strokeWidth="4" strokeDasharray="30" style={{ animation: 'lpDraw 1.6s ease infinite' }} /><path d="M11 17v8M7 21h8M72 62v8M68 66h8" stroke="#e3bc55" strokeWidth="3" /></>);
    if (/hapus/.test(t)) return art('#b4453c', <><g style={{ transformOrigin: '52px 29px', animation: 'lpLid 1.8s ease-in-out infinite' }}><path d="M27 29h30M37 29v-4h10v4" stroke="#fff" strokeWidth="4" /></g><path d="M30 34h24l-2 24H32z" fill="#fff" /><path d="M38 40v12M46 40v12" stroke="#b4453c" strokeWidth="3" /></>);
    if (/keluar|tayang|barang|foto/.test(t)) return null;
    const key = /sandi|password/.test(t) ? 'lock' : /email|kode/.test(t) ? 'mail' : /masuk|daftar|npm|login|civitas/.test(t) ? 'cap' : null;
    return key && <svg width="38" height="38" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d={AUTH_ART[key]} /></svg>;
};

export function useFeedback() {
    const ctx = useContext(FeedbackContext);
    if (!ctx) {
        throw new Error('useFeedback harus digunakan di dalam FeedbackProvider');
    }
    return ctx;
}

export function FeedbackProvider({ children, isDarkMode = false }) {
    const [toasts, setToasts] = useState([]);
    const [dialog, setDialog] = useState(null);

    const dismissToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const showToast = useCallback(({
        type = 'info',
        title,
        message,
        duration = 4400,
        actionLabel,
        onAction
    }) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        setToasts((prev) => [...prev.slice(-2), { id, type, title, message, actionLabel, onAction }]);
        if (duration > 0) {
            setTimeout(() => {
                dismissToast(id);
            }, duration);
        }
        return id;
    }, [dismissToast]);

    const showPopup = useCallback(({
        type = 'info',
        badge,
        title,
        message,
        confirmText = 'Mengerti',
        cancelText = null,
        danger = false,
        onConfirm,
        onCancel
    }) => {
        return new Promise((resolve) => {
            setDialog({
                type,
                badge,
                title,
                message,
                confirmText,
                cancelText,
                danger,
                onConfirm: () => {
                    setDialog(null);
                    if (onConfirm) onConfirm();
                    resolve(true);
                },
                onCancel: () => {
                    setDialog(null);
                    if (onCancel) onCancel();
                    resolve(false);
                }
            });
        });
    }, []);

    const showConfirm = useCallback((options) => {
        return showPopup({
            type: options.danger ? 'warning' : 'confirm',
            confirmText: options.confirmText || 'Ya, Lanjutkan',
            cancelText: options.cancelText || 'Batal',
            ...options
        });
    }, [showPopup]);

    useEffect(() => {
        if (!dialog) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') dialog.onCancel();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [dialog]);

    const getVariantMeta = (type, danger = false) => {
        if (danger || type === 'error') {
            return {
                accentBg: isDarkMode ? 'rgba(244, 63, 94, 0.16)' : '#fff1f2',
                accentBorder: isDarkMode ? 'rgba(251, 113, 133, 0.36)' : '#fecdd3',
                iconColor: isDarkMode ? '#fda4af' : '#e11d48',
                gradient: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)',
                shadow: 'rgba(244, 63, 94, 0.28)',
                Icon: IconAlertCircle
            };
        }
        if (type === 'success') {
            return {
                accentBg: isDarkMode ? 'rgba(31, 141, 106, 0.16)' : '#ecfdf8',
                accentBorder: isDarkMode ? 'rgba(76, 172, 141, 0.36)' : '#9ffbde',
                iconColor: isDarkMode ? '#7cc2ac' : '#17795a',
                gradient: 'linear-gradient(135deg, #1f8d6a 0%, #17795a 100%)',
                shadow: 'rgba(31, 141, 106, 0.28)',
                Icon: IconSparkles
            };
        }
        if (type === 'warning') {
            return {
                accentBg: isDarkMode ? 'rgba(245, 158, 11, 0.16)' : '#f0f4fa',
                accentBorder: isDarkMode ? 'rgba(251, 191, 36, 0.36)' : '#fde68a',
                iconColor: isDarkMode ? '#fcd34d' : '#d97706',
                gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                shadow: 'rgba(245, 158, 11, 0.28)',
                Icon: IconAlertCircle
            };
        }
        return {
            accentBg: isDarkMode ? 'rgba(31, 141, 106, 0.15)' : '#f0fdf9',
            accentBorder: isDarkMode ? 'rgba(93, 248, 199, 0.30)' : '#b6fce6',
            iconColor: isDarkMode ? '#7cc2ac' : '#057753',
            gradient: 'linear-gradient(135deg, #1f8d6a 0%, #057753 100%)',
            shadow: 'rgba(31, 141, 106, 0.26)',
            Icon: IconInfo
        };
    };
    const textMain = isDarkMode ? '#f8fafc' : '#0f182a';
    const textSoft = isDarkMode ? '#cbd5e1' : '#475569';

    return (
        <FeedbackContext.Provider value={{ showToast, showPopup, showConfirm, dismissToast }}>
            {children}

            {/* FLOATING TOAST STACK */}
            {toasts.length > 0 && (
                <div
                    aria-live="polite"
                    style={{
                        position: 'fixed',
                        top: '20px',
                        right: '20px',
                        zIndex: 99990,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                        maxWidth: 'calc(100vw - 32px)',
                        width: '376px',
                        pointerEvents: 'none'
                    }}
                >
                    {toasts.map((t) => {
                        const meta = getVariantMeta(t.type);
                        const IconComp = meta.Icon;
                        return (
                            <div
                                key={t.id}
                                className="km-pop-animate"
                                style={{
                                    pointerEvents: 'auto',
                                    backgroundColor: isDarkMode ? 'rgba(9, 35, 27, 0.96)' : 'rgba(255, 255, 255, 0.98)',
                                    backdropFilter: 'blur(16px)',
                                    border: `1px solid ${meta.accentBorder}`,
                                    borderRadius: '18px',
                                    padding: '14px 16px',
                                    boxShadow: isDarkMode
                                        ? '0 18px 40px rgba(0, 0, 0, 0.48)'
                                        : '0 18px 38px rgba(15, 24, 42, 0.14)',
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: '12px'
                                }}
                            >
                                <div
                                    style={{
                                        width: '38px',
                                        height: '38px',
                                        borderRadius: '12px',
                                        backgroundColor: meta.accentBg,
                                        border: `1px solid ${meta.accentBorder}`,
                                        color: meta.iconColor,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                    }}
                                >
                                    <span className="lp-emo" data-e={pickEmoji(t)} style={{ fontSize: '19px' }}>{authArt(t) || pickEmoji(t)}</span>
                                </div>

                                <div style={{ flex: 1, minWidth: 0 }}>
                                    {t.title && (
                                        <div
                                            className="font-display"
                                            style={{
                                                fontSize: '13.5px',
                                                fontWeight: '700',
                                                color: textMain,
                                                lineHeight: '1.3',
                                                marginBottom: t.message ? '3px' : 0
                                            }}
                                        >
                                            {t.title}
                                        </div>
                                    )}
                                    {t.message && (
                                        <div
                                            style={{
                                                fontSize: '12.5px',
                                                color: textSoft,
                                                lineHeight: '1.48'
                                            }}
                                        >
                                            {t.message}
                                        </div>
                                    )}
                                    {t.actionLabel && t.onAction && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                dismissToast(t.id);
                                                t.onAction();
                                            }}
                                            style={{
                                                marginTop: '8px',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '5px',
                                                padding: '5px 12px',
                                                borderRadius: '9999px',
                                                border: 'none',
                                                background: meta.gradient,
                                                color: '#ffffff',
                                                fontSize: '11.5px',
                                                fontWeight: '700',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <span>{t.actionLabel}</span>
                                            <IconArrowRight size={12} />
                                        </button>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => dismissToast(t.id)}
                                    aria-label="Tutup notifikasi"
                                    style={{
                                        width: '26px',
                                        height: '26px',
                                        borderRadius: '50%',
                                        border: 'none',
                                        backgroundColor: isDarkMode ? 'rgba(255, 255, 255,0.06)' : '#f1f5f9',
                                        color: textSoft,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        flexShrink: 0
                                    }}
                                >
                                    <IconX size={14} />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* AESTHETIC POP-UP DIALOG (PORTAL TO BODY FOR DESKTOP & MOBILE) */}
            {dialog && typeof document !== 'undefined' && createPortal(
                <div className="lp-dialog-overlay" onClick={dialog.onCancel}>
                    <div className="lp-dialog km-pop-animate" role="dialog" aria-modal="true" aria-label={dialog.title} onClick={(e) => e.stopPropagation()}>
                        <div className={`lp-dialog-icon ${dialog.danger ? 'is-danger' : ''} ${authArt(dialog) ? 'is-art' : ''}`} aria-hidden="true" data-e={pickEmoji(dialog)}><span>{authArt(dialog) || pickEmoji(dialog)}</span></div>
                        <h3 className="font-display">{dialog.title}</h3>
                        <p>{dialog.message}</p>
                        <div className="lp-dialog-actions">
                            {dialog.cancelText && <button type="button" onClick={dialog.onCancel}>{dialog.cancelText}</button>}
                            <button type="button" className={dialog.danger ? 'is-danger' : 'is-primary'} onClick={dialog.onConfirm}>{dialog.confirmText}</button>
                        </div>
                    </div>
                </div>,
                document.body)}
        </FeedbackContext.Provider>
    );
}
