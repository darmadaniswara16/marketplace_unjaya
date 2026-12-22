// Pembungkus fetch untuk endpoint yang butuh login. Token diambil dari sesi yang tersimpan.
// Di komputer sendiri pakai backend port 5000; di hosting pakai domain yang sama (atau VITE_API_URL).
const isLocal = typeof location !== 'undefined' && ['localhost', '127.0.0.1'].includes(location.hostname);
export const API_BASE = (import.meta.env?.VITE_API_URL ?? (isLocal ? `http://${location.hostname}:5000` : '')).replace(/\/+$/, '');

export const SESSION_EXPIRED_EVENT = 'km_session_expired';

export function getStoredUser() {
    try {
        return JSON.parse(localStorage.getItem('kampus_market_user') || 'null');
    } catch {
        return null;
    }
}

export async function apiFetch(path, { method = 'GET', json, body, headers = {} } = {}) {
    const token = getStoredUser()?.token;
    const finalHeaders = { ...headers };
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
    if (json !== undefined) finalHeaders['Content-Type'] = 'application/json';

    let response;
    try {
        response = await fetch(`${API_BASE}${path}`, {
            method,
            headers: finalHeaders,
            body: json !== undefined ? JSON.stringify(json) : body
        });
    } catch {
        return { ok: false, status: 0, data: { success: false, message: 'Server tidak bisa dihubungi.' } };
    }

    let data = {};
    try {
        data = await response.json();
    } catch {
        data = {};
    }
    if (response.status === 401 && data.code === 'AUTH_REQUIRED') {
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    return { ok: response.ok && data.success !== false, status: response.status, data };
}

// Alamat gambar dari server berupa "/uploads/..." -> jadikan URL penuh
export const absoluteUrl = (value) => {
    const raw = String(value || '');
    if (!raw) return '';
    if (raw.startsWith('http') || raw.startsWith('data:')) return raw;
    return `${API_BASE}${raw.startsWith('/') ? '' : '/'}${raw}`;
};
