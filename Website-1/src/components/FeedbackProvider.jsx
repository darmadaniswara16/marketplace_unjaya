import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
    IconCheckCircle,
    IconAlertCircle,
    IconInfo,
    IconSparkles,
    IconDocumentText,
    IconTrash,
    IconX,
    IconArrowRight,
    IconShieldCheck
} from './Icons';

const FeedbackContext = createContext(null);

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
                accentBg: isDarkMode ? 'rgba(16, 185, 129, 0.16)' : '#ecfdf5',
                accentBorder: isDarkMode ? 'rgba(52, 211, 153, 0.36)' : '#a7f3d0',
                iconColor: isDarkMode ? '#6ee7b7' : '#059669',
                gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                shadow: 'rgba(16, 185, 129, 0.28)',
                Icon: IconSparkles
            };
        }
        if (type === 'warning') {
            return {
                accentBg: isDarkMode ? 'rgba(245, 158, 11, 0.16)' : '#fffbeb',
                accentBorder: isDarkMode ? 'rgba(251, 191, 36, 0.36)' : '#fde68a',
                iconColor: isDarkMode ? '#fcd34d' : '#d97706',
                gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                shadow: 'rgba(245, 158, 11, 0.28)',
                Icon: IconAlertCircle
            };
        }
        return {
            accentBg: isDarkMode ? 'rgba(16, 185, 129, 0.15)' : '#f0fdf4',
            accentBorder: isDarkMode ? 'rgba(110, 231, 183, 0.30)' : '#bbf7d0',
            iconColor: isDarkMode ? '#6ee7b7' : '#047857',
            gradient: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
            shadow: 'rgba(16, 185, 129, 0.26)',
            Icon: IconInfo
        };
    };

    const cardSurface = isDarkMode ? '#0f241b' : '#ffffff';
    const cardBorder = isDarkMode ? 'rgba(167, 243, 208, 0.18)' : '#e2e8f0';
    const textMain = isDarkMode ? '#f8fafc' : '#0f172a';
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
                                    backgroundColor: isDarkMode ? 'rgba(13, 31, 23, 0.96)' : 'rgba(255, 255, 255, 0.98)',
                                    backdropFilter: 'blur(16px)',
                                    border: `1px solid ${meta.accentBorder}`,
                                    borderRadius: '18px',
                                    padding: '14px 16px',
                                    boxShadow: isDarkMode
                                        ? '0 18px 40px rgba(0, 0, 0, 0.48)'
                                        : '0 18px 38px rgba(15, 23, 42, 0.14)',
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
                                    <IconComp size={19} />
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
                                        backgroundColor: isDarkMode ? 'rgba(255,255,255,0.06)' : '#f1f5f9',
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
            {dialog && typeof document !== 'undefined' && createPortal((() => {
                const meta = getVariantMeta(dialog.type, dialog.danger);
                const isDeleteDialog = Boolean(dialog.danger) || dialog.icon === 'trash';
                const IconComp = dialog.icon === 'detail'
                    ? IconDocumentText
                    : isDeleteDialog
                        ? IconTrash
                        : meta.Icon;
                const BadgeIconComp = dialog.icon === 'detail'
                    ? IconDocumentText
                    : isDeleteDialog
                        ? IconTrash
                        : IconShieldCheck;
                return (
                    <div
                        onClick={dialog.onCancel}
                        className="km-modal-overlay"
                        style={{
                            position: 'fixed',
                            inset: 0,
                            backgroundColor: 'rgba(5, 14, 10, 0.68)',
                            backdropFilter: 'blur(8px)',
                            zIndex: 99999,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '18px'
                        }}
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="km-pop-animate km-confirm-dialog"
                            style={{
                                width: '100%',
                                maxWidth: '416px',
                                backgroundColor: cardSurface,
                                border: `1px solid ${cardBorder}`,
                                borderRadius: '26px',
                                overflow: 'hidden',
                                boxShadow: '0 28px 64px rgba(0, 0, 0, 0.42)',
                                position: 'relative'
                            }}
                        >
                            <div
                                className="km-confirm-header"
                                style={{
                                    height: '86px',
                                    background: isDarkMode
                                        ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(250, 204, 21, 0.10) 100%)'
                                        : 'linear-gradient(135deg, #ecfdf5 0%, #fefce8 100%)',
                                    position: 'relative',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={dialog.onCancel}
                                    aria-label="Tutup dialog"
                                    style={{
                                        position: 'absolute',
                                        top: '14px',
                                        right: '14px',
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        border: `1px solid ${cardBorder}`,
                                        backgroundColor: isDarkMode ? 'rgba(15, 36, 27, 0.8)' : 'rgba(255, 255, 255, 0.9)',
                                        color: textSoft,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <IconX size={15} />
                                </button>

                                {dialog.badge && (
                                    <div
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            padding: '5px 12px',
                                            borderRadius: '9999px',
                                            backgroundColor: isDarkMode ? 'rgba(15, 36, 27, 0.78)' : 'rgba(255, 255, 255, 0.9)',
                                            border: `1px solid ${meta.accentBorder}`,
                                            color: meta.iconColor,
                                            fontSize: '11.5px',
                                            fontWeight: '700'
                                        }}
                                    >
                                        <BadgeIconComp size={13} />
                                        <span>{dialog.badge}</span>
                                    </div>
                                )}
                            </div>

                            <div
                                className="km-confirm-icon"
                                style={{
                                    width: '60px',
                                    height: '60px',
                                    borderRadius: '20px',
                                    background: meta.gradient,
                                    color: '#ffffff',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '-30px auto 14px',
                                    boxShadow: `0 12px 24px ${meta.shadow}`,
                                    border: `4px solid ${cardSurface}`,
                                    position: 'relative',
                                    zIndex: 2
                                }}
                            >
                                <IconComp size={26} />
                            </div>

                            <div className="km-confirm-content" style={{ padding: '0 24px 24px', textAlign: 'center' }}>
                                <h3
                                    className="font-display"
                                    style={{
                                        margin: '0 0 8px 0',
                                        fontSize: '18.5px',
                                        fontWeight: '800',
                                        color: textMain,
                                        letterSpacing: '-0.015em',
                                        lineHeight: '1.3'
                                    }}
                                >
                                    {dialog.title}
                                </h3>

                                <p
                                    style={{
                                        margin: '0 0 22px 0',
                                        fontSize: '13.5px',
                                        color: textSoft,
                                        lineHeight: '1.6'
                                    }}
                                >
                                    {dialog.message}
                                </p>

                                <div className="km-confirm-actions" style={{ display: 'flex', gap: '10px' }}>
                                    {dialog.cancelText && (
                                        <button
                                            type="button"
                                            onClick={dialog.onCancel}
                                            className="km-btn"
                                            style={{
                                                flex: 1,
                                                padding: '12px 16px',
                                                fontSize: '13.5px',
                                                backgroundColor: isDarkMode ? 'rgba(255,255,255,0.06)' : '#f1f5f9',
                                                color: textSoft,
                                                border: `1px solid ${cardBorder}`
                                            }}
                                        >
                                            {dialog.cancelText}
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={dialog.onConfirm}
                                        className="km-btn"
                                        style={{
                                            flex: dialog.cancelText ? 1.2 : 1,
                                            padding: '12px 18px',
                                            fontSize: '13.5px',
                                            background: meta.gradient,
                                            color: '#ffffff',
                                            border: 'none',
                                            boxShadow: `0 8px 20px ${meta.shadow}`
                                        }}
                                    >
                                        <span>{dialog.confirmText}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })(), document.body)}
        </FeedbackContext.Provider>
    );
}
