import { useState } from 'react';

const API = 'http://localhost:5000/api';

export default function ForgotPassword({ initialEmail = '', onBack }) {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState(initialEmail);
    const [code, setCode] = useState('');
    const [password, setPassword] = useState('');
    const [note, setNote] = useState('');
    const [busy, setBusy] = useState(false);

    const send = async (path, body, next) => {
        setBusy(true);
        setNote('');
        try {
            const res = await fetch(`${API}/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
            const data = await res.json();
            if (data.success) setStep(next);
            setNote(data.message);
        } catch {
            setNote('Server tidak bisa dihubungi. Coba lagi sebentar.');
        }
        setBusy(false);
    };
    const submit = (e) => {
        e.preventDefault();
        if (step === 1) send('forgot-password', { email }, 2);
        else send('reset-password', { email, code, password }, 3);
    };

    return (
        <div className="lp-forgot">
            <div className="lp-forgot-art" aria-hidden="true">{['✉️', '🔐', '🎉'][step - 1]}</div>
            <h3>{['Lupa kata sandi?', 'Cek Gmail kamu', 'Sandi sudah diganti'][step - 1]}</h3>
            <ol aria-label={`Langkah ${step} dari 3`}>{[1, 2, 3].map((n) => <li key={n} className={n <= step ? 'on' : ''} />)}</ol>
            {note && <p role="status">{note}</p>}
            {step < 3 && (
                <form onSubmit={submit}>
                    {step === 1 ? (
                        <input type="email" required placeholder="nama@student.unjaya.ac.id" aria-label="Email kampus" value={email} onChange={(e) => setEmail(e.target.value)} />
                    ) : (
                        <>
                            <input className="lp-code" inputMode="numeric" required pattern="\d{6}" maxLength={6} placeholder="••••••" aria-label="Kode 6 digit" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
                            <input type="password" required minLength={6} placeholder="Kata sandi baru (min. 6 karakter)" aria-label="Kata sandi baru" value={password} onChange={(e) => setPassword(e.target.value)} />
                        </>
                    )}
                    <button type="submit" disabled={busy}>{busy ? 'Memproses…' : step === 1 ? 'Kirim kode verifikasi' : 'Simpan sandi baru'}</button>
                    {step === 2 && <button type="button" className="lp-link" disabled={busy} onClick={() => send('forgot-password', { email }, 2)}>Kirim ulang kode</button>}
                </form>
            )}
            <button type="button" className="lp-link" onClick={onBack}>Kembali ke halaman masuk</button>
        </div>
    );
}
