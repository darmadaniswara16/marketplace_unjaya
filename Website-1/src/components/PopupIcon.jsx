// Ikon pop-up & notifikasi: dipilih sesuai isi pesan.
const PATHS = {
  logout: 'M20 10H12v28h8M22 24h18M33 17l7 7-7 7',
  trash: 'M10 13h28M19 13V9h10v4M14 13l2 26h16l2-26M21 20v12M27 20v12',
  deal: 'M9 9h14l17 17-14 14L9 23zM17 17h.5M21 27l4 4 7-8',
  store: 'M9 20v20h30V20M6 20l5-11h26l5 11M6 20q3 6 9 0 3 6 9 0 3 6 9 0 6 6 9 0M20 40V29h8v11',
  flag: 'M12 42V8M12 10h24l-6 8 6 8H12',
  camera: 'M7 16h9l3-5h10l3 5h9v23H7zM24 21a6.5 6.5 0 1 0 .1 0',
  price: 'M8 14h32v20H8zM24 19a5 5 0 1 0 .1 0M13 24h1M34 24h1',
  chat: 'M8 10h32v23H21l-9 7v-7H8zM16 21h.5M24 21h.5M32 21h.5',
  lock: 'M15 22v-6a9 9 0 0 1 18 0v6M10 22h28v19H10zM24 29v5',
  mail: 'M7 12h34v25H7zM8 14l16 13 16-13',
  idcard: 'M6 11h36v27H6zM15 19a4 4 0 1 0 .1 0M10 32q5-8 11 0M26 21h11M26 29h8',
  form: 'M11 7h19l8 8v26H11zM29 7v9h9M17 24h14M17 32h9',
  cart: 'M6 9h6l5 21h19l5-15H14M20 38h.5M34 38h.5',
  welcome: 'M4 19l20-9 20 9-20 9zM13 24v10q11 9 22 0V24M42 20v13',
  send: 'M6 23l36-15-12 33-8-13zM22 28l20-20',
  restock: 'M7 15l17-8 17 8v18l-17 8-17-8zM7 15l17 8 17-8M24 23v18',
  search: 'M21 8a13 13 0 1 0 .1 0M31 31l10 10',
  offline: 'M8 18q16-13 32 0M14 26q10-8 20 0M24 36h.5M8 8l32 32',
  success: 'M10 25l9 9 19-20',
  warning: 'M24 7l19 33H5zM24 19v10M24 34h.5',
  error: 'M14 14l20 20M34 14L14 34',
  info: 'M24 21v17M24 11h.5'
};
const TONES = {
  emerald: ['#34d399', '#047857'], blue: ['#60a5fa', '#1e40af'], gold: ['#fbd96a', '#c48a12'], red: ['#fb7185', '#be123c']
};
const RULES = [
  [/keluar/, 'logout', 'blue'], [/hapus/, 'trash', 'red'], [/terjual/, 'deal', 'emerald'], [/tersedia lagi|tampilkan lagi/, 'restock', 'emerald'],
  [/terkirim/, 'send', 'blue'], [/tayang/, 'store', 'emerald'], [/lapor/, 'flag', 'red'], [/foto/, 'camera', 'blue'], [/harga/, 'price', 'gold'],
  [/keranjang/, 'cart', 'emerald'], [/koneksi|jaringan|server|offline/, 'offline', 'red'], [/sandi|password/, 'lock', 'blue'],
  [/email|kode|otp/, 'mail', 'blue'], [/whatsapp|nomor/, 'chat', 'emerald'], [/npm|civitas/, 'idcard', 'blue'],
  [/masuk|daftar|selamat|akun|login/, 'welcome', 'emerald'], [/lengkapi|kelengkapan|judul|detail|data|nama/, 'form', 'gold'], [/tidak ditemukan|cari/, 'search', 'blue']
];

export function pickIcon({ title = '', badge = '', type, danger }) {
  for (const text of [title, badge]) {
    const hit = RULES.find(([re]) => re.test(text.toLowerCase()));
    if (hit) return { name: hit[1], tone: type === 'error' || danger ? 'red' : hit[2] };
  }
  if (danger || type === 'error') return { name: 'error', tone: 'red' };
  if (type === 'success') return { name: 'success', tone: 'emerald' };
  if (type === 'warning') return { name: 'warning', tone: 'gold' };
  return { name: 'info', tone: 'blue' };
}

export default function PopupIcon({ size = 84, ...meta }) {
  const { name, tone } = pickIcon(meta);
  const [from, to] = TONES[tone];
  return (
    <span className={`lp-pi${size < 50 ? ' is-small' : ''}`} style={{ width: size, height: size, '--a': from, '--b': to }} aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[name]} /></svg>
    </span>
  );
}
