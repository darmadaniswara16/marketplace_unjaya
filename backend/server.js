const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const mysql = require('mysql2/promise');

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

// folder 'uploads' ada dan bisa diakses publik oleh frontend
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}
app.use('/uploads', express.static(uploadDir));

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
        } else {
            cb(new Error('Hanya file gambar (JPG, JPEG, PNG, WEBP) yang diizinkan!'));
        }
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
        createdAt: row.created_at
    };
}

// --- ENDPOINT API: LOGIN ---
// ===== LUPA KATA SANDI (kode dikirim lewat Gmail) =====
try { process.loadEnvFile(path.join(__dirname, '.env')); } catch { /* .env opsional */ }
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const resetCodes = new Map();
const mailer = () => nodemailer.createTransport({ service: 'gmail', auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD } });
if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
    mailer().verify().then(() => console.log('Gmail siap mengirim kode lupa sandi.'), (error) => console.error('Gmail GAGAL terhubung:', error.message));
} else {
    console.warn('Lupa sandi belum aktif: isi GMAIL_USER dan GMAIL_APP_PASSWORD di backend/.env');
}

app.post('/api/forgot-password', async (req, res) => {
    const email = String(req.body.email || '').toLowerCase().trim();
    const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
    const reply = (status, success, message) => res.status(status).json({ success, message });
    if (!email.endsWith('@student.unjaya.ac.id')) return reply(400, false, 'Gunakan email @student.unjaya.ac.id.');
    if (!GMAIL_USER || !GMAIL_APP_PASSWORD) return reply(503, false, 'Pengiriman email belum diatur di server.');
    if (Date.now() - (resetCodes.get(email)?.sentAt || 0) < 60000) return reply(429, false, 'Tunggu 1 menit sebelum meminta kode lagi.');
    const sent = 'Jika email terdaftar, kode 6 digit sudah dikirim. Berlaku 10 menit.';
    try {
        const [rows] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
        const code = String(crypto.randomInt(100000, 1000000));
        resetCodes.set(email, { code, sentAt: Date.now(), tries: 0, valid: rows.length > 0 });
        if (rows.length) {
            await mailer()
                .sendMail({ from: `LanjutPakai <${GMAIL_USER}>`, to: email, subject: 'Kode reset kata sandi LanjutPakai', text: `Kode verifikasi kamu: ${code}
Berlaku 10 menit. Abaikan jika kamu tidak memintanya.` });
        }
        reply(200, true, sent);
    } catch (error) {
        console.error('forgot-password:', error.message);
        resetCodes.delete(email);
        reply(500, false, 'Email gagal dikirim. Coba lagi.');
    }
});

app.post('/api/reset-password', async (req, res) => {
    const email = String(req.body.email || '').toLowerCase().trim();
    const { code, password } = req.body;
    const reply = (status, success, message) => res.status(status).json({ success, message });
    const entry = resetCodes.get(email);
    if (!entry || Date.now() - entry.sentAt > 600000 || entry.tries >= 5) return reply(400, false, 'Kode kedaluwarsa. Minta kode baru.');
    entry.tries += 1;
    if (!entry.valid || entry.code !== String(code)) return reply(400, false, 'Kode salah.');
    if (String(password || '').length < 6) return reply(400, false, 'Kata sandi minimal 6 karakter.');
    try {
        await pool.query('UPDATE users SET password_hash = ? WHERE email = ?', [await bcrypt.hash(password, 10), email]);
        resetCodes.delete(email);
        reply(200, true, 'Silakan masuk dengan kata sandi barumu.');
    } catch (error) {
        console.error('reset-password:', error.message);
        reply(500, false, 'Gagal menyimpan kata sandi.');
    }
});

pool.query('ALTER TABLE users ADD COLUMN avatar_url MEDIUMTEXT NULL').catch(() => { /* kolom sudah ada */ });

