// Aturan & helper yang dipakai bersama oleh banyak komponen.

// Judul barang maksimal (harus sama dengan MAX_TITLE_LENGTH di backend/server.js)
export const MAX_TITLE_LENGTH = 60;

// WhatsApp: wajib diawali 08, total 10-13 digit (sama dengan WA_REGEX di backend)
export const WA_PATTERN = /^08\d{8,11}$/;
export const WA_HELP = 'Nomor WhatsApp harus diawali 08 dan terdiri dari 10–13 digit. Contoh: 081234567890.';
export const cleanWaInput = (value) => String(value || '').replace(/\D/g, '').slice(0, 13);
export const isValidWa = (value) => WA_PATTERN.test(String(value || '').replace(/[\s-]/g, ''));

// wa.me membutuhkan format internasional: 08xxx -> 628xxx
export function toWaLink(number, text) {
    const digits = String(number || '').replace(/\D/g, '');
    let intl = digits;
    if (digits.startsWith('08')) intl = `62${digits.slice(1)}`;
    else if (digits.startsWith('8')) intl = `62${digits}`;
    return `https://wa.me/${intl}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

// Barang dari server punya userId: pemilik ditentukan dari ID akun, bukan dari kesamaan nama.
// Barang contoh/lokal (tanpa userId) memakai pencocokan lama.
export function isOwnerOf(item, user) {
    if (!user || !item) return false;
    if (item.userId !== undefined && item.userId !== null && user.id !== undefined && user.id !== null) {
        return Number(item.userId) === Number(user.id);
    }
    return Boolean(
        (item.sellerEmail && item.sellerEmail === user.email) ||
        (item.seller && user.name && item.seller.toLowerCase() === user.name.toLowerCase())
    );
}

// Barang yang tersimpan di database server (bisa ditandai terjual/dihapus lewat API)
export const isServerProduct = (item) =>
    item?.userId !== undefined && item?.userId !== null && /^\d+$/.test(String(item?.id ?? ''));

const clock = (ms) => new Date(ms).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

// Teks status seperti WhatsApp: "online" atau "terakhir dilihat hari ini pukul 14.05"
export function presenceText(presence) {
    if (!presence) return '';
    if (presence.online) return 'online';
    const ms = presence.lastSeenAt;
    if (!ms) return 'offline';
    const seen = new Date(ms);
    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (ms >= startToday) return `terakhir dilihat hari ini pukul ${clock(ms)}`;
    if (ms >= startToday - 86400000) return `terakhir dilihat kemarin pukul ${clock(ms)}`;
    const date = seen.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    return `terakhir dilihat ${date} pukul ${clock(ms)}`;
}

export const getInitials = (name = 'M') => {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'M';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
};
