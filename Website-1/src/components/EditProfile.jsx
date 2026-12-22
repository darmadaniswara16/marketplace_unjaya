import { API_BASE } from '../services/http';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useFeedback } from './FeedbackProvider';
import { IconEye, IconEyeOff } from './Icons';
import { WA_HELP, cleanWaInput } from '../utils/helpers';

export default function EditProfile({ user, onClose, onSaved }) {
    const { showToast } = useFeedback();
    const [form, setForm] = useState({ name: user.name || '', prodi: user.prodi || '', whatsapp: user.whatsapp || '', password: '' });
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [photo, setPhoto] = useState(user.avatarUrl || '');
    const pickPhoto = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const img = new Image();
        img.onload = () => {
            const size = 256, side = Math.min(img.width, img.height);
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = size;
            canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
            setPhoto(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = URL.createObjectURL(file);
    };
    const field = (key, label, props) => (
        <label>{label}
            <input required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
        </label>
    );
    const save = async (e) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            const res = await fetch(`${API_BASE}/api/profile`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, email: user.email, avatarUrl: photo !== (user.avatarUrl || '') ? photo : undefined }) });
            const data = await res.json();
            if (data.success) {
                showToast({ type: 'success', title: 'Profil diperbarui' });
                onSaved(data.changes);
                return;
            }
            setError(data.message);
        } catch {
            setError('Server tidak bisa dihubungi.');
        }
        setBusy(false);
    };

    return createPortal(
        <div className="lp-dialog-overlay">
            <form className="lp-dialog lp-edit" onSubmit={save}>
                <h3>Edit Profil</h3>
                <label className="lp-photo">
                    <span className="lp-photo-img">{photo ? <img src={photo} alt="Foto profil" /> : (user.name || 'M')[0]}</span>
                    <b>Ganti foto profil</b>
                    <input type="file" accept="image/*" onChange={pickPhoto} hidden />
                </label>
                {field('name', 'Nama lengkap', { minLength: 3 })}
                {field('prodi', 'Program studi')}
                {field('whatsapp', 'Nomor WhatsApp', { type: 'tel', inputMode: 'numeric', maxLength: 13, pattern: '08[0-9]{8,11}', title: WA_HELP, onChange: (e) => setForm({ ...form, whatsapp: cleanWaInput(e.target.value) }) })}
                <label>Kata sandi (untuk konfirmasi)
                    <span className="lp-pass">
                        <input required type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                        <button type="button" className="lp-pass-toggle" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>
                            {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                        </button>
                    </span>
                </label>
                {error && <div className="lp-error" role="alert">⚠️ {error}</div>}
                <div className="lp-dialog-actions">
                    <button type="button" onClick={onClose}>Batal</button>
                    <button type="submit" className="is-primary" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
                </div>
            </form>
        </div>,
        document.body
    );
}
