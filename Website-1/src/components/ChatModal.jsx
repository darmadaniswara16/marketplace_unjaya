import { useState, useEffect, useRef } from 'react';
import {
    IconX,
    IconMessageCircle,
    IconArrowRight,
    IconArrowLeft,
    IconSearch,
    IconWhatsApp,
    IconCheck,
    IconTag
} from './Icons';

function getInitials(name = 'M') {
    const parts = String(name).trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
}

const AVATAR_GRADIENTS = [
    'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
    'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    'linear-gradient(135deg, #ec4899 0%, #db2777 100%)'
];

const QUICK_REPLIES = [
    'Halo kak, barangnya masih ready?',
    'Bisa COD di kampus UNJAYA?',
    'Boleh nego tipis kak?',
    'Kondisi minusnya apa saja ya?'
];

function formatPriceId(price) {
    if (typeof price === 'string' && price.includes('.')) return price;
    return Number(price || 0).toLocaleString('id-ID');
}

export default function ChatModal({
    isOpen,
    onClose,
    currentUser,
    products = [],
    initialSeller = null,
    theme,
    productQna = {}
}) {
    const [threads, setThreads] = useState(() => {
        try {
            const saved = localStorage.getItem('km_chat_threads');
            const parsed = saved ? JSON.parse(saved) : {};
            return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
        } catch {
            return {};
        }
    });

    const [activeContactId, setActiveContactId] = useState(null);
    const [contactSearch, setContactSearch] = useState('');
    const [mobileView, setMobileView] = useState('list');
    const [draft, setDraft] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [profileContact, setProfileContact] = useState(null);

    const messagesEndRef = useRef(null);

    const safeProducts = Array.isArray(products) ? products : [];
    const safeProductQna = productQna && typeof productQna === 'object' ? productQna : {};

    const sellerDirectory = (() => {
        const map = new Map();
        safeProducts.forEach((p, idx) => {
            const name = p.seller || 'Mahasiswa UNJAYA';
            if (!map.has(name)) {
                map.set(name, {
                    id: name,
                    name,
                    role: p.role || 'Penjual Mahasiswa',
                    npm: p.npm || `23110${100 + idx}`,
                    prodi: p.prodi || 'Sistem Informasi (S-1)',
                    fakultas: (p.fakultas || 'Fakultas Teknik dan Teknologi Informasi').replace(/\s*\([^)]*\)/, ''),
                    angkatan: p.angkatan || '2023',
                    email: p.email || `${name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@student.unjaya.ac.id`,
                    productTitle: p.title || 'Barang Preloved',
                    productPrice: p.price || 0,
                    productImage: p.image || (Array.isArray(p.images) ? p.images[0] : ''),
                    productCondition: p.condition || 'Sangat Baik',
                    productLocation: p.location || 'Kampus 1 UNJAYA',
                    whatsapp: p.whatsapp || '6281234567890',
                    gradient: AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length],
                    online: idx % 3 !== 2
                });
            }
        });
        if (initialSeller?.name) {
            const key = initialSeller.name;
            const existing = map.get(key);
            map.set(key, {
                id: key,
                name: key,
                npm: initialSeller.npm || existing?.npm || '23110101',
                prodi: initialSeller.prodi || existing?.prodi || 'Mahasiswa UNJAYA',
                fakultas: (initialSeller.fakultas || existing?.fakultas || 'Fakultas Teknik dan Teknologi Informasi').replace(/\s*\([^)]*\)/, ''),
                angkatan: initialSeller.angkatan || existing?.angkatan || '2023',
                productTitle: initialSeller.productTitle || existing?.productTitle || 'Barang Preloved',
                productPrice: initialSeller.productPrice || existing?.productPrice || 0,
                productImage: initialSeller.productImage || existing?.productImage || '',
                productCondition: initialSeller.productCondition || existing?.productCondition || 'Sangat Baik',
                productLocation: initialSeller.productLocation || existing?.productLocation || 'Kampus 1 UNJAYA',
                whatsapp: initialSeller.whatsapp || existing?.whatsapp || '6281234567890',
                gradient: existing?.gradient || AVATAR_GRADIENTS[0],
                online: true
            });
        }
        return map;
    })();

    const allQnaEntries = Object.values(safeProductQna).flat().filter(Boolean);
    const qnaBySeller = new Map();
    allQnaEntries.forEach((entry) => {
        const sName = entry.sellerName || 'Mahasiswa UNJAYA';
        if (!qnaBySeller.has(sName)) qnaBySeller.set(sName, []);
        qnaBySeller.get(sName).push(entry);
    });

    const parseContactTimeMinutes = (timeStr) => {
        if (!timeStr || typeof timeStr !== 'string') return null;
        const match = timeStr.trim().match(/^(\d{1,2})[:.](\d{2})$/);
        if (!match) return null;
        const h = Number(match[1]);
        const m = Number(match[2]);
        if (Number.isNaN(h) || Number.isNaN(m) || h > 23 || m > 59) return null;
        return h * 60 + m;
    };

    const getContactLatestActivity = (contactId) => {
        const threadArr = Array.isArray(threads[contactId]) ? threads[contactId].filter(Boolean) : [];
        const qnaArr = qnaBySeller.get(contactId) || [];

        let maxTs = -1;
        let maxMins = -1;
        let hasNewLabel = false;

        threadArr.forEach((msg) => {
            if (typeof msg?.timestamp === 'number' && Number.isFinite(msg.timestamp) && msg.timestamp > maxTs) {
                maxTs = msg.timestamp;
            }
            const idMatch = String(msg?.id || '').match(/^(?:qna-)?(\d{10,})/);
            if (idMatch) {
                const idTs = Number(idMatch[1]);
                if (Number.isFinite(idTs) && idTs > maxTs) maxTs = idTs;
            }
            const mins = parseContactTimeMinutes(msg?.time);
            if (mins !== null && mins > maxMins) {
                maxMins = mins;
            }
            if (String(msg?.time || '').trim().toLowerCase() === 'baru saja') {
                hasNewLabel = true;
            }
        });

        qnaArr.forEach((q) => {
            if (typeof q?.id === 'number' && Number.isFinite(q.id) && q.id > maxTs) {
                maxTs = q.id;
            }
            const mins = parseContactTimeMinutes(q?.timeLabel);
            if (mins !== null && mins > maxMins) {
                maxMins = mins;
            }
            if (String(q?.date || q?.timeLabel || '').trim().toLowerCase() === 'baru saja') {
                hasNewLabel = true;
            }
        });

        return { maxTs, maxMins, hasNewLabel };
    };

    const activeContacts = (() => {
        const list = [];
        const seen = new Set();


        const addByName = (name, idx = 0) => {
            if (!name || seen.has(name)) return;
            if (currentUser?.name && name.toLowerCase() === currentUser.name.toLowerCase() && !(threads[name]?.length > 0)) {
                return;
            }
            seen.add(name);
            const info = sellerDirectory.get(name) || {
                id: name,
                name,
                npm: '23110101',
                prodi: 'Mahasiswa UNJAYA',
                fakultas: 'FTTI UNJAYA',
                angkatan: '2023',
                productTitle: 'Barang Preloved',
                productPrice: 0,
                productImage: '',
                productCondition: 'Sangat Baik',
                productLocation: 'Kampus 1 UNJAYA',
                whatsapp: '6281234567890',
                gradient: AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length],
                online: true
            };
            list.push(info);
        };

        if (initialSeller?.name) {
            addByName(initialSeller.name, 0);
        }

        Object.keys(threads).forEach((contactKey, idx) => {
            if (Array.isArray(threads[contactKey]) && threads[contactKey].length > 0) {
                addByName(contactKey, idx + 1);
            }
        });

        qnaBySeller.forEach((entries, sName) => {
            if (Array.isArray(entries) && entries.length > 0) {
                addByName(sName, list.length + 1);
            }
        });

        return list
            .map((contact, idx) => ({
                contact,
                idx,
                activity: getContactLatestActivity(contact.id)
            }))
            .sort((a, b) => {
                // Newest first: compare HH:MM minutes descending, then timestamp descending, then original order
                // Waktu absolut lebih dulu; jam saja (data lama) dianggap hari ini.
                const sortKey = ({ maxTs, maxMins }) => {
                    if (maxTs > 0) return maxTs;
                    if (maxMins < 0) return 0;
                    const d = new Date();
                    d.setHours(Math.floor(maxMins / 60), maxMins % 60, 0, 0);
                    return d.getTime();
                };
                const keyA = sortKey(a.activity);
                const keyB = sortKey(b.activity);
                if (keyA !== keyB) return keyB - keyA;
                if (a.activity.hasNewLabel !== b.activity.hasNewLabel) {
                    return a.activity.hasNewLabel ? -1 : 1;
                }
                return a.idx - b.idx;
            })
            .map((item) => item.contact);
    })();

    useEffect(() => {
        if (!isOpen) return;
        if (initialSeller?.name) {
            setActiveContactId(initialSeller.name);
            setMobileView('room');
        } else if (activeContacts.length > 0) {
            if (!activeContactId || !activeContacts.some((c) => c.id === activeContactId)) {
                setActiveContactId(activeContacts[0].id);
            }
        } else {
            setActiveContactId(null);
            setMobileView('list');
        }
    }, [initialSeller, isOpen, activeContacts.length]);

    useEffect(() => {
        const syncFromStorage = () => {
            try {
                const saved = localStorage.getItem('km_chat_threads');
                const parsed = saved ? JSON.parse(saved) : {};
                if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                    setThreads((prev) => {
                        const mergedObj = { ...prev };
                        Object.keys(parsed).forEach((key) => {
                            const incomingArr = Array.isArray(parsed[key]) ? parsed[key].filter(Boolean) : [];
                            const prevArr = Array.isArray(prev[key]) ? prev[key].filter(Boolean) : [];
                            if (incomingArr.length >= prevArr.length) {
                                mergedObj[key] = incomingArr;
                            } else {
                                const prevTexts = new Set(prevArr.map((m) => String(m?.text || '').trim()));
                                const extra = incomingArr.filter((m) => !prevTexts.has(String(m?.text || '').trim()));
                                mergedObj[key] = [...prevArr, ...extra];
                            }
                        });
                        return JSON.stringify(prev) === JSON.stringify(mergedObj) ? prev : mergedObj;
                    });
                }
            } catch {}
        };
        if (isOpen) {
            syncFromStorage();
        }
        window.addEventListener('km_chat_threads_updated', syncFromStorage);
        return () => window.removeEventListener('km_chat_threads_updated', syncFromStorage);
    }, [isOpen]);

    useEffect(() => {
        try {
            localStorage.setItem('km_chat_threads', JSON.stringify(threads));
        } catch {}
    }, [threads]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [activeContactId, threads, isOpen, isTyping]);

    if (!isOpen || !currentUser) return null;

    const safeTheme = {
        surfaceBg: theme?.surfaceBg || '#ffffff',
        cardBg: theme?.cardBg || '#f8fafc',
        textMain: theme?.textMain || '#0f172a',
        textMuted: theme?.textMuted || '#64748b',
        border: theme?.border || '#e2e8f0',
        accentGreen: theme?.accentGreen || '#059669'
    };

    const filteredContacts = activeContacts.filter((c) =>
        c.name.toLowerCase().includes(contactSearch.toLowerCase()) ||
        c.prodi.toLowerCase().includes(contactSearch.toLowerCase()) ||
        c.productTitle.toLowerCase().includes(contactSearch.toLowerCase())
    );

    const activeContact = activeContacts.find((c) => c.id === activeContactId) || activeContacts[0] || null;

    const parseTimeMinutes = (timeStr) => {
        if (!timeStr || typeof timeStr !== 'string') return null;
        const match = timeStr.trim().match(/^(\d{1,2})[:.](\d{2})$/);
        if (!match) return null;
        const h = Number(match[1]);
        const m = Number(match[2]);
        if (Number.isNaN(h) || Number.isNaN(m) || h > 23 || m > 59) return null;
        return h * 60 + m;
    };

    const extractNumericTimestamp = (msg) => {
        if (typeof msg?.timestamp === 'number' && Number.isFinite(msg.timestamp)) {
            return msg.timestamp;
        }
        const rawId = String(msg?.id || '');
        const idMatch = rawId.match(/^(?:qna-)?(\d{10,})/);
        if (idMatch) {
            const num = Number(idMatch[1]);
            if (Number.isFinite(num)) return num;
        }
        return null;
    };

    const getMsgSortKey = (msg, fallbackIndex) => {
        if (msg?.id === 'welcome-1') return { ts: 0, order: fallbackIndex };
        // Timestamp absolut menjadi sumber utama; label HH:mm hanya fallback untuk data lama.
        let ts = extractNumericTimestamp(msg);
        if (ts === null && msg?.timestamp) {
            const parsed = Date.parse(msg.timestamp);
            if (Number.isFinite(parsed)) ts = parsed;
        }
        if (ts === null && msg?.date) {
            const parsed = Date.parse(`${msg.date} ${msg.time || ''}`);
            if (Number.isFinite(parsed)) ts = parsed;
        }
        if (ts === null) {
            const mins = parseTimeMinutes(msg?.time);
            if (mins !== null) {
                const now = new Date();
                const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Math.floor(mins / 60), mins % 60);
                // Pesan dengan jam yang jauh di masa depan kemungkinan berasal dari hari sebelumnya.
                if (d.getTime() > now.getTime() + 60_000) d.setDate(d.getDate() - 1);
                ts = d.getTime();
            }
        }
        return { ts: ts ?? Number.MAX_SAFE_INTEGER, order: fallbackIndex };
    };

    // Penanda tanggal seperti WhatsApp: muncul di awal setiap hari yang berbeda.
    const withDaySeparators = (list) => {
        const dayKey = (ts) => new Date(ts).toDateString();
        const label = (ts) => {
            const today = new Date();
            const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
            if (dayKey(ts) === today.toDateString()) return 'Hari ini';
            if (dayKey(ts) === yesterday.toDateString()) return 'Kemarin';
            return new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
        };
        const out = [];
        let lastDay = null;
        list.forEach((msg, idx) => {
            const ts = extractNumericTimestamp(msg);
            if (ts && msg.id !== 'welcome-1' && dayKey(ts) !== lastDay) {
                lastDay = dayKey(ts);
                out.push({ id: `day-${ts}`, separator: label(ts) });
            }
            out.push(msg);
        });
        return out.filter((item, i) => !(item.separator && out[i + 1]?.separator));
    };

    const sortMessagesChronologically = (list) => list
        .map((msg, idx) => ({ msg, key: getMsgSortKey(msg, idx) }))
        .sort((a, b) => a.key.ts - b.key.ts || a.key.order - b.key.order)
        .map((item) => item.msg);

    const currentMessages = activeContact
        ? (() => {
            const rawThread = Array.isArray(threads[activeContact.id]) ? threads[activeContact.id].filter(Boolean) : null;
            const welcomeMsg = {
                id: 'welcome-1',
                sender: 'them',
                text: `Halo ${currentUser.name?.split(' ')[0] || 'kak'}! 👋 Barang "${activeContact.productTitle}" masih tersedia ya. Silakan tanya detail atau atur waktu COD di kampus.`,
                time: 'Baru saja'
            };
            const findProductMetaByTitleOrId = (pId, pTitle) => {
                const matchedProd = safeProducts.find((p) => {
                    const keyMatch = pId && String(p?.id || p?._id || '') === String(pId);
                    const titleMatch = pTitle && String(p?.title || '').trim().toLowerCase() === String(pTitle).trim().toLowerCase();
                    return keyMatch || titleMatch;
                });
                if (matchedProd) {
                    return {
                        productId: String(matchedProd.id || matchedProd._id || matchedProd.title),
                        title: matchedProd.title || pTitle || 'Barang Preloved',
                        price: matchedProd.price || 0,
                        image: matchedProd.image || (Array.isArray(matchedProd.images) ? matchedProd.images[0] : ''),
                        condition: matchedProd.condition || 'Sangat Baik',
                        location: matchedProd.location || activeContact.productLocation || 'Kampus 1 UNJAYA',
                        sellerName: matchedProd.seller || activeContact.name
                    };
                }
                return {
                    productId: pId || activeContact.id,
                    title: pTitle || activeContact.productTitle || 'Barang Preloved',
                    price: activeContact.productPrice || 0,
                    image: activeContact.productImage || '',
                    condition: activeContact.productCondition || 'Sangat Baik',
                    location: activeContact.productLocation || 'Kampus 1 UNJAYA',
                    sellerName: activeContact.name
                };
            };

            const sellerQna = qnaBySeller.get(activeContact.id) || [];
            const qnaMsgs = [...sellerQna]
                .reverse()
                .map((q) => ({
                    id: `qna-${q.id}`,
                    timestamp: typeof q.id === 'number' ? q.id : Date.now(),
                    sender: 'me',
                    text: `[Tanya Penjual · ${q.productTitle}]: ${q.text}`,
                    time: q.timeLabel || q.date || 'Baru saja',
                    read: true,
                    productCard: findProductMetaByTitleOrId(q.productId, q.productTitle)
                }));

            const normalizeQnaText = (txt) =>
                String(txt || '')
                    .trim()
                    .replace(/^\[Pertanyaan Produk\s+"([^"]+)"\]:/, '[Tanya Penjual · $1]:');

            const enrichThreadItem = (msg) => {
                if (!msg || typeof msg !== 'object') return msg;
                if (msg.productCard) return msg;
                const match = String(msg.text || '').match(/^\[(?:Tanya Penjual · |Pertanyaan Produk ")([^"\]]+)(?:"\])?:\s*/);
                if (match) {
                    return {
                        ...msg,
                        productCard: findProductMetaByTitleOrId(null, match[1])
                    };
                }
                return msg;
            };

            if (rawThread && rawThread.length > 0) {
                const enrichedRaw = rawThread.map(enrichThreadItem);
                const existingNormalized = new Set(enrichedRaw.map((m) => normalizeQnaText(m?.text)));
                const missingQna = qnaMsgs.filter((qm) => !existingNormalized.has(normalizeQnaText(qm.text)));
                return sortMessagesChronologically([...enrichedRaw, ...missingQna]);
            }

            return sortMessagesChronologically([welcomeMsg, ...qnaMsgs]);
        })()
        : [];

    const getAutoReply = (text, contact) => {
        const lower = text.toLowerCase();
        if (lower.includes('ready') || lower.includes('ada') || lower.includes('tersedia')) {
            return `Masih ready kak! Kondisi ${contact.productCondition.toLowerCase()} dan siap dicek langsung saat ketemuan.`;
        }
        if (lower.includes('cod') || lower.includes('kampus') || lower.includes('ketemu')) {
            return `Bisa banget kak, biasanya aku di ${contact.productLocation} jam istirahat kuliah. Mau jam berapa?`;
        }
        if (lower.includes('nego') || lower.includes('kurang') || lower.includes('harga')) {
            return `Boleh nego tipis kok kak, ajukan saja penawarannya biar sama-sama enak 😊`;
        }
        return `Siap kak, makasih sudah chat! Kabari saja kalau mau lanjut COD atau tanya detail lainnya ya.`;
    };

    const sendText = (rawText) => {
        if (!activeContact) return;
        const trimmed = rawText.trim();
        if (!trimmed) return;

        const targetContact = activeContact;
        const targetId = targetContact.id;
        const sentAt = Date.now();
        const nowLabel = new Date(sentAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        const outgoing = {
            id: sentAt,
            timestamp: sentAt,
            sender: 'me',
            text: trimmed,
            time: nowLabel,
            read: true
        };

        setThreads((prev) => {
            const baseList = Array.isArray(prev[targetId]) && prev[targetId].length > 0
                ? prev[targetId]
                : currentMessages;
            return {
                ...prev,
                [targetId]: [...baseList, outgoing]
            };
        });
        setDraft('');
        setIsTyping(true);

        setTimeout(() => {
            const replyAt = Date.now();
            const replyTime = new Date(replyAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
            const incoming = {
                id: replyAt,
                timestamp: replyAt,
                sender: 'them',
                text: getAutoReply(trimmed, targetContact),
                time: replyTime
            };
            setThreads((prev) => ({
                ...prev,
                [targetId]: [...(prev[targetId] || []), incoming]
            }));
            setIsTyping(false);
        }, 750);
    };

    const handleSend = (e) => {
        e.preventDefault();
        sendText(draft);
    };

    const handleSendProductCard = () => {
        if (!activeContact) return;
        sendText(`Halo kak, saya tertarik dengan "${activeContact.productTitle}" (Rp${formatPriceId(activeContact.productPrice)}). Apakah masih tersedia?`);
    };

    const waLink = activeContact
        ? `https://wa.me/${String(activeContact.whatsapp || '6281234567890').replace(/\D/g, '')}?text=${encodeURIComponent(
            `Halo ${activeContact.name}, saya tertarik dengan "${activeContact.productTitle}" di KampusMarket UNJAYA.`
        )}`
        : '#';

    return (
        <div
            className="km-modal-overlay"
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(6, 15, 11, 0.72)',
                backdropFilter: 'blur(8px)',
                zIndex: 1350,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px'
            }}
        >
            <div
                className="km-modal-card km-mp-chat-modal"
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '100%',
                    maxWidth: '980px',
                    height: 'min(640px, 90vh)',
                    minHeight: '420px',
                    backgroundColor: safeTheme.surfaceBg,
                    color: safeTheme.textMain,
                    border: `1px solid ${safeTheme.border}`,
                    borderRadius: '24px',
                    display: 'flex',
                    overflow: 'hidden',
                    boxShadow: '0 28px 72px rgba(0, 0, 0, 0.35)'
                }}
            >
                <aside
                    className={`km-mp-chat-sidebar ${mobileView === 'room' && activeContact ? 'is-hidden-mobile' : ''}`}
                    style={{
                        width: '320px',
                        flexShrink: 0,
                        borderRight: `1px solid ${safeTheme.border}`,
                        backgroundColor: '#fbfaf6',
                        display: 'flex',
                        flexDirection: 'column',
                        minHeight: 0
                    }}
                >
                    <div style={{ padding: '16px 16px 12px', borderBottom: `1px solid ${safeTheme.border}` }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                                <div
                                    style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '10px',
                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                        color: '#ffffff',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    <IconMessageCircle size={17} />
                                </div>
                                <span className="font-display" style={{ fontSize: '16px', fontWeight: '800', letterSpacing: '-0.01em' }}>
                                    Chat
                                </span>
                                {activeContacts.length > 0 && (
                                    <span
                                        style={{
                                            fontSize: '11px',
                                            fontWeight: '700',
                                            backgroundColor: '#ecfdf5',
                                            color: safeTheme.accentGreen,
                                            padding: '2px 8px',
                                            borderRadius: '9999px'
                                        }}
                                    >
                                        {activeContacts.length}
                                    </span>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Tutup chat"
                                className="km-mp-chat-mobile-close"
                                style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    border: `1px solid ${safeTheme.border}`,
                                    backgroundColor: safeTheme.cardBg,
                                    color: safeTheme.textMain,
                                    display: 'none',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer'
                                }}
                            >
                                <IconX size={15} />
                            </button>
                        </div>

                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                backgroundColor: safeTheme.cardBg,
                                border: `1px solid ${safeTheme.border}`,
                                borderRadius: '9999px',
                                padding: '7px 12px'
                            }}
                        >
                            <IconSearch size={14} style={{ color: safeTheme.textMuted, flexShrink: 0 }} />
                            <input
                                type="text"
                                value={contactSearch}
                                onChange={(e) => setContactSearch(e.target.value)}
                                placeholder="Cari obrolan..."
                                style={{
                                    border: 'none',
                                    outline: 'none',
                                    background: 'transparent',
                                    color: safeTheme.textMain,
                                    fontSize: '12.5px',
                                    width: '100%'
                                }}
                            />
                            {contactSearch && (
                                <button
                                    type="button"
                                    onClick={() => setContactSearch('')}
                                    style={{ background: 'none', border: 'none', color: safeTheme.textMuted, cursor: 'pointer', display: 'flex', padding: 0 }}
                                >
                                    <IconX size={13} />
                                </button>
                            )}
                        </div>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'thin', padding: '8px' }}>
                        {filteredContacts.length === 0 ? (
                            <div style={{ padding: '32px 16px', textAlign: 'center', fontSize: '12.5px', color: safeTheme.textMuted, lineHeight: '1.6' }}>
                                <div style={{
                                    width: '44px',
                                    height: '44px',
                                    borderRadius: '14px',
                                    backgroundColor: '#ecfdf5',
                                    color: '#059669',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 10px'
                                }}>
                                    <IconMessageCircle size={20} />
                                </div>
                                <div style={{ fontWeight: '700', color: safeTheme.textMain, marginBottom: '4px' }}>
                                    {activeContacts.length === 0 ? 'Belum ada percakapan' : 'Obrolan tidak ditemukan'}
                                </div>
                                <div>
                                    {activeContacts.length === 0
                                        ? 'Klik tombol Chat pada halaman produk penjual untuk mulai berdiskusi atau janjian COD.'
                                        : 'Coba kata kunci nama penjual atau produk lain.'}
                                </div>
                            </div>
                        ) : (
                            filteredContacts.map((c) => {
                                const isActive = activeContact && c.id === activeContact.id;
                                const threadList = threads[c.id];
                                const lastMsg = threadList && threadList.length > 0 ? threadList[threadList.length - 1] : null;
                                const previewText = lastMsg
                                    ? `${lastMsg.sender === 'me' ? 'Anda: ' : ''}${lastMsg.text}`
                                    : `Menanyakan: ${c.productTitle}`;
                                const timeLabel = lastMsg ? lastMsg.time : 'Baru';

                                return (
                                    <button
                                        key={c.id}
                                        type="button"
                                        onClick={() => {
                                            setActiveContactId(c.id);
                                            setMobileView('room');
                                        }}
                                        style={{
                                            width: '100%',
                                            textAlign: 'left',
                                            padding: '10px 11px',
                                            marginBottom: '4px',
                                            borderRadius: '14px',
                                            border: `1px solid ${isActive ? 'rgba(16, 185, 129, 0.45)' : 'transparent'}`,
                                            backgroundColor: isActive ? '#ecfdf5' : 'transparent',
                                            color: safeTheme.textMain,
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '11px',
                                            transition: 'background-color 0.15s ease'
                                        }}
                                    >
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            title={`Lihat profil ${c.name}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setProfileContact(c);
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    setProfileContact(c);
                                                }
                                            }}
                                            style={{ position: 'relative', flexShrink: 0, cursor: 'pointer' }}
                                        >
                                            <div
                                                style={{
                                                    width: '42px',
                                                    height: '42px',
                                                    borderRadius: '50%',
                                                    background: c.gradient,
                                                    color: '#ffffff',
                                                    fontWeight: '800',
                                                    fontSize: '13px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}
                                            >
                                                {getInitials(c.name)}
                                            </div>
                                            {c.online && (
                                                <span
                                                    style={{
                                                        position: 'absolute',
                                                        bottom: '1px',
                                                        right: '1px',
                                                        width: '10px',
                                                        height: '10px',
                                                        borderRadius: '50%',
                                                        backgroundColor: '#10b981',
                                                        border: `2px solid ${safeTheme.surfaceBg}`
                                                    }}
                                                />
                                            )}
                                        </div>

                                        <div style={{ minWidth: 0, flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                                                <span style={{ fontSize: '13.5px', fontWeight: '700', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {c.name}
                                                </span>
                                                <span style={{ fontSize: '10.5px', color: isActive ? safeTheme.accentGreen : safeTheme.textMuted, fontWeight: '600', flexShrink: 0 }}>
                                                    {timeLabel}
                                                </span>
                                            </div>
                                            <div style={{ fontSize: '11px', color: safeTheme.accentGreen, fontWeight: '600', marginTop: '1px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                {c.prodi}
                                            </div>
                                            <div style={{ fontSize: '12px', color: safeTheme.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '2px' }}>
                                                {previewText}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </aside>

                <section
                    className={`km-mp-chat-room ${mobileView === 'list' || !activeContact ? 'is-hidden-mobile' : ''}`}
                    style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        minWidth: 0,
                        minHeight: 0,
                        backgroundColor: safeTheme.surfaceBg
                    }}
                >
                    {!activeContact ? (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px', textAlign: 'center', position: 'relative' }}>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Tutup chat"
                                style={{
                                    position: 'absolute',
                                    top: '16px',
                                    right: '16px',
                                    width: '34px',
                                    height: '34px',
                                    borderRadius: '50%',
                                    border: `1px solid ${safeTheme.border}`,
                                    backgroundColor: safeTheme.cardBg,
                                    color: safeTheme.textMain,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer'
                                }}
                            >
                                <IconX size={16} />
                            </button>

                            <div
                                style={{
                                    width: '64px',
                                    height: '64px',
                                    borderRadius: '20px',
                                    backgroundColor: '#ecfdf5',
                                    border: '1px solid #a7f3d0',
                                    color: '#059669',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '16px'
                                }}
                            >
                                <IconMessageCircle size={28} />
                            </div>
                            <h3 className="font-display" style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '800', color: safeTheme.textMain }}>
                                Ruang Chat KampusMarket
                            </h3>
                            <p style={{ margin: '0 0 20px 0', fontSize: '13.5px', color: safeTheme.textMuted, maxWidth: '340px', lineHeight: '1.6' }}>
                                Kontak penjual akan muncul di sini setelah kamu memulai percakapan dari halaman detail produk.
                            </p>
                            <button
                                type="button"
                                onClick={onClose}
                                className="km-btn km-btn-primary"
                                style={{ padding: '10px 20px', fontSize: '13px' }}
                            >
                                <span>Jelajahi Katalog Produk</span>
                                <IconArrowRight size={15} />
                            </button>
                        </div>
                    ) : (
                        <>
                            <div
                                style={{
                                    padding: '12px 18px',
                                    borderBottom: `1px solid ${safeTheme.border}`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '10px',
                                    backgroundColor: safeTheme.surfaceBg
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                                    <button
                                        type="button"
                                        onClick={() => setMobileView('list')}
                                        aria-label="Kembali ke daftar chat"
                                        className="km-mp-chat-back-btn"
                                        style={{
                                            width: '32px',
                                            height: '32px',
                                            borderRadius: '50%',
                                            border: `1px solid ${safeTheme.border}`,
                                            backgroundColor: safeTheme.cardBg,
                                            color: safeTheme.textMain,
                                            display: 'none',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            flexShrink: 0
                                        }}
                                    >
                                        <IconArrowLeft size={16} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setProfileContact(activeContact)}
                                        title={`Klik untuk melihat profil ${activeContact.name}`}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            minWidth: 0,
                                            background: 'none',
                                            border: 'none',
                                            padding: '2px 4px',
                                            borderRadius: '12px',
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                            color: 'inherit'
                                        }}
                                    >
                                        <div style={{ position: 'relative', flexShrink: 0 }}>
                                            <div
                                                style={{
                                                    width: '38px',
                                                    height: '38px',
                                                    borderRadius: '50%',
                                                    background: activeContact.gradient,
                                                    color: '#ffffff',
                                                    fontWeight: '800',
                                                    fontSize: '13px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}
                                            >
                                                {getInitials(activeContact.name)}
                                            </div>
                                            <span
                                                style={{
                                                    position: 'absolute',
                                                    bottom: '0px',
                                                    right: '0px',
                                                    width: '10px',
                                                    height: '10px',
                                                    borderRadius: '50%',
                                                    backgroundColor: '#10b981',
                                                    border: `2px solid ${safeTheme.surfaceBg}`
                                                }}
                                            />
                                        </div>

                                        <div style={{ minWidth: 0 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                                                <span style={{ fontSize: '14.5px', fontWeight: '800', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {activeContact.name}
                                                </span>
                                                <span
                                                    style={{
                                                        fontSize: '10.5px',
                                                        fontWeight: '700',
                                                        color: safeTheme.accentGreen,
                                                        backgroundColor: '#ecfdf5',
                                                        padding: '2px 8px',
                                                        borderRadius: '9999px',
                                                        flexShrink: 0
                                                    }}
                                                >
                                                    {activeContact.prodi}
                                                </span>
                                            </div>
                                            <div style={{ fontSize: '11.5px', color: safeTheme.accentGreen, fontWeight: '600', marginTop: '1px' }}>
                                                {isTyping ? 'Sedang mengetik...' : '● Online'}
                                            </div>
                                        </div>
                                    </button>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                                    <a
                                        href={waLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title="Lanjut via WhatsApp"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            height: '34px',
                                            padding: '0 12px',
                                            borderRadius: '9999px',
                                            backgroundColor: 'rgba(16, 185, 129, 0.14)',
                                            border: '1px solid rgba(16, 185, 129, 0.35)',
                                            color: safeTheme.accentGreen,
                                            fontSize: '12px',
                                            fontWeight: '700',
                                            textDecoration: 'none'
                                        }}
                                    >
                                        <IconWhatsApp size={15} />
                                        <span className="km-mp-wa-label">WhatsApp</span>
                                    </a>

                                    <button
                                        type="button"
                                        onClick={onClose}
                                        aria-label="Tutup chat"
                                        style={{
                                            width: '34px',
                                            height: '34px',
                                            borderRadius: '50%',
                                            border: `1px solid ${safeTheme.border}`,
                                            backgroundColor: safeTheme.cardBg,
                                            color: safeTheme.textMain,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <IconX size={16} />
                                    </button>
                                </div>
                            </div>

                            <div
                                style={{
                                    padding: '9px 18px',
                                    borderBottom: `1px solid ${safeTheme.border}`,
                                    backgroundColor: '#f8f6f0',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '12px'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                                    {activeContact.productImage ? (
                                        <img
                                            src={activeContact.productImage}
                                            alt={activeContact.productTitle}
                                            style={{
                                                width: '40px',
                                                height: '40px',
                                                borderRadius: '10px',
                                                objectFit: 'cover',
                                                border: `1px solid ${safeTheme.border}`,
                                                flexShrink: 0
                                            }}
                                        />
                                    ) : (
                                        <div
                                            style={{
                                                width: '40px',
                                                height: '40px',
                                                borderRadius: '10px',
                                                backgroundColor: safeTheme.cardBg,
                                                border: `1px solid ${safeTheme.border}`,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: safeTheme.accentGreen,
                                                flexShrink: 0
                                            }}
                                        >
                                            <IconTag size={16} />
                                        </div>
                                    )}
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontSize: '12.5px', fontWeight: '700', color: safeTheme.textMain, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {activeContact.productTitle}
                                        </div>
                                        <div style={{ fontSize: '12.5px', fontWeight: '800', color: safeTheme.accentGreen }}>
                                            Rp{formatPriceId(activeContact.productPrice)}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleSendProductCard}
                                    style={{
                                        padding: '6px 12px',
                                        borderRadius: '9999px',
                                        border: `1px solid ${safeTheme.accentGreen}`,
                                        backgroundColor: 'transparent',
                                        color: safeTheme.accentGreen,
                                        fontSize: '11.5px',
                                        fontWeight: '700',
                                        cursor: 'pointer',
                                        whiteSpace: 'nowrap',
                                        flexShrink: 0
                                    }}
                                >
                                    Tanya Produk
                                </button>
                            </div>

                            <div
                                style={{
                                    flex: 1,
                                    padding: '16px 20px',
                                    overflowY: 'auto',
                                    scrollbarWidth: 'thin',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '10px',
                                    backgroundColor: '#f4f2ec'
                                }}
                            >
                                

                                {withDaySeparators(currentMessages).map((msg) => {
                                    if (msg.separator) return <div key={msg.id} className="lp-day"><span>{msg.separator}</span></div>;
                                    const isMe = msg.sender === 'me';
                                    return (
                                        <div
                                            key={msg.id}
                                            className="km-chat-bubble"
                                            style={{
                                                alignSelf: isMe ? 'flex-end' : 'flex-start',
                                                maxWidth: '74%',
                                                background: isMe
                                                    ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                                                    : safeTheme.surfaceBg,
                                                color: isMe ? '#ffffff' : safeTheme.textMain,
                                                border: isMe ? 'none' : `1px solid ${safeTheme.border}`,
                                                borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                                                padding: '10px 14px',
                                                fontSize: '13.5px',
                                                lineHeight: 1.5,
                                                boxShadow: isMe
                                                    ? '0 4px 14px rgba(16, 185, 129, 0.24)'
                                                    : '0 2px 6px rgba(15, 23, 42, 0.05)'
                                            }}
                                        >
                                            {msg.productCard && (
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '10px',
                                                        padding: '8px 10px',
                                                        marginBottom: '8px',
                                                        borderRadius: '12px',
                                                        backgroundColor: isMe ? 'rgba(255, 255, 255, 0.96)' : safeTheme.cardBg,
                                                        border: isMe
                                                            ? '1px solid rgba(255, 255, 255, 0.45)'
                                                            : `1px solid ${safeTheme.border}`,
                                                        color: safeTheme.textMain,
                                                        minWidth: '220px',
                                                        maxWidth: '320px'
                                                    }}
                                                >
                                                    {msg.productCard.image ? (
                                                        <img
                                                            src={msg.productCard.image}
                                                            alt={msg.productCard.title}
                                                            style={{
                                                                width: '48px',
                                                                height: '48px',
                                                                borderRadius: '9px',
                                                                objectFit: 'cover',
                                                                border: `1px solid ${safeTheme.border}`,
                                                                flexShrink: 0,
                                                                backgroundColor: '#ffffff'
                                                            }}
                                                        />
                                                    ) : (
                                                        <div
                                                            style={{
                                                                width: '48px',
                                                                height: '48px',
                                                                borderRadius: '9px',
                                                                backgroundColor: '#ecfdf5',
                                                                border: `1px solid ${safeTheme.border}`,
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                color: safeTheme.accentGreen,
                                                                flexShrink: 0
                                                            }}
                                                        >
                                                            <IconTag size={18} />
                                                        </div>
                                                    )}
                                                    <div style={{ minWidth: 0, flex: 1 }}>
                                                        <div
                                                            style={{
                                                                fontSize: '10px',
                                                                fontWeight: '700',
                                                                color: safeTheme.accentGreen,
                                                                textTransform: 'uppercase',
                                                                letterSpacing: '0.02em',
                                                                marginBottom: '1px'
                                                            }}
                                                        >
                                                            Produk Ditanyakan
                                                        </div>
                                                        <div
                                                            style={{
                                                                fontSize: '12px',
                                                                fontWeight: '700',
                                                                color: safeTheme.textMain,
                                                                whiteSpace: 'nowrap',
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis'
                                                            }}
                                                        >
                                                            {msg.productCard.title}
                                                        </div>
                                                        <div
                                                            style={{
                                                                fontSize: '12px',
                                                                fontWeight: '800',
                                                                color: safeTheme.accentGreen,
                                                                marginTop: '1px'
                                                            }}
                                                        >
                                                            Rp{formatPriceId(msg.productCard.price)}
                                                        </div>
                                                        <div
                                                            style={{
                                                                fontSize: '10.5px',
                                                                color: safeTheme.textMuted,
                                                                whiteSpace: 'nowrap',
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis'
                                                            }}
                                                        >
                                                            {msg.productCard.condition} · {msg.productCard.location}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                            <div>{msg.text}</div>
                                            <div
                                                style={{
                                                    fontSize: '10px',
                                                    opacity: 0.8,
                                                    marginTop: '4px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: isMe ? 'flex-end' : 'flex-start',
                                                    gap: '4px'
                                                }}
                                            >
                                                <span>{msg.time}</span>
                                                {isMe && <IconCheck size={11} />}
                                            </div>
                                        </div>
                                    );
                                })}

                                {isTyping && (
                                    <div
                                        style={{
                                            alignSelf: 'flex-start',
                                            backgroundColor: safeTheme.surfaceBg,
                                            border: `1px solid ${safeTheme.border}`,
                                            borderRadius: '18px 18px 18px 4px',
                                            padding: '9px 14px',
                                            fontSize: '12px',
                                            color: safeTheme.textMuted
                                        }}
                                    >
                                        {activeContact.name.split(' ')[0]} sedang mengetik...
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <div
                                style={{
                                    padding: '8px 16px 4px',
                                    borderTop: `1px solid ${safeTheme.border}`,
                                    backgroundColor: safeTheme.surfaceBg,
                                    display: 'flex',
                                    gap: '7px',
                                    overflowX: 'auto',
                                    scrollbarWidth: 'none'
                                }}
                            >
                                {QUICK_REPLIES.map((qr) => (
                                    <button
                                        key={qr}
                                        type="button"
                                        onClick={() => sendText(qr)}
                                        style={{
                                            flexShrink: 0,
                                            padding: '5px 12px',
                                            borderRadius: '9999px',
                                            border: `1px solid ${safeTheme.border}`,
                                            backgroundColor: safeTheme.cardBg,
                                            color: safeTheme.textMain,
                                            fontSize: '11.5px',
                                            fontWeight: '600',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {qr}
                                    </button>
                                ))}
                            </div>

                            <form
                                onSubmit={handleSend}
                                style={{
                                    padding: '10px 16px 14px',
                                    backgroundColor: safeTheme.surfaceBg,
                                    display: 'flex',
                                    gap: '10px',
                                    alignItems: 'center'
                                }}
                            >
                                <input
                                    type="text"
                                    placeholder="Tulis pesan..."
                                    value={draft}
                                    onChange={(e) => setDraft(e.target.value)}
                                    className="km-input"
                                    style={{
                                        backgroundColor: safeTheme.cardBg,
                                        border: `1px solid ${safeTheme.border}`,
                                        color: safeTheme.textMain,
                                        borderRadius: '9999px',
                                        padding: '10px 16px',
                                        fontSize: '13.5px'
                                    }}
                                />
                                <button
                                    type="submit"
                                    className="km-btn km-btn-primary"
                                    style={{
                                        padding: '10px 18px',
                                        fontSize: '13px',
                                        flexShrink: 0,
                                        borderRadius: '9999px'
                                    }}
                                >
                                    <span>Kirim</span>
                                    <IconArrowRight size={15} />
                                </button>
                            </form>
                        </>
                    )}
                </section>
            </div>

            {profileContact && (
                <div
                    onClick={(e) => {
                        e.stopPropagation();
                        setProfileContact(null);
                    }}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(6, 15, 11, 0.65)',
                        backdropFilter: 'blur(6px)',
                        zIndex: 1450,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '16px'
                    }}
                >
                    <div
                        className="km-modal-card"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: '100%',
                            maxWidth: '370px',
                            backgroundColor: safeTheme.surfaceBg,
                            color: safeTheme.textMain,
                            border: `1px solid ${safeTheme.border}`,
                            borderRadius: '22px',
                            padding: '20px',
                            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '14px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                                <div
                                    style={{
                                        width: '54px',
                                        height: '54px',
                                        borderRadius: '50%',
                                        background: profileContact.gradient || AVATAR_GRADIENTS[0],
                                        color: '#ffffff',
                                        fontWeight: '800',
                                        fontSize: '18px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                    }}
                                >
                                    {getInitials(profileContact.name)}
                                </div>
                                <div style={{ minWidth: 0 }}>
                                    <div style={{ fontSize: '16px', fontWeight: '800', lineHeight: 1.25 }}>
                                        {profileContact.name}
                                    </div>
                                    <div style={{ fontSize: '12px', fontWeight: '700', color: safeTheme.accentGreen, marginTop: '3px' }}>
                                        {profileContact.prodi || 'Mahasiswa UNJAYA'}
                                    </div>
                                    <div style={{ fontSize: '11px', color: safeTheme.textMuted, marginTop: '2px' }}>
                                        {profileContact.online ? '● Sedang Online' : 'Offline'}
                                    </div>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setProfileContact(null)}
                                aria-label="Tutup profil"
                                style={{
                                    width: '30px',
                                    height: '30px',
                                    borderRadius: '50%',
                                    border: `1px solid ${safeTheme.border}`,
                                    backgroundColor: safeTheme.cardBg,
                                    color: safeTheme.textMuted,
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

                        <div
                            style={{
                                backgroundColor: safeTheme.cardBg,
                                border: `1px solid ${safeTheme.border}`,
                                borderRadius: '15px',
                                padding: '12px 14px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '8px',
                                fontSize: '12.5px',
                                marginBottom: '14px'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                <span style={{ color: safeTheme.textMuted }}>Status</span>
                                <span style={{ fontWeight: '700', color: safeTheme.accentGreen }}>Mahasiswa Aktif UNJAYA</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                <span style={{ color: safeTheme.textMuted }}>NPM</span>
                                <span style={{ fontWeight: '700' }}>{profileContact.npm || '-'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                <span style={{ color: safeTheme.textMuted }}>Fakultas</span>
                                <span style={{ fontWeight: '600', textAlign: 'right' }}>{profileContact.fakultas || 'FTTI UNJAYA'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                <span style={{ color: safeTheme.textMuted }}>Angkatan</span>
                                <span style={{ fontWeight: '700' }}>{profileContact.angkatan || '2023'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                <span style={{ color: safeTheme.textMuted }}>Titik COD</span>
                                <span style={{ fontWeight: '600', textAlign: 'right' }}>{profileContact.productLocation || 'Kampus 1 UNJAYA'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                <span style={{ color: safeTheme.textMuted }}>WhatsApp</span>
                                <span style={{ fontWeight: '600' }}>{profileContact.whatsapp || '-'}</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveContactId(profileContact.id);
                                    setMobileView('room');
                                    setProfileContact(null);
                                }}
                                className="km-btn km-btn-primary"
                                style={{ flex: 1, height: '38px', fontSize: '13px', justifyContent: 'center' }}
                            >
                                <IconMessageCircle size={15} />
                                <span>Kirim Pesan</span>
                            </button>
                            <a
                                href={`https://wa.me/${String(profileContact.whatsapp || '6281234567890').replace(/\D/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                    height: '38px',
                                    padding: '0 14px',
                                    borderRadius: '12px',
                                    backgroundColor: 'rgba(16, 185, 129, 0.14)',
                                    border: '1px solid rgba(16, 185, 129, 0.35)',
                                    color: safeTheme.accentGreen,
                                    fontSize: '12.5px',
                                    fontWeight: '700',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    textDecoration: 'none'
                                }}
                            >
                                <IconWhatsApp size={15} />
                                <span>WA</span>
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
