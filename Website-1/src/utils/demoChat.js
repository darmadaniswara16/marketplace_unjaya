// Chat untuk penjual contoh (barang demo bawaan yang belum punya akun di database).
// Disimpan di perangkat ini dengan balasan otomatis, seperti logika chat versi awal.
const KEY = 'km_demo_threads';

export const demoKey = (name) => `demo:${name}`;
export const isDemoKey = (key) => String(key || '').startsWith('demo:');

export function loadDemoThreads() {
    try {
        const parsed = JSON.parse(localStorage.getItem(KEY) || '{}');
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
        return {};
    }
}

// seller: { name, prodi } — message: { mine, body, product? }
export function appendDemoMessage(seller, message) {
    const threads = loadDemoThreads();
    const key = demoKey(seller.name);
    const entry = threads[key] || {
        peer: { id: key, name: seller.name, prodi: seller.prodi || '', avatarUrl: '', online: false, lastSeenAt: null, demo: true },
        messages: []
    };
    const lastId = entry.messages.length ? entry.messages[entry.messages.length - 1].id : 0;
    const now = Date.now();
    entry.messages.push({
        id: Math.max(now, lastId + 1),
        mine: Boolean(message.mine),
        body: message.body,
        createdAt: now,
        readAt: message.mine ? now + 1000 : null,
        product: message.product || null
    });
    threads[key] = entry;
    try {
        localStorage.setItem(KEY, JSON.stringify(threads));
    } catch {
        // penyimpanan penuh / dinonaktifkan: abaikan
    }
    window.dispatchEvent(new Event('km_demo_threads_updated'));
}

export function demoAutoReply(text, condition = 'baik', location = 'Kampus 1 UNJAYA') {
    const lower = String(text || '').toLowerCase();
    if (lower.includes('ready') || lower.includes('ada') || lower.includes('tersedia')) {
        return `Masih ready kak! Kondisi ${String(condition).toLowerCase()} dan siap dicek langsung saat ketemuan.`;
    }
    if (lower.includes('cod') || lower.includes('kampus') || lower.includes('ketemu')) {
        return `Bisa banget kak, biasanya aku di ${location} jam istirahat kuliah. Mau jam berapa?`;
    }
    if (lower.includes('nego') || lower.includes('kurang') || lower.includes('harga')) {
        return 'Boleh nego tipis kok kak, ajukan saja penawarannya biar sama-sama enak 😊';
    }
    return 'Siap kak, makasih sudah chat! Kabari saja kalau mau lanjut COD atau tanya detail lainnya ya.';
}

// Status online / terakhir dilihat untuk penjual contoh, seperti di WhatsApp.
// Dibuat stabil per penjual (tidak acak tiap render) dan berganti tiap 15 menit.
const hashStr = (str) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
};

export function demoPresence(name) {
    const SLOT = 15 * 60 * 1000;
    const slotStart = Math.floor(Date.now() / SLOT) * SLOT;
    const key = String(name || '').trim().toLowerCase();
    const online = hashStr(`${key}|${slotStart}`) % 100 < 40;
    if (online) return { online: true, lastSeenAt: null };
    const minutesAgo = 4 + (hashStr(key) % 55) + (hashStr(`${key}|${Math.floor(slotStart / 3600000)}`) % 90);
    return { online: false, lastSeenAt: slotStart - minutesAgo * 60 * 1000 };
}

export const withDemoPresence = (peer) => (peer && peer.demo ? { ...peer, ...demoPresence(peer.name) } : peer);
