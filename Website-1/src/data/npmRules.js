// Aturan NPM resmi UNJAYA (disamakan dengan validasi di backend/server.js).
// Format NPM 9 digit:  YY J F PP NNN
//   YY  = 2 digit tahun angkatan (25 -> 2025)
//   J   = jenjang  (1 = D-3, 2 = S-1, 3 = Profesi)
//   F   = fakultas (1 = FTTI, 2 = FKes, 3 = FES)
//   PP  = kode prodi (2 digit)
//   NNN = nomor urut (001 - 999)

export const FAKULTAS_PRODI = {
    'Fakultas Teknik dan Teknologi Informasi (FTTI)': [
        'Sistem Informasi (S-1)',
        'Informatika (S-1)',
        'Teknologi Informasi (S-1)',
        'Teknik Industri (S-1)'
    ],
    'Fakultas Kesehatan (FKes)': [
        'Keperawatan (S-1)',
        'Kebidanan (D-3)',
        'Farmasi (S-1)',
        'Rekam Medis (D-3)',
        'Profesi Ners',
        'Profesi Bidan',
        'Profesi Apoteker',
        'Teknologi Bank Darah (D-3)'
    ],
    'Fakultas Ekonomi dan Sosial (FES)': [
        'Manajemen (S-1)',
        'Akuntansi (S-1)',
        'Psikologi (S-1)',
        'Hukum (S-1)'
    ]
};

export const ANGKATAN_OPTIONS = ['2026', '2025', '2024', '2023', '2022'];

// Kode NPM tiap prodi: jenjang + fakultas + kode prodi.
const PRODI_CODES = {
    'Fakultas Teknik dan Teknologi Informasi (FTTI)': {
        'Informatika (S-1)': '2102',
        'Sistem Informasi (S-1)': '2103',
        'Teknologi Informasi (S-1)': '2104',
        'Teknik Industri (S-1)': '2105'
    },
    'Fakultas Kesehatan (FKes)': {
        'Keperawatan (S-1)': '2201',
        'Kebidanan (D-3)': '1202',
        'Profesi Ners': '3203',
        'Rekam Medis (D-3)': '1204',
        'Farmasi (S-1)': '2205',
        'Teknologi Bank Darah (D-3)': '1206',
        'Profesi Bidan': '3207',
        'Profesi Apoteker': '3208'
    },
    'Fakultas Ekonomi dan Sosial (FES)': {
        'Akuntansi (S-1)': '2301',
        'Hukum (S-1)': '2302',
        'Psikologi (S-1)': '2303',
        'Manajemen (S-1)': '2304'
    }
};

export const NPM_PATTERN = /^\d{2}(210[2-5]|220[1-8]|320[3789]|120[246]|230[1-4])(?!000)\d{3}$/;

// Baca angkatan, fakultas, dan prodi dari sebuah NPM. Mengembalikan null bila tidak dikenali.
export function parseNpm(npm) {
    const clean = String(npm || '').trim();
    if (!NPM_PATTERN.test(clean)) return null;
    const code = clean.substring(2, 6);
    for (const [faculty, prodis] of Object.entries(PRODI_CODES)) {
        for (const [prodi, prodiCode] of Object.entries(prodis)) {
            if (prodiCode === code) {
                return { angkatan: `20${clean.substring(0, 2)}`, faculty, prodi };
            }
        }
    }
    return null;
}

// Validasi NPM terhadap pilihan angkatan, fakultas, dan prodi. Mengembalikan pesan galat atau '' bila sesuai.
export function validateNpmAcademic({ npm, angkatan, faculty, prodi }) {
    const clean = String(npm || '').trim();
    if (!/^\d{9}$/.test(clean)) return 'NPM UNJAYA terdiri dari 9 digit angka.';
    const info = parseNpm(clean);
    if (!info) return 'Format NPM tidak valid sesuai standar resmi UNJAYA.';
    if (info.angkatan !== String(angkatan || '').trim()) {
        return `Angkatan pada NPM (${info.angkatan}) tidak sesuai dengan angkatan yang kamu pilih (${angkatan}).`;
    }
    if (info.faculty !== faculty) {
        return `NPM ini terdaftar untuk ${info.faculty}, bukan ${faculty}.`;
    }
    if (info.prodi !== prodi) {
        return `Kode prodi pada NPM menunjukkan ${info.prodi}, bukan ${prodi}.`;
    }
    return '';
}