app.put('/api/profile', async (req, res) => {
    const text = (value) => String(value || '').trim();
    const email = text(req.body.email).toLowerCase();
    const changes = { name: text(req.body.name), prodi: text(req.body.prodi), whatsapp: text(req.body.whatsapp) };
    const fail = (status, message) => res.status(status).json({ success: false, message });
    if (changes.name.length < 3 || !changes.prodi || !/^(0|62|\+62)8\d{7,12}$/.test(changes.whatsapp)) return fail(400, 'Periksa nama, prodi, dan nomor WhatsApp.');
    try {
        const [rows] = await pool.query('SELECT id, password_hash FROM users WHERE email = ? LIMIT 1', [email]);
        if (!rows.length || !(await bcrypt.compare(String(req.body.password || ''), rows[0].password_hash))) return fail(401, 'Kata sandi salah.');
        await pool.query('UPDATE users SET name = ?, prodi = ?, whatsapp = ? WHERE email = ?', [changes.name, changes.prodi, changes.whatsapp, email]);
        // iklan lama ikut memakai nama dan kontak terbaru, supaya tetap dikenali sebagai milikmu
        await pool.query('UPDATE products SET seller = ?, prodi = ?, whatsapp = ? WHERE user_id = ?', [changes.name, changes.prodi, changes.whatsapp, rows[0].id]);
        const avatar = String(req.body.avatarUrl || '');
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

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validasi ketat domain saat login
        if (!email || !email.toLowerCase().endsWith('@student.unjaya.ac.id')) {
            return res.status(400).json({
                success: false,
                message: 'Akses Ditolak: Login khusus menggunakan email @student.unjaya.ac.id'
            });
        }

        const cleanEmail = email.toLowerCase().trim();
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [cleanEmail]);
        const user = rows[0];

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Email kampus tidak ditemukan atau belum terdaftar!'
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Kata sandi salah!'
            });
        }

        res.json({
            success: true,
            message: 'Login berhasil!',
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
        const { npm, name, fakultas, prodi, angkatan, whatsapp, email, password } = req.body;
        const cleanNpm = npm ? npm.trim() : '';

        // 1. Validasi Regex Format 9 Digit NPM Unjaya
        const unjayaNpmRegex = /^\d{2}(210[2-5]|220[1-8]|320[3789]|120[246]|230[1-4])(?!000)\d{3}$/;
        if (!unjayaNpmRegex.test(cleanNpm)) {
            return res.status(400).json({
                success: false,
                message: 'Format NPM tidak valid sesuai standar resmi Unjaya.'
            });
        }

        // 2. Validasi Domain & Sinkronisasi Email
        if (!email || !email.toLowerCase().endsWith('@student.unjaya.ac.id')) {
            return res.status(400).json({
                success: false,
                message: 'Pendaftaran wajib menggunakan email resmi @student.unjaya.ac.id'
            });
        }

        const emailPrefix = email.split('@')[0];
        if (emailPrefix !== cleanNpm) {
            return res.status(400).json({
                success: false,
                message: 'Nama email depan harus sama persis dengan NPM!'
            });
        }

        // 3. Ekstraksi Komponen dari 9 Digit NPM
        const npmYear = '20' + cleanNpm.substring(0, 2);     // 2 digit awal (Tahun Angkatan)
        const kodeJenjang = cleanNpm.substring(2, 3);        // Digit ke-3 (Jenjang: 1=D3, 2=S1, 3=Profesi)
        const kodeFakultas = cleanNpm.substring(3, 4);       // Digit ke-4 (Fakultas: 1=FTTI, 2=FKES, 3=FES)
        const kodeProdi = cleanNpm.substring(4, 6);          // Digit 5-6 (Kode Prodi)

        // Validasi Tahun Angkatan
        if (npmYear !== (angkatan || '').trim()) {
            return res.status(400).json({
                success: false,
                message: `Validasi Gagal: Tahun angkatan pada NPM (${npmYear}) tidak cocok dengan pilihan form (${angkatan})!`
            });
        }

        // 4. Validasi Ketat Berdasarkan Tabel Resmi UNJAYA
        const fakultasStr = fakultas || '';
        const prodiStr = prodi || '';

        // Validasi jenjang (digit ke-3) terhadap prodi yang dipilih
        const expectedJenjang = prodiStr.includes('Profesi') ? '3' : prodiStr.includes('(D-3)') ? '1' : prodiStr.includes('(S-1)') ? '2' : null;
        if (expectedJenjang && kodeJenjang !== expectedJenjang) {
            return res.status(400).json({ success: false, message: `Jenjang pada NPM tidak cocok dengan program studi ${prodiStr}!` });
        }

        if (fakultasStr.includes('Teknik dan Teknologi Informasi')) {
            if (kodeFakultas !== '1') {
                return res.status(400).json({ success: false, message: 'NPM ini bukan milik Fakultas FTTI!' });
            }
            if (prodiStr.includes('Informatika') && kodeProdi !== '02') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Informatika (S-1)!' });
            }
            if (prodiStr.includes('Sistem Informasi') && kodeProdi !== '03') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Sistem Informasi (S-1)!' });
            }
            if (prodiStr.includes('Teknologi Informasi') && kodeProdi !== '04') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Teknologi Informasi (S-1)!' });
            }
            if (prodiStr.includes('Teknik Industri') && kodeProdi !== '05') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Teknik Industri (S-1)!' });
            }
        } else if (fakultasStr.includes('Kesehatan')) {
            if (kodeFakultas !== '2') {
                return res.status(400).json({ success: false, message: 'NPM ini bukan milik Fakultas Kesehatan (FKES)!' });
            }
            if (prodiStr.includes('Keperawatan') && !prodiStr.includes('Profesi') && kodeProdi !== '01') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Keperawatan (S-1)!' });
            }
            if (prodiStr.includes('Kebidanan') && prodiStr.includes('D-3') && kodeProdi !== '02') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Kebidanan (D-3)!' });
            }
            if (prodiStr.includes('Profesi Ners') && kodeProdi !== '03') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Pendidikan Profesi Ners!' });
            }
            if (prodiStr.includes('Rekam Medis') && kodeProdi !== '04') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Rekam Medis & Info Kesehatan!' });
            }
            if (prodiStr.includes('Farmasi') && !prodiStr.includes('Apoteker') && kodeProdi !== '05') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Farmasi (S-1)!' });
            }
            if (prodiStr.includes('Teknologi Bank Darah') && kodeProdi !== '06') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Teknologi Bank Darah!' });
            }
            if (prodiStr.includes('Profesi Bidan') && kodeProdi !== '07') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Pendidikan Profesi Bidan!' });
            }
            if (prodiStr.includes('Profesi Apoteker') && kodeProdi !== '08') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Pendidikan Profesi Apoteker!' });
            }
        } else if (fakultasStr.includes('Ekonomi dan Sosial')) {
            if (kodeFakultas !== '3') {
                return res.status(400).json({ success: false, message: 'NPM ini bukan milik Fakultas Ekonomi dan Sosial (FES)!' });
            }
            if (prodiStr.includes('Akuntansi') && kodeProdi !== '01') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Akuntansi (S-1)!' });
            }
            if (prodiStr.includes('Hukum') && kodeProdi !== '02') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Hukum (S-1)!' });
            }
            if (prodiStr.includes('Psikologi') && kodeProdi !== '03') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Psikologi (S-1)!' });
            }
            if (prodiStr.includes('Manajemen') && kodeProdi !== '04') {
                return res.status(400).json({ success: false, message: 'Kode prodi pada NPM tidak cocok dengan Manajemen (S-1)!' });
            }
        }

        // 5. Cek Duplikasi di Database MySQL
        const cleanEmail = email.toLowerCase().trim();
        const [existingUsers] = await pool.query(
            'SELECT id FROM users WHERE npm = ? OR email = ? LIMIT 1',
            [cleanNpm, cleanEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'NPM atau Email kampus ini sudah terdaftar!'
            });
        }

        // 6. Simpan User Baru ke MySQL
        const hashedPassword = await bcrypt.hash(password, 10);
        const [insertResult] = await pool.query(
            `INSERT INTO users (npm, name, prodi, whatsapp, email, password_hash)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                cleanNpm,
                name,
                prodiStr || 'Sistem Informasi',
                whatsapp || null,
                cleanEmail,
                hashedPassword
            ]
        );

        const createdUser = {
            id: insertResult.insertId,
            npm: cleanNpm,
            name,
            fakultas: fakultasStr,
            prodi: prodiStr,
            angkatan: (angkatan || '').trim(),
            whatsapp,
            email: cleanEmail
        };

        res.json({
            success: true,
            message: 'Pendaftaran berhasil!',
            user: createdUser
        });
    } catch (err) {
        console.error('Error Register:', err.message);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
});

// --- ENDPOINT API: UPLOAD PRODUK BARU ---
app.post('/api/products', upload.array('images', 4), async (req, res) => {
    try {
        const {
            title,
            price,
            category,
            description,
            sellerNpm,
            seller,
            prodi,
            brand,
            kelengkapan,
            isNego,
            whatsapp,
            location,
            condition
        } = req.body;

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Foto produk wajib diunggah minimal 1 foto!'
            });
        }

        const imagePaths = req.files.map((file) => `/uploads/${file.filename}`);
        const numericPrice = Number(String(price || 0).replace(/\D/g, '')) || 0;
        const isNegoFlag = isNego === 'true' || isNego === true ? 1 : 0;

        // Gabungkan info tambahan ke deskripsi jika ada agar tidak hilang meski kolom terpisah belum dibuat
        const extraNotes = [
            brand ? `Brand: ${brand}` : '',
            kelengkapan ? `Kelengkapan: ${kelengkapan}` : ''
        ].filter(Boolean).join(' | ');
        const finalDescription = extraNotes
            ? `${description || ''}\n[${extraNotes}]`.trim()
            : (description || '');

        // Cari user_id jika sellerNpm cocok dengan akun di tabel users
        let matchedUserId = null;
        if (sellerNpm) {
            const [userRows] = await pool.query(
                'SELECT id FROM users WHERE npm = ? LIMIT 1',
                [String(sellerNpm).trim()]
            );
            if (userRows.length > 0) {
                matchedUserId = userRows[0].id;
            }
        }

        const [insertResult] = await pool.query(
            `INSERT INTO products (
                user_id, title, price, category, condition_status, location, is_nego,
                whatsapp, seller, seller_npm, prodi, description, image_url, images_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                matchedUserId,
                title,
                numericPrice,
                category,
                condition || 'Kondisi baik',
                location || 'Kampus 1 UNJAYA',
                isNegoFlag,
                whatsapp || '6281234567890',
                seller || 'Mahasiswa UNJAYA',
                sellerNpm || null,
                prodi || 'Sistem Informasi',
                finalDescription,
                imagePaths[0] || '',
                JSON.stringify(imagePaths)
            ]
        );

        const [rows] = await pool.query(
            'SELECT * FROM products WHERE id = ? LIMIT 1',
            [insertResult.insertId]
        );

        const savedProduct = rows[0] ? mapProductRow(rows[0]) : null;

        res.json({
            success: true,
            message: 'Produk berhasil diunggah ke KampusMarket!',
            product: savedProduct
        });
    } catch (err) {
        console.error('Error Upload Produk:', err.message);
        res.status(500).json({
            success: false,
            message: 'Gagal mengunggah produk: ' + err.message
        });
    }
});

// --- ENDPOINT API: AMBIL SEMUA PRODUK ---
app.get('/api/products', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT p.*, u.avatar_url AS seller_avatar FROM products p LEFT JOIN users u ON u.id = p.user_id ORDER BY p.id DESC');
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

// --- SAJIKAN FRONTEND JIKA FOLDER TERSEDIA ---
const frontendDir = path.join(__dirname, '../frontend');
if (fs.existsSync(frontendDir)) {
    app.use(express.static(frontendDir));
    app.get('/', (req, res) => {
        res.sendFile(path.join(frontendDir, 'index.html'));
    });
} else {
    app.get('/', (req, res) => {
        res.json({
            success: true,
            message: 'Server KampusMarket UNJAYA berjalan!'
        });
    });
}

// Jalankan Server di Port 5000
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`SUKSES!--> Server Backend berjalan di http://localhost:${PORT}`);
});