const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

try {
    process.loadEnvFile(path.join(__dirname, '.env'));
} catch {
}

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const multer = require('multer');
const nodemailer = require('nodemailer');
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken');

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MIN_PASSWORD_LENGTH = 8;
const MAX_RESET_TRIES = 5;

// Aturan input yang dipakai bersama oleh banyak endpoint
const MAX_TITLE_LENGTH = 60;                 // judul barang maksimal 60 karakter
const WA_REGEX = /^08\d{8,11}$/;              // wajib diawali 08, total 10-13 digit
const WA_MESSAGE = 'Nomor WhatsApp harus diawali 08 dan terdiri dari 10-13 digit angka.';
const cleanWhatsapp = (value) => String(value || '').replace(/[\s-]/g, '');
const MAX_MESSAGE_LENGTH = 1000;
const ONLINE_WINDOW_MS = 70 * 1000;          // dianggap "online" jika aktif <= 70 detik lalu
const TOKEN_TTL = '30d';

// Kunci tanda tangan token login: dari .env, atau dibuat otomatis & disimpan sekali.
function loadJwtSecret() {
    if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
    const secretPath = path.join(__dirname, 'data', '.jwt_secret');
    try {
        const saved = fs.readFileSync(secretPath, 'utf8').trim();
        if (saved) return saved;
    } catch {
    }
    const fresh = crypto.randomBytes(48).toString('hex');
    try {
        fs.mkdirSync(path.dirname(secretPath), { recursive: true });
        fs.writeFileSync(secretPath, fresh, { mode: 0o600 });
    } catch (err) {
        console.warn('Tidak bisa menyimpan JWT secret, login akan reset saat server restart:', err.message);
    }
    return fresh;
}
const JWT_SECRET = loadJwtSecret();

