// Peringatan di bawah kolom yang salah isi, berlaku untuk semua input.
const tip = document.createElement('div');
tip.className = 'lp-tip';
tip.setAttribute('role', 'alert');

const messageFor = (el) => {
    const v = el.validity;
    if (v.valueMissing) return 'Kolom ini belum diisi.';
    if (el.type === 'email' && el.value && !el.value.toLowerCase().endsWith('@student.unjaya.ac.id')) return 'Gunakan email @student.unjaya.ac.id.';
    if (el.type === 'password' && el.value && el.value.length < 6) return 'Kata sandi minimal 6 karakter.';
    if (el.type === 'tel' && el.value && !/^08\d{8,11}$/.test(el.value.replace(/[\s-]/g, ''))) return 'Nomor WhatsApp harus diawali 08 dan 10–13 digit. Contoh: 081234567890.';
    return v.valid ? '' : 'Format isian belum sesuai.';
};
const isField = (el) => el.matches?.('input:not([type=file]):not([type=checkbox]):not([type=radio]), textarea, select');
const hide = () => tip.remove();
const check = (el) => {
    const message = messageFor(el);
    el.classList.toggle('lp-invalid', Boolean(message));
    if (!message) return true;
    const box = el.getBoundingClientRect();
    tip.textContent = `⚠️ ${message}`;
    tip.style.left = `${box.left}px`;
    tip.style.top = `${box.bottom + 6}px`;
    tip.style.maxWidth = `${box.width}px`;
    document.body.append(tip);
    return false;
};

document.addEventListener('focusout', (e) => { if (isField(e.target) && e.target.value) check(e.target); });
document.addEventListener('input', (e) => { e.target.classList?.remove('lp-invalid'); hide(); });
document.addEventListener('scroll', hide, true);
document.addEventListener('pointerdown', hide);
document.addEventListener('submit', (e) => {
    const wrong = [...e.target.elements].filter((el) => isField(el) && messageFor(el));
    wrong.forEach((el) => el.classList.add('lp-invalid'));
    if (wrong[0]) check(wrong[0]);
}, true);
document.addEventListener('invalid', (e) => { e.preventDefault(); if (e.target === e.target.form?.querySelector(':invalid')) check(e.target); }, true);
