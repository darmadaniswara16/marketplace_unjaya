import { API_BASE } from '../services/http';
import { useEffect, useState } from 'react';
import { IconEye, IconEyeOff } from './Icons';

const MIN_PASSWORD_LENGTH = 8;

function resolveApiRoot(apiBaseUrl) {
    const raw = (apiBaseUrl || API_BASE).trim();
    const cleaned = raw.replace(/\/+$/, '');
    return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
}

export default function ForgotPassword({ initialEmail = '', apiBaseUrl = '', onBack }) {
    const apiRoot = resolveApiRoot(apiBaseUrl);

    const [step, setStep] = useState(1);
    const [email, setEmail] = useState(initialEmail);
    const [code, setCode] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [mailSent, setMailSent] = useState(false);
    const [mode, setMode] = useState('');
    const [recoveryEmailHint, setRecoveryEmailHint] = useState('');
    const [requestId, setRequestId] = useState('');
    const [devOtp, setDevOtp] = useState('');

    const [note, setNote] = useState('');
    const [isError, setIsError] = useState(false);
    const [busy, setBusy] = useState(false);
    const [cooldown, setCooldown] = useState(0);

    useEffect(() => {
        if (initialEmail) setEmail(initialEmail);
    }, [initialEmail]);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setInterval(() => {
            setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [cooldown]);

    const send = async (path, body, nextStep) => {
        setBusy(true);
        setNote('');
        setIsError(false);

        try {
            const res = await fetch(`${apiRoot}/${path}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            let data = {};
            try {
                data = await res.json();
            } catch {
                data = {};
            }

            if (path === 'forgot-password') {
                const nextRequestId = data.requestId ? String(data.requestId) : '';
                setRequestId(nextRequestId);
                setMode(data.mode ? String(data.mode) : '');
                setRecoveryEmailHint(data.recoveryEmailHint ? String(data.recoveryEmailHint) : '');

                if (!res.ok || !data.success) {
                    setMailSent(false);
                    setDevOtp('');
                    setIsError(true);
                    if (res.status === 429) {
                        setCooldown(Number(data.retryAfterSeconds) || 60);
                    }
                    setNote(
                        data.message
                            ? `${data.message}${nextRequestId ? ` (Ref: ${nextRequestId})` : ''}`
                            : 'Permintaan gagal diproses.'
                    );
                    return;
                }

                const isSent = Boolean(data.mailSent);
                setMailSent(isSent);
                setDevOtp(data.devOtp ? String(data.devOtp) : '');
                setCooldown(60);
                setStep(nextStep);
                setNote(data.message || (isSent ? 'Kode verifikasi telah dikirim.' : 'Mode simulasi lokal aktif.'));
                return;
            }

            if (!res.ok || !data.success) {
                setIsError(true);
                setNote(data.message || 'Reset kata sandi gagal diproses.');
                return;
            }

            setDevOtp('');
            setMailSent(false);
            setCode('');
            setPassword('');
            setStep(nextStep);
            setNote(data.message || 'Kata sandi berhasil diperbarui.');
        } catch {
            setIsError(true);
            setNote('Server tidak bisa dihubungi. Coba lagi sebentar.');
        } finally {
            setBusy(false);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        const cleanEmail = email.trim().toLowerCase();

        if (step === 1) {
            send('forgot-password', { email: cleanEmail }, 2);
            return;
        }

        send(
            'reset-password',
            {
                email: cleanEmail,
                code: code.trim(),
                otp: code.trim(),
                password,
                newPassword: password,
            },
            3
        );
    };

    const handleResend = () => {
        if (cooldown > 0 || busy) return;
        setCode('');
        send('forgot-password', { email: email.trim().toLowerCase() }, 2);
    };

    const headingText =
        step === 1
            ? 'Lupa kata sandi?'
            : step === 2
                ? mailSent
                    ? 'Cek email pemulihan kamu'
                    : mode === 'local_mock'
                        ? 'Simulasi kode lokal'
                        : 'Verifikasi kode'
                : 'Sandi sudah diganti';

    // Tampilkan kode selama server mengirimkannya (hanya untuk uji coba / demo).
    const showDevOtp = step === 2 && Boolean(devOtp);

    return (
        <div className="lp-forgot">
            <div className="lp-forgot-art" aria-hidden="true">
                {['✉️', '🔐', '🎉'][step - 1]}
            </div>
            <h3>{headingText}</h3>
            <ol aria-label={`Langkah ${step} dari 3`}>
                {[1, 2, 3].map((n) => (
                    <li key={n} className={n <= step ? 'on' : ''} />
                ))}
            </ol>

            {step === 2 && recoveryEmailHint && (
                <p className="lp-info">
                    Tujuan pemulihan: <strong>{recoveryEmailHint}</strong>
                </p>
            )}

            {note && (
                <p role="status" className={isError ? 'lp-error' : 'lp-info'}>
                    {note}
                </p>
            )}

            {step === 2 && (
                <p className="lp-info">
                    Masukkan <strong>kode 6 digit</strong> {devOtp ? 'di bawah ini' : 'yang dikirim ke email pemulihan kamu'}, lalu buat kata sandi baru. Kode berlaku 10 menit.
                </p>
            )}

            {showDevOtp && (
                <p role="note" className="lp-dev-otp">
                    Kode untuk membuat sandi baru: <strong style={{ display: 'block', fontSize: 28, letterSpacing: 8 }}>{devOtp}</strong> Ketik kode ini di kolom di bawah.
                </p>
            )}

            {step < 3 && (
                <form onSubmit={submit}>
                    {step === 1 ? (
                        <input
                            type="email"
                            required
                            placeholder="nama@student.unjaya.ac.id"
                            aria-label="Email kampus"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    ) : (
                        <>
                            <input
                                className="lp-code"
                                inputMode="numeric"
                                required
                                pattern="\d{6}"
                                maxLength={6}
                                name="reset-code"
                                autoComplete="one-time-code"
                                placeholder="Masukkan kode 6 digit"
                                aria-label="Kode 6 digit"
                                value={code}
                                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                            />
                            <span className="lp-pass">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                minLength={MIN_PASSWORD_LENGTH}
                                name="reset-new-password"
                                autoComplete="new-password"
                                placeholder={`Kata sandi baru (min. ${MIN_PASSWORD_LENGTH} karakter)`}
                                aria-label="Kata sandi baru"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                                <button
                                    type="button"
                                    className="lp-pass-toggle"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                                    title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                                >
                                    {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                                </button>
                            </span>
                        </>
                    )}

                    <button type="submit" disabled={busy || (step === 1 && cooldown > 0)}>
                        {busy
                            ? 'Memproses…'
                            : step === 1
                                ? cooldown > 0
                                    ? `Kirim ulang dalam ${cooldown}d`
                                    : 'Kirim kode verifikasi'
                                : 'Simpan sandi baru'}
                    </button>

                    {step === 2 && (
                        <button
                            type="button"
                            className="lp-link"
                            disabled={busy || cooldown > 0}
                            onClick={handleResend}
                        >
                            {cooldown > 0 ? `Kirim ulang kode (${cooldown}d)` : 'Kirim ulang kode'}
                        </button>
                    )}
                </form>
            )}

            {step === 2 && !mailSent && requestId && (
                <p className="lp-info">ID permintaan: {requestId}</p>
            )}

            <button type="button" className="lp-link" onClick={onBack}>
                Kembali ke halaman masuk
            </button>
        </div>
    );
}