const pool = mysql.createPool({
    host: process.env.MYSQLHOST || process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQLPORT || process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQLUSER || process.env.MYSQL_USER || 'root',
    password: process.env.MYSQLPASSWORD || process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQLDATABASE || process.env.MYSQL_DATABASE || 'kampus_market',
    allowPublicKeyRetrieval: true,
    multipleStatements: true,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(cors());

// Folder 'uploads' ada dan bisa diakses publik oleh frontend
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}
app.use('/uploads', express.static(uploadDir));

function hashOtp(otp) {
    return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

function safeHashEqual(leftHex, rightHex) {
    if (!leftHex || !rightHex) return false;
    const a = Buffer.from(String(leftHex), 'hex');
    const b = Buffer.from(String(rightHex), 'hex');
    if (a.length === 0 || a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
}

function maskEmail(email) {
    const raw = String(email || '').trim().toLowerCase();
    const atIndex = raw.indexOf('@');
    if (atIndex <= 1) return raw;
    const name = raw.slice(0, atIndex);
    const domain = raw.slice(atIndex);
    return `${name[0]}${'*'.repeat(Math.min(5, name.length - 1))}${domain}`;
}

let hasResetColumns = false;
let hasRecoveryColumns = false;

async function ensureUserColumns() {
    const columnAlterStatements = [
        'ALTER TABLE users ADD COLUMN avatar_url MEDIUMTEXT NULL',
        'ALTER TABLE users ADD COLUMN reset_otp_hash VARCHAR(255) NULL',
        'ALTER TABLE users ADD COLUMN reset_expires_at DATETIME NULL',
        // Kolom email pemulihan (dipakai alur lupa sandi & verifikasi email pemulihan)
        'ALTER TABLE users ADD COLUMN recovery_email VARCHAR(255) NULL',
        'ALTER TABLE users ADD COLUMN recovery_email_verified TINYINT(1) NOT NULL DEFAULT 0',
        'ALTER TABLE users ADD COLUMN recovery_otp_hash VARCHAR(255) NULL',
        'ALTER TABLE users ADD COLUMN recovery_expires_at DATETIME NULL'
    ];

    for (const sql of columnAlterStatements) {
        try {
            await pool.query(sql);
        } catch (err) {
            if (err.code !== 'ER_DUP_FIELDNAME') {
                console.warn('Info migrasi kolom users:', err.message);
            }
        }
    }

    try {
        const [cols] = await pool.query("SHOW COLUMNS FROM users LIKE 'reset_otp_hash'");
        hasResetColumns = cols.length > 0;
        const [recCols] = await pool.query("SHOW COLUMNS FROM users LIKE 'recovery_email_verified'");
        hasRecoveryColumns = recCols.length > 0;
    } catch {
        hasResetColumns = false;
        hasRecoveryColumns = false;
    }
}

// Kolom & tabel tambahan: status terjual, status online, dan chat.
async function ensureSchema() {
    const statements = [
        'ALTER TABLE users ADD COLUMN last_seen_ms BIGINT NULL',
        "ALTER TABLE products ADD COLUMN status VARCHAR(10) NOT NULL DEFAULT 'active'",
        'ALTER TABLE products ADD COLUMN sold_ms BIGINT NULL',
        'ALTER TABLE products ADD INDEX idx_products_status (status)',
        'ALTER TABLE users ADD UNIQUE INDEX uq_users_npm (npm)'
    ];
    for (const sql of statements) {
        try {
            await pool.query(sql);
        } catch (err) {
            if (!['ER_DUP_FIELDNAME', 'ER_DUP_KEYNAME'].includes(err.code)) {
                console.warn('Info migrasi skema:', err.message);
            }
        }
    }

    await pool.query(`CREATE TABLE IF NOT EXISTS messages (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        sender_id INT NOT NULL,
        receiver_id INT NOT NULL,
        product_id INT NULL,
        body VARCHAR(1000) NOT NULL,
        created_ms BIGINT NOT NULL,
        read_ms BIGINT NULL,
        INDEX idx_messages_pair (sender_id, receiver_id, id),
        INDEX idx_messages_inbox (receiver_id, read_ms),
        CONSTRAINT fk_messages_sender FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT fk_messages_receiver FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
}

// Auto-import kampus_market.sql jika tabel belum tersedia di database
async function initDatabase() {
    try {
        const [rows] = await pool.query("SHOW TABLES LIKE 'users'");
        if (rows.length === 0) {
            const sqlPath = path.join(__dirname, 'kampus_market.sql');
            if (!fs.existsSync(sqlPath)) {
                console.warn('!PERINGATAN! File kampus_market.sql tidak ditemukan di:', sqlPath);
                return;
            }
            const sql = fs.readFileSync(sqlPath, 'utf8');
            await pool.query(sql);
            console.log('<--SUKSES--> Database kampus_market.sql berhasil di-import otomatis!');
        } else {
            console.log('<--INFO--> Tabel database sudah tersedia, lewati import SQL otomatis.');
        }
        await ensureUserColumns();
        await ensureSchema();
    } catch (err) {
        console.error('!GAGAL! Auto-import database :', err.message);
    }
}

// Uji koneksi MySQL & jalankan auto-import saat server menyala
pool.getConnection()
    .then(async (conn) => {
        console.log('<--SUKSES-->Terhubung ke Database MySQL (kampus_market)');
        conn.release();
        await initDatabase();
    })
    .catch((err) => {
        console.error('!GAGAL! Terkoneksi ke Database MySQL :', err.message);
    });

// --- KONFIGURASI MULTER UNTUK UPLOAD GAMBAR ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // Max 2MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Hanya file gambar (JPG, JPEG, PNG, WEBP) yang diizinkan!'));
    }
});

// Helper memformat baris tabel products ke objek JSON yang diharapkan frontend
function mapProductRow(row) {
    let parsedImages = [];
    if (row.images_json) {
        try {
            const arr = JSON.parse(row.images_json);
            if (Array.isArray(arr)) parsedImages = arr;
        } catch (_) {
            parsedImages = [];
        }
    }
    if (parsedImages.length === 0 && row.image_url) {
        parsedImages = [row.image_url];
    }

    return {
        id: row.id,
        userId: row.user_id,
        title: row.title,
        price: Number(row.price) || 0,
        category: row.category,
        description: row.description || '',
        imageUrl: row.image_url || parsedImages[0] || '',
        imageUrls: parsedImages,
        image: row.image_url || parsedImages[0] || '',
        images: parsedImages,
        seller: row.seller || 'Mahasiswa UNJAYA',
        sellerAvatar: row.seller_avatar || '',
        prodi: row.prodi || 'Sistem Informasi',
        sellerNpm: row.seller_npm || '',
        condition: row.condition_status || 'Kondisi baik',
        location: row.location || 'Kampus 1 UNJAYA',
        isNego: Boolean(row.is_nego),
        whatsapp: row.whatsapp || '',
        views: Number(row.views) || 14,
        stock: Number(row.stock) || 1,
        weight: row.weight || '500g',
        rating: row.rating !== null ? Number(row.rating) : 4.9,
        sold: Number(row.sold) || 0,
        createdAt: row.created_at,
        status: row.status || 'active',
        soldAt: row.sold_ms ? Number(row.sold_ms) : null
    };
}

// ===== AUTENTIKASI TOKEN + STATUS ONLINE =====
const lastPresenceWrite = new Map();
function touchPresence(userId) {
    const now = Date.now();
    if (now - (lastPresenceWrite.get(userId) || 0) < 10000) return;
    lastPresenceWrite.set(userId, now);
    pool.query('UPDATE users SET last_seen_ms = ? WHERE id = ?', [now, userId]).catch(() => {});
}

function signToken(userId) {
    return jwt.sign({ uid: Number(userId) }, JWT_SECRET, { expiresIn: TOKEN_TTL });
}

function authRequired(req, res, next) {
    const header = String(req.headers.authorization || '');
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.userId = Number(payload.uid);
        touchPresence(req.userId);
        return next();
    } catch {
        return res.status(401).json({
            success: false,
            code: 'AUTH_REQUIRED',
            message: 'Sesi kamu berakhir. Silakan masuk kembali.'
        });
    }
}

function presenceOf(lastSeenMs) {
    const ms = lastSeenMs ? Number(lastSeenMs) : null;
    return { online: ms !== null && Date.now() - ms <= ONLINE_WINDOW_MS, lastSeenAt: ms };
}

const FAKULTAS_BY_CODE = {
    1: 'Fakultas Teknik dan Teknologi Informasi (FTTI)',
    2: 'Fakultas Kesehatan (FKes)',
    3: 'Fakultas Ekonomi dan Sosial (FES)'
};

function removeUploadedFiles(paths) {
    for (const rel of paths) {
        const name = path.basename(String(rel || ''));
        if (!name) continue;
        fs.unlink(path.join(uploadDir, name), () => {});
    }
}

// ===== LUPA KATA SANDI (SMTP umum / Gmail fallback + kontrol ketat mode lokal) =====
const resetCodes = new Map();
const isProduction = process.env.NODE_ENV === 'production';

function hasCustomSmtpConfig() {
    return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function hasGmailConfig() {
    return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

function hasMailConfig() {
    return hasCustomSmtpConfig() || hasGmailConfig();
}

function getMailSenderAddress() {
    return String(
        process.env.MAIL_FROM || process.env.SMTP_USER || process.env.GMAIL_USER || ''
    ).trim();
}

const createMailer = () => {
    if (hasCustomSmtpConfig()) {
        const port = Number(process.env.SMTP_PORT || 587);
        return nodemailer.createTransport({
            host: String(process.env.SMTP_HOST).trim(),
            port,
            secure: port === 465,
            auth: {
                user: String(process.env.SMTP_USER).trim(),
                pass: String(process.env.SMTP_PASS).trim()
            },
            tls: isProduction ? { rejectUnauthorized: true } : { rejectUnauthorized: false }
        });
    }

    const normalizedPass = String(process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: String(process.env.GMAIL_USER || '').trim(),
            pass: normalizedPass
        },
        tls: isProduction ? { rejectUnauthorized: true } : { rejectUnauthorized: false }
    });
};

if (hasMailConfig()) {
    const providerLabel = hasCustomSmtpConfig() ? `SMTP (${process.env.SMTP_HOST})` : 'Gmail';
    createMailer()
        .verify()
        .then(() => console.log(`${providerLabel} siap mengirim kode lupa sandi.`))
        .catch((error) => console.error(`${providerLabel} GAGAL terhubung:`, error.message));
} else {
    console.warn('Lupa sandi mode lokal: SMTP / GMAIL belum diatur di backend/.env');
}

app.post('/api/forgot-password', async (req, res) => {
    const body = req.body || {};
    const email = String(body.email || '').toLowerCase().trim();
    const requestId = crypto.randomUUID();
    const reply = (status, payload) => res.status(status).json(payload);

    if (!email.endsWith('@student.unjaya.ac.id')) {
        return reply(400, { success: false, message: 'Gunakan email @student.unjaya.ac.id.' });
    }

    const existingMemory = resetCodes.get(email);
    if (existingMemory && Date.now() - existingMemory.sentAt < RESEND_COOLDOWN_MS) {
        return reply(429, { success: false, message: 'Tunggu 1 menit sebelum meminta kode lagi.' });
    }

    try {
        // Tetap jalan walau kolom email pemulihan belum ada (mis. database lama).
        const [rows] = await pool.query(
            hasRecoveryColumns
                ? 'SELECT id, email, recovery_email, recovery_email_verified FROM users WHERE email = ? LIMIT 1'
                : 'SELECT id, email FROM users WHERE email = ? LIMIT 1',
            [email]
        );
        const user = rows[0] || null;
        const destinationEmail =
            user && user.recovery_email && Number(user.recovery_email_verified) === 1
                ? String(user.recovery_email).toLowerCase().trim()
                : null;

        const code = String(crypto.randomInt(100000, 1000000));
        const otpHash = hashOtp(code);
        const expiresAt = new Date(Date.now() + OTP_TTL_MS);

        if (user && hasResetColumns) {
            await pool.query(
                'UPDATE users SET reset_otp_hash = ?, reset_expires_at = ? WHERE id = ?',
                [otpHash, expiresAt, user.id]
            );
        }

        resetCodes.set(email, {
            userId: user ? user.id : null,
            otpHash,
            expiresAt: expiresAt.getTime(),
            sentAt: Date.now(),
            tries: 0,
            valid: true
        });

        let mailSent = false;
        const sender = getMailSenderAddress();

        if (user && destinationEmail && hasMailConfig() && sender) {
            try {
                await createMailer().sendMail({
                    from: `LanjutPakai <${sender}>`,
                    to: destinationEmail,
                    subject: 'Kode reset kata sandi LanjutPakai',
                    text: `Kode verifikasi kamu untuk akun ${user.email}: ${code}\nBerlaku 10 menit.`
                });
                mailSent = true;
            } catch (mailError) {
                console.error(`forgot-password mail failed [${requestId}]:`, mailError.message);
            }
        }

        if (!mailSent && isProduction) {
            resetCodes.delete(email);
            return reply(503, {
                success: false,
                mailSent: false,
                requestId,
                message: 'Layanan email sedang gangguan atau email pemulihan belum terverifikasi.'
            });
        }

        const payload = {
            success: true,
            mailSent,
            mode: mailSent ? 'smtp' : 'local_mock',
            message: mailSent
                ? `Kode 6 digit dikirim ke ${maskEmail(destinationEmail)}. Berlaku 10 menit.`
                : 'Simulasi lokal (email belum terkirim): kode 6 digit dibuat untuk pengujian.'
        };

        if (mailSent && destinationEmail) {
            payload.recoveryEmailHint = maskEmail(destinationEmail);
        }

        // Mode uji lokal (SMTP belum aktif): kode ditampilkan sebagai info di layar, TIDAK diisikan otomatis ke kolom input.
        if (!isProduction && user && !mailSent) {
            payload.devOtp = code;
            console.log(`[dev] kode reset sandi untuk ${email}: ${code}`);
        }

        return reply(200, payload);
    } catch (error) {
        console.error(`forgot-password [${requestId}]:`, error.code || '', error.message);
        resetCodes.delete(email);
        return reply(500, { success: false, mailSent: false, requestId, message: 'Gagal memproses permintaan reset sandi.' });
    }
});

app.post('/api/reset-password', async (req, res) => {
    const body = req.body || {};
    const email = String(body.email || '').toLowerCase().trim();
    const code = String(body.code ?? body.otp ?? '').trim();
    const password = String(body.password ?? body.newPassword ?? '');
    const reply = (status, success, message) => res.status(status).json({ success, message });

    if (!email || !/^\d{6}$/.test(code)) {
        return reply(400, false, 'Masukkan email kampus dan kode verifikasi 6 digit.');
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
        return reply(400, false, `Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.`);
    }

    const memEntry = resetCodes.get(email);
    if (memEntry && memEntry.tries >= MAX_RESET_TRIES) {
        return reply(400, false, 'Terlalu banyak percobaan. Minta kode baru.');
    }

    try {
        const [rows] = await pool.query(
            hasResetColumns
                ? 'SELECT id, reset_otp_hash, reset_expires_at FROM users WHERE email = ? LIMIT 1'
                : 'SELECT id FROM users WHERE email = ? LIMIT 1',
            [email]
        );
        const user = rows[0];
        if (!user) {
            if (memEntry) memEntry.tries += 1;
            return reply(400, false, 'Kode salah atau sudah kedaluwarsa.');
        }

        const incomingHash = hashOtp(code);
        const now = Date.now();

        let verified = false;
        let expired = false;

        if (hasResetColumns && user.reset_otp_hash && user.reset_expires_at) {
            const expTime = new Date(user.reset_expires_at).getTime();
            if (expTime < now) {
                expired = true;
            } else {
                verified = safeHashEqual(user.reset_otp_hash, incomingHash);
            }
        } else if (memEntry && memEntry.valid) {
            if (memEntry.expiresAt < now) {
                expired = true;
            } else {
                verified = safeHashEqual(memEntry.otpHash, incomingHash);
            }
        }

        if (expired) {
            return reply(400, false, 'Kode kedaluwarsa. Minta kode baru.');
        }

        if (!verified) {
            if (memEntry) memEntry.tries += 1;
            return reply(400, false, 'Kode salah.');
        }

        const passwordHash = await bcrypt.hash(password, 10);
        if (hasResetColumns) {
            await pool.query(
                'UPDATE users SET password_hash = ?, reset_otp_hash = NULL, reset_expires_at = NULL WHERE id = ?',
                [passwordHash, user.id]
            );
        } else {
            await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, user.id]);
        }

        resetCodes.delete(email);
        return reply(200, true, 'Silakan masuk dengan kata sandi barumu.');
    } catch (error) {
        console.error('reset-password:', error.message);
        return reply(500, false, 'Gagal menyimpan kata sandi.');
    }
});

// --- ENDPOINT API: PROFIL ---
app.put('/api/profile', async (req, res) => {
    const body = req.body || {};
    const text = (value) => String(value || '').trim();
    const email = text(body.email).toLowerCase();
    const changes = { name: text(body.name), prodi: text(body.prodi), whatsapp: cleanWhatsapp(body.whatsapp) };
    const fail = (status, message) => res.status(status).json({ success: false, message });

    if (changes.name.length < 3 || !changes.prodi) {
        return fail(400, 'Periksa nama dan program studi.');
    }
    if (!WA_REGEX.test(changes.whatsapp)) {
        return fail(400, WA_MESSAGE);
    }

    try {
        const [rows] = await pool.query('SELECT id, password_hash FROM users WHERE email = ? LIMIT 1', [email]);
        if (!rows.length || !(await bcrypt.compare(String(body.password || ''), rows[0].password_hash))) {
            return fail(401, 'Kata sandi salah.');
        }
        await pool.query('UPDATE users SET name = ?, prodi = ?, whatsapp = ? WHERE email = ?', [changes.name, changes.prodi, changes.whatsapp, email]);
        await pool.query('UPDATE products SET seller = ?, prodi = ?, whatsapp = ? WHERE user_id = ?', [changes.name, changes.prodi, changes.whatsapp, rows[0].id]);

        const avatar = String(body.avatarUrl || '');
        if (avatar.startsWith('data:image/') && avatar.length < 400000) {
            await pool.query('UPDATE users SET avatar_url = ? WHERE email = ?', [avatar, email]);
            changes.avatarUrl = avatar;
        }
        res.json({ success: true, changes });
    } catch (error) {
        console.error('profile:', error.message);
        fail(500, 'Gagal menyimpan profil.');
    }
});

// 1. Kirim kode verifikasi ke email pemulihan yang ingin didaftarkan user
app.post('/api/profile/recovery-email/request', async (req, res) => {
    const body = req.body || {};
    const email = String(body.email || '').toLowerCase().trim();
    const recoveryEmail = String(body.recoveryEmail || '').toLowerCase().trim();
    const password = String(body.password || '');
    const sender = getMailSenderAddress();

    if (!email.endsWith('@student.unjaya.ac.id')) {
        return res.status(400).json({ success: false, message: 'Gunakan email kampus @student.unjaya.ac.id.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recoveryEmail) || recoveryEmail === email) {
        return res.status(400).json({ success: false, message: 'Masukkan email pemulihan aktif yang valid dan berbeda dari email kampus.' });
    }
    if (!hasMailConfig() || !sender) {
        return res.status(503).json({ success: false, message: 'Pengiriman email belum diatur di server.' });
    }

    try {
        const [rows] = await pool.query('SELECT id, password_hash FROM users WHERE email = ? LIMIT 1', [email]);
        const user = rows[0];
        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ success: false, message: 'Akun atau kata sandi salah.' });
        }

        const code = String(crypto.randomInt(100000, 1000000));
        const otpHash = hashOtp(code);
        const expiresAt = new Date(Date.now() + OTP_TTL_MS);

        await pool.query(
            `UPDATE users
            SET recovery_email = ?, recovery_email_verified = 0, recovery_otp_hash = ?, recovery_expires_at = ?
            WHERE id = ?`,
            [recoveryEmail, otpHash, expiresAt, user.id]
        );

        await createMailer().sendMail({
            from: `LanjutPakai <${sender}>`,
            to: recoveryEmail,
            subject: 'Verifikasi email pemulihan LanjutPakai',
            text: `Kode verifikasi email pemulihan untuk akun ${email}: ${code}\nBerlaku 10 menit.`
        });

        return res.json({ success: true, message: `Kode verifikasi dikirim ke ${maskEmail(recoveryEmail)}.` });
    } catch (error) {
        console.error('recovery-email/request:', error.message);
        return res.status(500).json({ success: false, message: 'Gagal mengirim kode verifikasi.' });
    }
});

// 2. Konfirmasi kode OTP agar recovery_email aktif dipakai reset sandi
app.post('/api/profile/recovery-email/verify', async (req, res) => {
    const body = req.body || {};
    const email = String(body.email || '').toLowerCase().trim();
    const code = String(body.code || '').trim();

    if (!email || !/^\d{6}$/.test(code)) {
        return res.status(400).json({ success: false, message: 'Masukkan email kampus dan kode 6 digit.' });
    }

    try {
        const [rows] = await pool.query(
            'SELECT id, recovery_otp_hash, recovery_expires_at FROM users WHERE email = ? LIMIT 1',
            [email]
        );
        const user = rows[0];
        if (!user || !user.recovery_otp_hash || !user.recovery_expires_at) {
            return res.status(400).json({ success: false, message: 'Tidak ada permintaan verifikasi aktif.' });
        }
        if (new Date(user.recovery_expires_at).getTime() < Date.now()) {
            return res.status(400).json({ success: false, message: 'Kode verifikasi sudah kedaluwarsa.' });
        }
        if (!safeHashEqual(user.recovery_otp_hash, hashOtp(code))) {
            return res.status(400).json({ success: false, message: 'Kode verifikasi salah.' });
        }

        await pool.query(
            'UPDATE users SET recovery_email_verified = 1, recovery_otp_hash = NULL, recovery_expires_at = NULL WHERE id = ?',
            [user.id]
        );

        return res.json({ success: true, message: 'Email pemulihan terverifikasi.' });
    } catch (error) {
        console.error('recovery-email/verify:', error.message);
        return res.status(500).json({ success: false, message: 'Gagal memverifikasi email pemulihan.' });
    }
});

// --- ENDPOINT API: LOGIN ---
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !String(email).toLowerCase().endsWith('@student.unjaya.ac.id')) {
            return res.status(400).json({
                success: false,
                message: 'Akses Ditolak: Login khusus menggunakan email @student.unjaya.ac.id'
            });
        }

        const cleanEmail = String(email).toLowerCase().trim();
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [cleanEmail]);
        const user = rows[0];

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Email kampus tidak ditemukan atau belum terdaftar!'
            });
        }

        const isPasswordValid = await bcrypt.compare(String(password || ''), user.password_hash);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Kata sandi salah!'
            });
        }

        res.json({
            success: true,
            message: 'Login berhasil!',
            token: signToken(user.id),
            user: {
                id: user.id,
                npm: user.npm,
                name: user.name,
                fakultas: user.fakultas || '',
                prodi: user.prodi,
                angkatan: user.angkatan || '',
                whatsapp: user.whatsapp,
                email: user.email,
                avatarUrl: user.avatar_url || ''
            }
        });
    } catch (err) {
        console.error('Error Login:', err.message);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server saat login.'
        });
    }
});

// --- ENDPOINT API: REGISTER ---
app.post('/api/register', async (req, res) => {
    try {
        const { npm, name, fakultas, prodi, angkatan, whatsapp, email, password } = req.body || {};
        const cleanNpm = npm ? String(npm).trim() : '';

        const unjayaNpmRegex = /^\d{2}(210[2-5]|220[1-8]|320[3789]|120[246]|230[1-4])(?!000)\d{3}$/;
        if (!unjayaNpmRegex.test(cleanNpm)) {
            return res.status(400).json({
                success: false,
                message: 'Format NPM tidak valid sesuai standar resmi Unjaya.'
            });
        }

        // NPM yang sudah terdaftar ditolak lebih dulu dengan kode khusus agar frontend bisa menampilkan peringatan.
        const [npmTaken] = await pool.query('SELECT id FROM users WHERE npm = ? LIMIT 1', [cleanNpm]);
        if (npmTaken.length > 0) {
            return res.status(409).json({
                success: false,
                code: 'NPM_EXISTS',
                message: `NPM ${cleanNpm} sudah terdaftar. Silakan masuk menggunakan akun tersebut.`
            });
        }

        if (!email || !String(email).toLowerCase().endsWith('@student.unjaya.ac.id')) {
            return res.status(400).json({
                success: false,
                message: 'Pendaftaran wajib menggunakan email resmi @student.unjaya.ac.id'
            });
        }

        const cleanWa = cleanWhatsapp(whatsapp);
        if (!WA_REGEX.test(cleanWa)) {
            return res.status(400).json({ success: false, message: WA_MESSAGE });
        }

        if (String(password || '').length < 6) {
            return res.status(400).json({ success: false, message: 'Kata sandi minimal 6 karakter.' });
        }

        const emailPrefix = String(email).split('@')[0];
        if (emailPrefix !== cleanNpm) {
            return res.status(400).json({
                success: false,
                message: 'Nama email depan harus sama persis dengan NPM!'
            });
        }

        const npmYear = '20' + cleanNpm.substring(0, 2);
        const kodeJenjang = cleanNpm.substring(2, 3);
        const kodeFakultas = cleanNpm.substring(3, 4);
        const kodeProdi = cleanNpm.substring(4, 6);

        if (npmYear !== String(angkatan || '').trim()) {
            return res.status(400).json({
                success: false,
                message: `Validasi Gagal: Tahun angkatan pada NPM (${npmYear}) tidak cocok dengan pilihan form (${angkatan})!`
            });
        }

        const fakultasStr = fakultas || '';
        const prodiStr = prodi || '';

        const expectedJenjang = prodiStr.includes('Profesi') ? '3' : prodiStr.includes('(D-3)') ? '1' : prodiStr.includes('(S-1)') ? '2' : null;
        if (expectedJenjang && kodeJenjang !== expectedJenjang) {
            return res.status(400).json({ success: false, message: `Jenjang pada NPM tidak cocok dengan program studi ${prodiStr}!` });
        }

        if (fakultasStr.includes('Teknik dan Teknologi Informasi')) {
            if (kodeFakultas !== '1') return res.status(400).json({ success: false, message: 'NPM ini bukan milik Fakultas FTTI!' });
            if (prodiStr.includes('Informatika') && kodeProdi !== '02') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Informatika (S-1)!' });
            if (prodiStr.includes('Sistem Informasi') && kodeProdi !== '03') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Sistem Informasi (S-1)!' });
            if (prodiStr.includes('Teknologi Informasi') && kodeProdi !== '04') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Teknologi Informasi (S-1)!' });
            if (prodiStr.includes('Teknik Industri') && kodeProdi !== '05') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Teknik Industri (S-1)!' });
        } else if (fakultasStr.includes('Kesehatan')) {
            if (kodeFakultas !== '2') return res.status(400).json({ success: false, message: 'NPM ini bukan milik Fakultas Kesehatan (FKES)!' });
            if (prodiStr.includes('Keperawatan') && !prodiStr.includes('Profesi') && kodeProdi !== '01') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Keperawatan (S-1)!' });
            if (prodiStr.includes('Kebidanan') && prodiStr.includes('D-3') && kodeProdi !== '02') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Kebidanan (D-3)!' });
            if (prodiStr.includes('Profesi Ners') && kodeProdi !== '03') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Pendidikan Profesi Ners!' });
            if (prodiStr.includes('Rekam Medis') && kodeProdi !== '04') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Rekam Medis & Info Kesehatan!' });
            if (prodiStr.includes('Farmasi') && !prodiStr.includes('Apoteker') && kodeProdi !== '05') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Farmasi (S-1)!' });
            if (prodiStr.includes('Teknologi Bank Darah') && kodeProdi !== '06') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Teknologi Bank Darah!' });
            if (prodiStr.includes('Profesi Bidan') && kodeProdi !== '07') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Pendidikan Profesi Bidan!' });
            if (prodiStr.includes('Profesi Apoteker') && kodeProdi !== '08') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Pendidikan Profesi Apoteker!' });
        } else if (fakultasStr.includes('Ekonomi dan Sosial')) {
            if (kodeFakultas !== '3') return res.status(400).json({ success: false, message: 'NPM ini bukan milik Fakultas Ekonomi dan Sosial (FES)!' });
            if (prodiStr.includes('Akuntansi') && kodeProdi !== '01') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Akuntansi (S-1)!' });
            if (prodiStr.includes('Hukum') && kodeProdi !== '02') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Hukum (S-1)!' });
            if (prodiStr.includes('Psikologi') && kodeProdi !== '03') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Psikologi (S-1)!' });
            if (prodiStr.includes('Manajemen') && kodeProdi !== '04') return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Manajemen (S-1)!' });
        }

        const cleanEmail = String(email).toLowerCase().trim();
        const [existingUsers] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [cleanEmail]);
        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                code: 'EMAIL_EXISTS',
                message: 'Email kampus ini sudah terdaftar!'
            });
        }

        const hashedPassword = await bcrypt.hash(String(password || ''), 10);
        const [insertResult] = await pool.query(
            `INSERT INTO users (npm, name, prodi, whatsapp, email, password_hash)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                cleanNpm,
                name,
                prodiStr || 'Sistem Informasi',
                cleanWa,
                cleanEmail,
                hashedPassword
            ]
        );

        res.json({
            success: true,
            message: 'Pendaftaran berhasil!',
            token: signToken(insertResult.insertId),
            user: {
                id: insertResult.insertId,
                npm: cleanNpm,
                name,
                fakultas: fakultasStr,
                prodi: prodiStr,
                angkatan: String(angkatan || '').trim(),
                whatsapp: cleanWa,
                email: cleanEmail
            }
        });
    } catch (err) {
        console.error('Error Register:', err.message);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
});

// --- ENDPOINT API: CEK NPM SUDAH TERDAFTAR ---
app.get('/api/auth/check-npm', async (req, res) => {
    const npm = String(req.query.npm || '').trim();
    if (!/^\d{9}$/.test(npm)) {
        return res.status(400).json({ success: false, message: 'NPM harus terdiri dari 9 digit angka.' });
    }
    try {
        const [rows] = await pool.query('SELECT id FROM users WHERE npm = ? LIMIT 1', [npm]);
        res.json({ success: true, exists: rows.length > 0 });
    } catch (err) {
        console.error('check-npm:', err.message);
        res.status(500).json({ success: false, message: 'Gagal memeriksa NPM.' });
    }
});

// --- ENDPOINT API: UPLOAD PRODUK BARU (wajib login, identitas penjual diambil dari token) ---
app.post('/api/products', authRequired, upload.array('images', 4), async (req, res) => {
    const files = req.files || [];
    const fail = (status, message) => {
        removeUploadedFiles(files.map((file) => file.filename));
        return res.status(status).json({ success: false, message });
    };

    try {
        const {
            title, price, category, description,
            brand, kelengkapan, isNego, whatsapp, location, condition
        } = req.body || {};

        if (files.length === 0) {
            return fail(400, 'Foto produk wajib diunggah minimal 1 foto!');
        }

        const cleanTitle = String(title || '').trim().replace(/\s+/g, ' ');
        if (!cleanTitle) {
            return fail(400, 'Judul barang wajib diisi.');
        }
        if (cleanTitle.length > MAX_TITLE_LENGTH) {
            return fail(400, `Judul barang maksimal ${MAX_TITLE_LENGTH} karakter.`);
        }

        const cleanWa = cleanWhatsapp(whatsapp);
        if (!WA_REGEX.test(cleanWa)) {
            return fail(400, WA_MESSAGE);
        }

        const [userRows] = await pool.query(
            'SELECT id, name, npm, prodi FROM users WHERE id = ? LIMIT 1',
            [req.userId]
        );
        const seller = userRows[0];
        if (!seller) {
            return fail(401, 'Akun tidak ditemukan. Silakan masuk kembali.');
        }

        const imagePaths = files.map((file) => `/uploads/${file.filename}`);
        const numericPrice = Number(String(price || 0).replace(/\D/g, '')) || 0;
        // Form mengirim teks "Bisa Nego" / "Harga Pas (Nett)"
        const isNegoFlag = /^(true|1|bisa nego)$/i.test(String(isNego || '').trim()) ? 1 : 0;

        const extraNotes = [
            brand ? `Brand: ${brand}` : '',
            kelengkapan ? `Kelengkapan: ${kelengkapan}` : ''
        ].filter(Boolean).join(' | ');
        const finalDescription = extraNotes
            ? `${description || ''}\n[${extraNotes}]`.trim()
            : (description || '');

        const [insertResult] = await pool.query(
            `INSERT INTO products (
                user_id, title, price, category, condition_status, location, is_nego,
                whatsapp, seller, seller_npm, prodi, description, image_url, images_json, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
            [
                seller.id,
                cleanTitle,
                numericPrice,
                category,
                condition || 'Kondisi baik',
                location || 'Kampus 1 UNJAYA',
                isNegoFlag,
                cleanWa,
                seller.name,
                seller.npm || null,
                seller.prodi || 'Sistem Informasi',
                finalDescription,
                imagePaths[0] || '',
                JSON.stringify(imagePaths)
            ]
        );

        const [rows] = await pool.query(
            'SELECT p.*, u.avatar_url AS seller_avatar FROM products p LEFT JOIN users u ON u.id = p.user_id WHERE p.id = ? LIMIT 1',
            [insertResult.insertId]
        );

        res.json({
            success: true,
            message: 'Produk berhasil diunggah ke KampusMarket!',
            product: rows[0] ? mapProductRow(rows[0]) : null
        });
    } catch (err) {
        console.error('Error Upload Produk:', err.message);
        fail(500, 'Gagal mengunggah produk: ' + err.message);
    }
});

// --- ENDPOINT API: AMBIL PRODUK BERANDA (hanya yang belum terjual) ---
app.get('/api/products', async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT p.*, u.avatar_url AS seller_avatar FROM products p LEFT JOIN users u ON u.id = p.user_id WHERE p.status = 'active' ORDER BY p.id DESC"
        );
        res.json({
            success: true,
            products: rows.map(mapProductRow)
        });
    } catch (err) {
        console.error('Error Ambil Produk:', err.message);
        res.status(500).json({
            success: false,
            message: 'Gagal memuat produk dari server.'
        });
    }
});

// --- ENDPOINT API: TANDAI TERJUAL / TERSEDIA LAGI (hanya pemilik) ---
app.patch('/api/products/:id/sold', authRequired, async (req, res) => {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId)) {
        return res.status(400).json({ success: false, message: 'ID barang tidak valid.' });
    }
    const markSold = !(req.body && (req.body.sold === false || req.body.sold === 'false'));

    try {
        const [rows] = await pool.query('SELECT id, user_id FROM products WHERE id = ? LIMIT 1', [productId]);
        if (!rows.length) {
            return res.status(404).json({ success: false, message: 'Barang tidak ditemukan.' });
        }
        if (Number(rows[0].user_id) !== req.userId) {
            return res.status(403).json({ success: false, message: 'Hanya pemilik barang yang boleh mengubah status ini.' });
        }
        await pool.query(
            'UPDATE products SET status = ?, sold_ms = ? WHERE id = ?',
            [markSold ? 'sold' : 'active', markSold ? Date.now() : null, productId]
        );
        res.json({
            success: true,
            status: markSold ? 'sold' : 'active',
            message: markSold ? 'Barang ditandai terjual.' : 'Barang tampil kembali di beranda.'
        });
    } catch (err) {
        console.error('Error Tandai Terjual:', err.message);
        res.status(500).json({ success: false, message: 'Gagal memperbarui status barang.' });
    }
});

// --- ENDPOINT API: HAPUS BARANG (hanya pemilik) ---
app.delete('/api/products/:id', authRequired, async (req, res) => {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId)) {
        return res.status(400).json({ success: false, message: 'ID barang tidak valid.' });
    }

    try {
        const [rows] = await pool.query(
            'SELECT id, user_id, image_url, images_json FROM products WHERE id = ? LIMIT 1',
            [productId]
        );
        if (!rows.length) {
            return res.status(404).json({ success: false, message: 'Barang tidak ditemukan.' });
        }
        if (Number(rows[0].user_id) !== req.userId) {
            return res.status(403).json({ success: false, message: 'Hanya pemilik barang yang boleh menghapusnya.' });
        }

        await pool.query('DELETE FROM products WHERE id = ?', [productId]);

        let images = [];
        try {
            const parsed = JSON.parse(rows[0].images_json || '[]');
            if (Array.isArray(parsed)) images = parsed;
        } catch {
        }
        if (rows[0].image_url) images.push(rows[0].image_url);
        removeUploadedFiles(images);

        res.json({ success: true, message: 'Barang berhasil dihapus.' });
    } catch (err) {
        console.error('Error Hapus Produk:', err.message);
        res.status(500).json({ success: false, message: 'Gagal menghapus barang.' });
    }
});

// --- ENDPOINT API: PROFIL PENJUAL (barang dijual + barang terjual) ---
app.get('/api/users/:id/profile', authRequired, async (req, res) => {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId)) {
        return res.status(400).json({ success: false, message: 'ID penjual tidak valid.' });
    }

    try {
        const [userRows] = await pool.query(
            'SELECT id, name, npm, prodi, whatsapp, avatar_url, created_at, last_seen_ms FROM users WHERE id = ? LIMIT 1',
            [userId]
        );
        const user = userRows[0];
        if (!user) {
            return res.status(404).json({ success: false, message: 'Profil penjual tidak ditemukan.' });
        }

        const [productRows] = await pool.query(
            'SELECT p.*, u.avatar_url AS seller_avatar FROM products p LEFT JOIN users u ON u.id = p.user_id WHERE p.user_id = ? ORDER BY p.id DESC',
            [userId]
        );
        const all = productRows.map(mapProductRow);
        const active = all.filter((item) => item.status !== 'sold');
        const sold = all
            .filter((item) => item.status === 'sold')
            .sort((a, b) => (b.soldAt || 0) - (a.soldAt || 0));

        const npm = String(user.npm || '');
        res.json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                prodi: user.prodi,
                fakultas: FAKULTAS_BY_CODE[Number(npm.charAt(3))] || '',
                angkatan: /^\d{2}/.test(npm) ? `20${npm.slice(0, 2)}` : '',
                whatsapp: user.whatsapp || '',
                avatarUrl: user.avatar_url || '',
                joinedAt: user.created_at,
                ...presenceOf(user.last_seen_ms)
            },
            active,
            sold
        });
    } catch (err) {
        console.error('Error Profil Penjual:', err.message);
        res.status(500).json({ success: false, message: 'Gagal memuat profil penjual.' });
    }
});

// ===== CHAT & STATUS ONLINE =====
const MESSAGE_SELECT = `SELECT m.*, p.title AS p_title, p.price AS p_price, p.image_url AS p_image, p.status AS p_status
    FROM messages m LEFT JOIN products p ON p.id = m.product_id`;

function mapMessage(row, myId) {
    let product = null;
    if (row.product_id) {
        product = row.p_title === null || row.p_title === undefined
            ? { id: row.product_id, deleted: true }
            : {
                id: row.product_id,
                title: row.p_title,
                price: Number(row.p_price) || 0,
                image: row.p_image || '',
                status: row.p_status || 'active'
            };
    }
    return {
        id: row.id,
        mine: Number(row.sender_id) === myId,
        body: row.body,
        createdAt: Number(row.created_ms),
        readAt: row.read_ms ? Number(row.read_ms) : null,
        product
    };
}

function mapPeer(row) {
    return {
        id: row.id,
        name: row.name,
        prodi: row.prodi,
        avatarUrl: row.avatar_url || '',
        ...presenceOf(row.last_seen_ms)
    };
}

async function countUnread(userId) {
    const [rows] = await pool.query(
        'SELECT COUNT(*) AS total FROM messages WHERE receiver_id = ? AND read_ms IS NULL',
        [userId]
    );
    return Number(rows[0]?.total) || 0;
}

// Denyut aktivitas: menandai pengguna online, sekaligus mengembalikan jumlah pesan belum dibaca.
app.post('/api/presence', authRequired, async (req, res) => {
    try {
        res.json({ success: true, unread: await countUnread(req.userId) });
    } catch (err) {
        console.error('presence:', err.message);
        res.status(500).json({ success: false, message: 'Gagal memperbarui status.' });
    }
});

// Daftar percakapan (satu baris per lawan bicara)
app.get('/api/chats', authRequired, async (req, res) => {
    const me = req.userId;
    try {
        const [lastRows] = await pool.query(
            `${MESSAGE_SELECT}
             WHERE m.id IN (
                SELECT MAX(id) FROM messages
                WHERE sender_id = ? OR receiver_id = ?
                GROUP BY IF(sender_id = ?, receiver_id, sender_id)
             )
             ORDER BY m.id DESC`,
            [me, me, me]
        );

        const peerIds = lastRows.map((row) => (Number(row.sender_id) === me ? row.receiver_id : row.sender_id));
        let peers = new Map();
        if (peerIds.length) {
            const [peerRows] = await pool.query(
                'SELECT id, name, prodi, avatar_url, last_seen_ms FROM users WHERE id IN (?)',
                [peerIds]
            );
            peers = new Map(peerRows.map((row) => [Number(row.id), mapPeer(row)]));
        }

        const [unreadRows] = await pool.query(
            'SELECT sender_id, COUNT(*) AS total FROM messages WHERE receiver_id = ? AND read_ms IS NULL GROUP BY sender_id',
            [me]
        );
        const unreadBySender = new Map(unreadRows.map((row) => [Number(row.sender_id), Number(row.total)]));

        const conversations = lastRows
            .map((row) => {
                const peerId = Number(row.sender_id) === me ? Number(row.receiver_id) : Number(row.sender_id);
                const peer = peers.get(peerId);
                if (!peer) return null;
                return { peer, last: mapMessage(row, me), unread: unreadBySender.get(peerId) || 0 };
            })
            .filter(Boolean);

        res.json({
            success: true,
            conversations,
            unreadTotal: conversations.reduce((sum, item) => sum + item.unread, 0)
        });
    } catch (err) {
        console.error('Error Daftar Chat:', err.message);
        res.status(500).json({ success: false, message: 'Gagal memuat daftar chat.' });
    }
});

// Isi percakapan dengan satu pengguna + status online lawan bicara.
// markRead=1 dikirim hanya saat ruang chat benar-benar sedang dilihat.
app.get('/api/chats/:userId/messages', authRequired, async (req, res) => {
    const me = req.userId;
    const peerId = Number(req.params.userId);
    if (!Number.isInteger(peerId) || peerId === me) {
        return res.status(400).json({ success: false, message: 'Lawan bicara tidak valid.' });
    }

    try {
        const [peerRows] = await pool.query(
            'SELECT id, name, prodi, avatar_url, last_seen_ms FROM users WHERE id = ? LIMIT 1',
            [peerId]
        );
        if (!peerRows.length) {
            return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
        }

        if (req.query.markRead === '1') {
            await pool.query(
                'UPDATE messages SET read_ms = ? WHERE sender_id = ? AND receiver_id = ? AND read_ms IS NULL',
                [Date.now(), peerId, me]
            );
        }

        const [rows] = await pool.query(
            `${MESSAGE_SELECT}
             WHERE (m.sender_id = ? AND m.receiver_id = ?) OR (m.sender_id = ? AND m.receiver_id = ?)
             ORDER BY m.id DESC LIMIT 200`,
            [me, peerId, peerId, me]
        );

        res.json({
            success: true,
            peer: mapPeer(peerRows[0]),
            messages: rows.reverse().map((row) => mapMessage(row, me))
        });
    } catch (err) {
        console.error('Error Pesan Chat:', err.message);
        res.status(500).json({ success: false, message: 'Gagal memuat pesan.' });
    }
});

app.post('/api/chats/:userId/messages', authRequired, async (req, res) => {
    const me = req.userId;
    const peerId = Number(req.params.userId);
    const body = String((req.body && req.body.body) || '').trim();
    const rawProductId = req.body && req.body.productId;
    const productId = rawProductId !== undefined && rawProductId !== null && rawProductId !== '' ? Number(rawProductId) : null;

    if (!Number.isInteger(peerId) || peerId === me) {
        return res.status(400).json({ success: false, message: 'Lawan bicara tidak valid.' });
    }
    if (!body) {
        return res.status(400).json({ success: false, message: 'Pesan tidak boleh kosong.' });
    }
    if (body.length > MAX_MESSAGE_LENGTH) {
        return res.status(400).json({ success: false, message: `Pesan maksimal ${MAX_MESSAGE_LENGTH} karakter.` });
    }
    if (productId !== null && !Number.isInteger(productId)) {
        return res.status(400).json({ success: false, message: 'ID barang tidak valid.' });
    }

    try {
        const [peerRows] = await pool.query('SELECT id FROM users WHERE id = ? LIMIT 1', [peerId]);
        if (!peerRows.length) {
            return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
        }

        const now = Date.now();
        const [result] = await pool.query(
            'INSERT INTO messages (sender_id, receiver_id, product_id, body, created_ms) VALUES (?, ?, ?, ?, ?)',
            [me, peerId, productId, body, now]
        );
        const [rows] = await pool.query(`${MESSAGE_SELECT} WHERE m.id = ? LIMIT 1`, [result.insertId]);
        res.json({ success: true, message: mapMessage(rows[0], me) });
    } catch (err) {
        console.error('Error Kirim Pesan:', err.message);
        res.status(500).json({ success: false, message: 'Gagal mengirim pesan.' });
    }
});

// Error handler Multer / JSON agar tidak menjatuhkan server
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError || /gambar/i.test(err.message || '')) {
        return res.status(400).json({ success: false, message: err.message });
    }
    return next(err);
});

// --- SAJIKAN FRONTEND JIKA FOLDER DIST ADA ---
const frontendDistDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(frontendDistDir)) {
    app.use(express.static(frontendDistDir));
    app.get('*', (req, res) => {
        res.sendFile(path.join(frontendDistDir, 'index.html'));
    });
}

const PORT = Number(process.env.PORT || 5000);
app.listen(PORT, () => {
    console.log(`SUKSES! Server Backend berjalan di http://localhost:${PORT}`);
});