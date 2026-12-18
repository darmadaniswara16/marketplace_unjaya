// Uji koneksi Gmail: node test-mail.js
try { process.loadEnvFile(require('path').join(__dirname, '.env')); } catch { /* tanpa .env */ }
const nodemailer = require('nodemailer');
const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
if (!GMAIL_USER || !GMAIL_APP_PASSWORD) { console.error('Isi GMAIL_USER dan GMAIL_APP_PASSWORD di backend/.env dulu.'); process.exit(1); }
nodemailer.createTransport({ service: 'gmail', auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD } })
    .sendMail({ from: `LanjutPakai <${GMAIL_USER}>`, to: GMAIL_USER, subject: 'Tes email LanjutPakai', text: 'Koneksi Gmail berhasil. Kode lupa sandi siap dikirim.' })
    .then(() => console.log(`Berhasil. Cek kotak masuk ${GMAIL_USER}.`), (error) => { console.error('Gagal:', error.message); process.exit(1); });
