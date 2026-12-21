import EditProfile from './components/EditProfile';
import './desktop.css';
import './pages.css';
import './market.css';
import { Component, useState, useEffect, useRef } from 'react';
import ProductCatalog from './components/ProductCatalog';
import ProductDetailView from './components/ProductDetailView';
import AuthModal from './components/AuthModal';
import AddProductModal from './components/AddProductModal';
import InfoModal from './components/InfoModal';
import ChatModal from './components/ChatModal';
import SellerProfileView from './components/SellerProfileView';
import MyShopView from './components/MyShopView';
import { appendDemoMessage, demoAutoReply } from './utils/demoChat';
import { apiFetch, getStoredUser, SESSION_EXPIRED_EVENT } from './services/http';
import { isOwnerOf, isServerProduct } from './utils/helpers';
import { FeedbackProvider, useFeedback } from './components/FeedbackProvider';
import {
  IconGraduation,
  IconSearch,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconPlus,
  IconLogOut,
  IconUser,
  IconArrowLeft,
  IconArrowRight,
  IconShoppingCart,
  IconPackage,
  IconHome,
  IconLapak,
  IconSliders,
  IconMapPin,
  IconShieldCheck,
  IconHandshake,
  IconMessageCircle,
  IconX,
  IconCamera,
  IconCheck,
  getCategoryIcon
} from './components/Icons';

const DEFAULT_PRODUCTS = [
  {
    id: 'seed-1',
    title: 'Sweater Fleece Hangat Preloved',
    price: '25.000',
    category: 'Fashion',
    condition: 'Sangat Baik',
    images: [
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&auto=format&fit=crop&q=80',
    seller: 'Rizky Pratama',
    prodi: 'Informatika (S-1)',
    description: 'Jarang dipakai, bahan fleece tebal nyaman buat kuliah pagi atau malam.\nUkuran besar (Lebar 58 cm, Panjang 68 cm).',
    whatsapp: '6281234567890',
    views: 28,
    stock: 2,
    weight: '500g',
    location: 'Kampus 1 UNJAYA',
    isNego: true,
    dateAdded: 'Hari ini'
  },
  {
    id: 'seed-2',
    title: 'Buku Referensi Basis Data & Pemrograman',
    price: '45.000',
    category: 'Buku & Alat Tulis',
    condition: 'Sangat Baik',
    images: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80',
    seller: 'Nadia Kusuma',
    prodi: 'Sistem Informasi (S-1)',
    description: 'Halaman lengkap, tidak ada sobek, hanya sedikit stabilo ringan di beberapa bab. Cocok untuk mata kuliah semester awal.',
    whatsapp: '6281234567891',
    views: 42,
    stock: 2,
    weight: '650g',
    location: 'Kampus 1 UNJAYA',
    isNego: true,
    dateAdded: 'Kemarin'
  },
  {
    id: 'seed-3',
    title: 'Kipas Angin Meja Mini Portable USB',
    price: '35.000',
    category: 'Perlengkapan Kost',
    condition: 'Sangat Baik',
    images: [
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format&fit=crop&q=80',
    seller: 'Aulia Rahma',
    prodi: 'Akuntansi (S-1)',
    description: '3 mode kecepatan angin, baterai awet untuk nugas di kamar kost atau perpustakaan. Kabel charger disertakan.',
    whatsapp: '6281234567892',
    views: 36,
    stock: 2,
    weight: '400g',
    location: 'Kampus 2 UNJAYA',
    isNego: true,
    dateAdded: '2 hari lalu'
  },
  {
    id: 'seed-4',
    title: 'Laptop Second Mulus Siap Kuliah & Tugas',
    price: '2.650.000',
    category: 'Elektronik',
    condition: 'Sangat Baik',
    images: [
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&auto=format&fit=crop&q=80',
    seller: 'Dimas Saputra',
    prodi: 'Teknologi Informasi (S-1)',
    description: 'Layar jernih, keyboard normal semua, baterai tahan sekitar 3-4 jam pemakaian kuliah dan office. Lengkap dengan charger.',
    whatsapp: '6281234567893',
    views: 64,
    stock: 1,
    weight: '1700g',
    location: 'Kampus 1 UNJAYA',
    isNego: true,
    dateAdded: '2 hari lalu'
  },
  {
    id: 'seed-5',
    title: 'Lampu Belajar LED Meja Kerja / Kost',
    price: '40.000',
    category: 'Perabot Kost',
    condition: 'Sangat Baik',
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80',
    seller: 'Fajar Nugroho',
    prodi: 'Manajemen (S-1)',
    description: 'Cahaya terang nyaman di mata saat belajar malam atau bikin laporan. Leher fleksibel bisa ditekuk.',
    whatsapp: '6281234567894',
    views: 22,
    stock: 2,
    weight: '550g',
    location: 'Kampus 1 UNJAYA',
    isNego: true,
    dateAdded: '3 hari lalu'
  },
  {
    id: 'seed-6',
    title: 'Mouse Wireless Silent Click + Deskpad',
    price: '55.000',
    category: 'Aksesoris & Gadget',
    condition: 'Sangat Baik',
    images: [
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&auto=format&fit=crop&q=80',
    seller: 'Siti Zahra',
    prodi: 'Informatika (S-1)',
    description: 'Klik senyap tidak berisik di ruang kelas atau perpus, koneksi responsif dengan USB receiver.',
    whatsapp: '6281234567895',
    views: 31,
    stock: 2,
    weight: '200g',
    location: 'Kampus 1 UNJAYA',
    isNego: false,
    dateAdded: '3 hari lalu'
  },
  {
    id: 'seed-7',
    title: 'Mug Keramik & Set Gelas Santai Kost',
    price: '25.000',
    category: 'Dapur & Peralatan Makan',
    condition: 'Sangat Baik',
    images: [
      'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&auto=format&fit=crop&q=80',
    seller: 'Bagas Wijaya',
    prodi: 'Keperawatan (S-1)',
    description: 'Mug keramik tebal untuk ngopi atau ngeteh saat ngerjain tugas. Bersih dan terawat.',
    whatsapp: '6281234567896',
    views: 19,
    stock: 3,
    weight: '450g',
    location: 'Kampus 2 UNJAYA',
    isNego: true,
    dateAdded: '4 hari lalu'
  },
  {
    id: 'seed-8',
    title: 'Ransel Kanvas Kuliah Muat Laptop 15 Inch',
    price: '75.000',
    category: 'Fashion',
    condition: 'Baik (Ada Minus Pemakaian)',
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
    seller: 'Dewi Anggraini',
    prodi: 'Teknik Industri (S-1)',
    description: 'Jahitan kuat, resleting lancar, slot laptop empuk. Pas buat bawa laptop, binder, dan botol minum ke kampus.',
    whatsapp: '6281234567897',
    views: 47,
    stock: 1,
    weight: '750g',
    location: 'Kampus 1 UNJAYA',
    isNego: true,
    dateAdded: '5 hari lalu'
  },
  {
    id: 'seed-9',
    title: 'Headphone Wireless Over-Ear Preloved',
    price: '145.000',
    category: 'Aksesoris & Gadget',
    condition: 'Sangat Baik',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    seller: 'Ilham Ramadhan',
    prodi: 'Sistem Informasi (S-1)',
    description: 'Bantalan earcup masih empuk dan bersih, suara jernih buat dengerin materi atau musik saat fokus belajar.',
    whatsapp: '6281234567898',
    views: 53,
    stock: 1,
    weight: '380g',
    location: 'Kampus 1 UNJAYA',
    isNego: true,
    dateAdded: '5 hari lalu'
  },
  {
    id: 'seed-10',
    title: 'Kamera Pocket Digital Preloved Hobi & Dokumentasi',
    price: '420.000',
    category: 'Hobi & Koleksi',
    condition: 'Sangat Baik',
    images: [
      'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80',
    seller: 'Maya Puspita',
    prodi: 'Psikologi (S-1)',
    description: 'Berfungsi normal, lensa bersih tanpa jamur, cocok untuk dokumentasi kegiatan UKM atau jalan santai.',
    whatsapp: '6281234567899',
    views: 59,
    stock: 1,
    weight: '320g',
    location: 'Kampus 2 UNJAYA',
    isNego: true,
    dateAdded: '6 hari lalu'
  },
  {
    id: 'seed-11',
    title: 'Sepatu Sneakers Kasual Kuliah Ukuran 41',
    price: '110.000',
    category: 'Fashion',
    condition: 'Baik (Ada Minus Pemakaian)',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
    seller: 'Yoga Pratama',
    prodi: 'Hukum (S-1)',
    description: 'Sol masih tebal dan nyaman dipakai jalan kaki antar gedung. Sudah dicuci bersih siap pakai.',
    whatsapp: '6281234567800',
    views: 38,
    stock: 1,
    weight: '850g',
    location: 'Kampus 1 UNJAYA',
    isNego: true,
    dateAdded: '6 hari lalu'
  },
  {
    id: 'seed-12',
    title: 'Paket Buku Catatan & Jurnal Kuliah Estetik',
    price: '30.000',
    category: 'Buku & Alat Tulis',
    condition: 'Sangat Baik',
    images: [
      'https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&auto=format&fit=crop&q=80',
    seller: 'Salma Khoirunnisa',
    prodi: 'Farmasi (S-1)',
    description: 'Isi 3 buku catatan baru belum terpakai, kertas halus tidak tembus tinta pulpen.',
    whatsapp: '6281234567801',
    views: 27,
    stock: 4,
    weight: '420g',
    location: 'Kampus 2 UNJAYA',
    isNego: false,
    dateAdded: '1 minggu lalu'
  },
  {
    id: 'seed-13',
    title: 'Jam Meja Minimalis Kamar Kost',
    price: '32.000',
    category: 'Perlengkapan Kost',
    condition: 'Sangat Baik',
    images: [
      'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=800&auto=format&fit=crop&q=80',
    seller: 'Hendra Gunawan',
    prodi: 'Teknik Industri (S-1)',
    description: 'Desain simpel, jarum detik halus tidak berisik saat tidur malam di kamar kost.',
    whatsapp: '6281234567802',
    views: 21,
    stock: 2,
    weight: '280g',
    location: 'Kampus 1 UNJAYA',
    isNego: true,
    dateAdded: '1 minggu lalu'
  },
  {
    id: 'seed-14',
    title: 'Kursi Lipat Santai / Meja Belajar Portabel',
    price: '85.000',
    category: 'Perabot Kost',
    condition: 'Baik (Ada Minus Pemakaian)',
    images: [
      'https://images.unsplash.com/photo-1503602642458-232111445657?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1503602642458-232111445657?w=800&auto=format&fit=crop&q=80',
    seller: 'Tari Lestari',
    prodi: 'Kebidanan (S-1)',
    description: 'Kokoh dan mudah dilipat saat pindah kamar kost atau liburan semester.',
    whatsapp: '6281234567803',
    views: 34,
    stock: 1,
    weight: '1400g',
    location: 'Kampus 2 UNJAYA',
    isNego: true,
    dateAdded: '1 minggu lalu'
  },
  {
    id: 'seed-15',
    title: 'Botol Minum Tumbler Tahan Panas & Dingin',
    price: '38.000',
    category: 'Dapur & Peralatan Makan',
    condition: 'Sangat Baik',
    images: [
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80',
    seller: 'Kevin Sanjaya',
    prodi: 'Informatika (S-1)',
    description: 'Kapasitas 600 ml, tutup rapat anti bocor, praktis dibawa ke kelas seharian.',
    whatsapp: '6281234567804',
    views: 29,
    stock: 3,
    weight: '310g',
    location: 'Kampus 1 UNJAYA',
    isNego: true,
    dateAdded: '1 minggu lalu'
  },
  {
    id: 'seed-16',
    title: 'Keyboard Mechanical Compact Preloved',
    price: '165.000',
    category: 'Elektronik',
    condition: 'Sangat Baik',
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80'
    ],
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
    seller: 'Bima Sakti',
    prodi: 'Teknologi Informasi (S-1)',
    description: 'Semua tombol responsif, keycaps bersih, nyaman buat ngetik skripsi atau tugas coding.',
    whatsapp: '6281234567805',
    views: 49,
    stock: 1,
    weight: '680g',
    location: 'Kampus 1 UNJAYA',
    isNego: true,
    dateAdded: '2 minggu lalu'
  }
];

const CATEGORY_NAMES = [
  'Semua',
  'Buku & Alat Tulis',
  'Elektronik',
  'Aksesoris & Gadget',
  'Fashion',
  'Perlengkapan Kost',
  'Perabot Kost',
  'Dapur & Peralatan Makan',
  'Hobi & Koleksi'
];


function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return 'Selamat pagi';
  if (hour >= 11 && hour < 15) return 'Selamat siang';
  if (hour >= 15 && hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

function AppContent() {
  const isDarkMode = false;
  const { showToast, showPopup, showConfirm } = useFeedback();
  const getProductKey = (item) => String(item?._id || item?.id || '');
  const BLOCKED_PRODUCT_SIGNATURES = new Set([
    'buku::445000::cdvsdvsdd',
    'hil::88888::cdvsdvsdd',
    'buku::10000::mahasiswa unjaya',
    'kasasasas::50000::mahasiswa unjaya'
  ]);

  const isBlockedProduct = (item) => {
    const title = (item?.title || '').trim().toLowerCase();
    const price = String(item?.price || '').replace(/\D/g, '');
    const seller = (item?.seller || '').trim().toLowerCase();
    const email = (item?.sellerEmail || '').trim().toLowerCase();
    return (
      BLOCKED_PRODUCT_SIGNATURES.has(`${title}::${price}::${seller}`) ||
      BLOCKED_PRODUCT_SIGNATURES.has(`${title}::${price}::${email}`)
    );
  };

  const getProductSignature = (item) =>
    `${(item?.title || '').trim().toLowerCase()}::${String(item?.price || '').replace(/\D/g, '')}::${(item?.sellerEmail || item?.seller || '').trim().toLowerCase()}`;

  const [deletedProductIds, setDeletedProductIds] = useState(() => {
    try {
      const saved = localStorage.getItem('kampus_market_deleted_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [products, setProducts] = useState(() => {
    try {
      const savedDel = JSON.parse(localStorage.getItem('kampus_market_deleted_ids') || '[]');
      const delSet = new Set(savedDel.map(String));
      return DEFAULT_PRODUCTS.filter(
        (p) => !isBlockedProduct(p) && !delSet.has(getProductKey(p)) && !delSet.has(getProductSignature(p))
      );
    } catch {
      return DEFAULT_PRODUCTS;
    }
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [sortBy, setSortBy] = useState('terbaru');
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [isFeatureSortMenuOpen, setIsFeatureSortMenuOpen] = useState(false);
  const [isSellerMenuOpen, setIsSellerMenuOpen] = useState(false);
  const sortMenuRef = useRef(null);
  const featureSortMenuRef = useRef(null);
  const sellerMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutsideMenus = (event) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(event.target)) {
        setIsSortMenuOpen(false);
      }
      if (featureSortMenuRef.current && !featureSortMenuRef.current.contains(event.target)) {
        setIsFeatureSortMenuOpen(false);
      }
      if (sellerMenuRef.current && !sellerMenuRef.current.contains(event.target)) {
        setIsSellerMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutsideMenus);
    return () => document.removeEventListener('mousedown', handleClickOutsideMenus);
  }, []);
  const [memberTab, setMemberTab] = useState('semua');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isMobileView, setIsMobileView] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  );

  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const saved = localStorage.getItem('kampus_market_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatSeller, setChatSeller] = useState(null);
  const [chatUnread, setChatUnread] = useState(0);
  const [sellerProfile, setSellerProfile] = useState(null); // { userId | null, name }
  const [profileFrom, setProfileFrom] = useState(null);       // barang asal saat membuka profil
  const [productFromSeller, setProductFromSeller] = useState(null); // profil asal saat membuka barang

  const closeDetailViews = () => {
    setSelectedProduct(null);
    setSellerProfile(null);
    setProfileFrom(null);
    setProductFromSeller(null);
  };

  // ref: { userId, name } (userId kosong untuk penjual contoh yang belum punya akun) atau angka userId
  const openSellerProfile = (ref) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    const target = typeof ref === 'object' && ref !== null ? ref : { userId: ref };
    const hasId = target.userId !== undefined && target.userId !== null && target.userId !== '';
    setProfileFrom(selectedProduct || null);
    setProductFromSeller(null);
    setSelectedProduct(null);
    setSellerProfile({ userId: hasId ? Number(target.userId) : null, name: target.name || '' });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openManageShop = () => {
    closeDetailViews();
    setMemberTab('iklan_saya');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openChatWith = (info) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    setChatSeller(info);
    setIsChatOpen(true);
  };

  const openChatAboutProduct = (product) => openChatWith({
    ...(product.userId ? { userId: product.userId } : { demo: true }),
    name: product.seller,
    prodi: product.prodi,
    productId: product.id,
    productTitle: product.title,
    productPrice: Number(String(product.price || 0).replace(/\./g, '')) || 0,
    productImage: product.image,
    productCondition: product.condition,
    productLocation: product.location
  });
  const [productQna, setProductQna] = useState(() => {
    try {
      const saved = localStorage.getItem('km_product_qna');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('km_product_qna', JSON.stringify(productQna));
    } catch {}
  }, [productQna]);

  const handleAddProductQuestion = (product, questionText) => {
    const trimmed = String(questionText || '').trim();
    if (!product || !trimmed) return;
    if (isOwnerOf(product, currentUser)) {
      showToast({ type: 'info', title: 'Ini barangmu sendiri', message: 'Pertanyaan hanya bisa dikirim ke penjual lain.' });
      return;
    }
    const prodKey = String(product.id || product._id || product.title || 'default');
    const sellerName = product.seller || 'Mahasiswa UNJAYA';
    const newEntry = {
      id: Date.now(),
      productId: prodKey,
      productTitle: product.title || 'Barang Preloved',
      productPrice: product.price || 0,
      productImage: product.image || (Array.isArray(product.images) ? product.images[0] : ''),
      productCondition: product.condition || 'Sangat Baik',
      productLocation: product.location || 'Kampus 1 UNJAYA',
      sellerName,
      author: currentUser?.name || 'Mahasiswa UNJAYA',
      prodi: currentUser?.prodi || 'Mahasiswa Aktif',
      text: trimmed,
      date: 'Baru saja',
      timeLabel: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    setProductQna((prev) => ({
      ...prev,
      [prodKey]: [newEntry, ...(prev[prodKey] || [])]
    }));

    // Kirim juga sebagai pesan chat sungguhan ke penjual
    if (currentUser && product.userId) {
      apiFetch(`/api/chats/${product.userId}/messages`, {
        method: 'POST',
        json: { body: trimmed, productId: product.id }
      }).then(({ ok, data }) => {
        if (ok) {
          showToast({
            type: 'success',
            title: 'Pertanyaan terkirim',
            message: 'Penjual akan membalas lewat menu Chat.',
            actionLabel: 'Buka Chat',
            onAction: () => openChatAboutProduct(product)
          });
        } else if (data.code !== 'AUTH_REQUIRED') {
          showToast({ type: 'error', title: 'Pertanyaan belum terkirim', message: data.message || 'Coba lagi sebentar lagi.' });
        }
      });
    } else if (currentUser) {
      // Penjual contoh (belum punya akun): thread tersimpan di perangkat dengan balasan otomatis
      const seller = { name: product.seller || 'Mahasiswa UNJAYA', prodi: product.prodi };
      appendDemoMessage(seller, {
        mine: true,
        body: trimmed,
        product: {
          id: product.id,
          title: product.title,
          price: Number(String(product.price || 0).replace(/\./g, '')) || 0,
          image: product.image,
          status: 'active'
        }
      });
      setTimeout(() => {
        appendDemoMessage(seller, { mine: false, body: demoAutoReply(trimmed, product.condition, product.location) });
      }, 1300);
      showToast({
        type: 'success',
        title: 'Pertanyaan terkirim',
        message: `Pertanyaanmu masuk ke chat dengan ${seller.name}.`,
        actionLabel: 'Buka Chat',
        onAction: () => openChatAboutProduct(product)
      });
    }
  };
  const [pointerPos, setPointerPos] = useState({ x: 50, y: 28 });

  const handlePointerMove = (e) => {
    const x = Math.round((e.clientX / window.innerWidth) * 100);
    const y = Math.round((e.clientY / window.innerHeight) * 100);
    setPointerPos({ x, y });
  };
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const catalogRef = useRef(null);
  const categoryRailRef = useRef(null);
  const avatarInputRef = useRef(null);

  const formatProductFromBackend = (item) => {
    const rawImg = item.imageUrl || item.image || '';
    const fullImageUrl = (rawImg.startsWith('http') || rawImg.startsWith('data:'))
      ? rawImg
      : rawImg
        ? `http://localhost:5000${rawImg.startsWith('/') ? '' : '/'}${rawImg}`
        : 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80';

    const rawImages = Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : [item.image || item.imageUrl].filter(Boolean);

    const formattedImages = rawImages.map((img) =>
      (img.startsWith('http') || img.startsWith('data:'))
        ? img
        : `http://localhost:5000${img.startsWith('/') ? '' : '/'}${img}`
    );

    return {
      ...item,
      id: item._id || item.id || Date.now(),
      image: fullImageUrl,
      images: formattedImages.length > 0 ? formattedImages : [fullImageUrl],
      seller: item.seller || item.sellerNpm || 'Mahasiswa UNJAYA',
      prodi: item.prodi || 'Sistem Informasi',
      condition: item.condition || 'Sangat Baik',
      location: item.location || 'Kampus 1 UNJAYA',
      isNego: item.isNego !== undefined ? item.isNego : true,
      dateAdded: item.dateAdded || 'Baru saja',
      views: item.views || 14,
      stock: item.stock || 1,
      weight: item.weight || '500g'
    };
  };

  const fetchProducts = async () => {
    let latestDel = deletedProductIds;
    try {
      const fromStorage = JSON.parse(localStorage.getItem('kampus_market_deleted_ids') || '[]');
      if (Array.isArray(fromStorage)) latestDel = Array.from(new Set([...deletedProductIds, ...fromStorage]));
    } catch {}
    const delSet = new Set(latestDel.map(String));
    const isNotDeleted = (p) => !isBlockedProduct(p) && !delSet.has(getProductKey(p)) && !delSet.has(getProductSignature(p));
    try {
      const response = await fetch('http://localhost:5000/api/products');
      const data = await response.json();
      if (data.success && Array.isArray(data.products) && data.products.length > 0) {
        const backendItems = data.products
          .map(formatProductFromBackend)
          .filter(isNotDeleted);
        const existingTitles = new Set(backendItems.map((p) => (p.title || '').toLowerCase()));
        const extras = DEFAULT_PRODUCTS.filter(
          (p) => !existingTitles.has(p.title.toLowerCase()) && isNotDeleted(p)
        );
        setProducts([...backendItems, ...extras]);
      } else {
        setProducts(DEFAULT_PRODUCTS.filter(isNotDeleted));
      }
    } catch {
      setProducts(DEFAULT_PRODUCTS.filter(isNotDeleted));
    }
  };

  useEffect(() => {
    const handleResize = () => setIsMobileView(window.innerWidth <= 640);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (selectedProduct) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [selectedProduct]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('kampus_market_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  useEffect(() => {
    if (!currentUser && memberTab === 'tersimpan') setMemberTab('semua');
  }, [currentUser, memberTab]);

  const handleLoginSuccess = (userData) => {
    const savedAvatar = userData?.email ? localStorage.getItem(`kampus_market_avatar_${userData.email}`) : null;
    const enrichedUser = savedAvatar && !userData.avatarUrl ? { ...userData, avatarUrl: savedAvatar } : userData;
    setCurrentUser(enrichedUser);
    setMemberTab('semua');
    localStorage.setItem('kampus_market_user', JSON.stringify(enrichedUser));
  };

  const [isEditProfile, setIsEditProfile] = useState(false);
  const [isPillMenuOpen, setIsPillMenuOpen] = useState(false);
  const handleProfileSaved = (changes) => {
    const updated = { ...currentUser, ...changes };
    setCurrentUser(updated);
    localStorage.setItem('kampus_market_user', JSON.stringify(updated));
    if (changes.avatarUrl) localStorage.setItem(`kampus_market_avatar_${currentUser.email}`, changes.avatarUrl);
    setIsEditProfile(false);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;
    if (file.size > 2 * 1024 * 1024) {
      showPopup({
        type: 'warning',
        badge: 'Ukuran Foto',
        title: 'Foto Profil Terlalu Besar',
        message: 'Pilih foto profil dengan ukuran maksimal 2 MB agar unggahan lebih cepat.',
        confirmText: 'Pilih Foto Lain'
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const updatedUser = { ...currentUser, avatarUrl: dataUrl };
      setCurrentUser(updatedUser);
      localStorage.setItem('kampus_market_user', JSON.stringify(updatedUser));
      if (currentUser.email) {
        localStorage.setItem(`kampus_market_avatar_${currentUser.email}`, dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  // Denyut status online + jumlah pesan belum dibaca
  useEffect(() => {
    if (!currentUser?.token) return undefined;
    const beat = async () => {
      if (document.visibilityState !== 'visible') return;
      const { ok, data } = await apiFetch('/api/presence', { method: 'POST' });
      if (ok) setChatUnread(data.unread || 0);
    };
    beat();
    const timer = setInterval(beat, 30000);
    const onVisible = () => { if (document.visibilityState === 'visible') beat(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [currentUser?.token]);

  // Token habis / belum ada (sesi lama) -> minta masuk ulang
  useEffect(() => {
    const onExpired = () => {
      if (!getStoredUser()) return;
      setCurrentUser(null);
      localStorage.removeItem('kampus_market_user');
      setIsChatOpen(false);
      closeDetailViews();
      setIsAuthModalOpen(true);
      showToast({ type: 'info', title: 'Sesi berakhir', message: 'Silakan masuk kembali untuk melanjutkan.' });
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    if (currentUser?.id && !currentUser.token) onExpired();
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLogout = async () => {
    const confirmed = await showConfirm({
      badge: 'Sesi Mahasiswa',
      title: 'Keluar dari Akun?',
      message: 'Kamu perlu masuk kembali dengan NPM UNJAYA untuk mengelola lapak atau mengirim pesan ke penjual.',
      confirmText: 'Ya, Keluar',
      cancelText: 'Tetap Masuk',
      danger: true
    });
    if (!confirmed) return;
    setCurrentUser(null);
    setChatUnread(0);
    setMemberTab('semua');
    setIsUserMenuOpen(false);
    localStorage.removeItem('kampus_market_user');
    showToast({
      type: 'info',
      title: 'Kamu telah keluar dari akun',
      message: 'Sampai jumpa kembali di LanjutPakai UNJAYA!'
    });
  };

  const handleProductAdded = (newProductFromBackend) => {
    if (newProductFromBackend) {
      const enriched = {
        ...formatProductFromBackend(newProductFromBackend),
        seller: currentUser?.name || newProductFromBackend.seller || 'Mahasiswa UNJAYA',
        sellerEmail: currentUser?.email || '',
        prodi: currentUser?.prodi || newProductFromBackend.prodi || 'Sistem Informasi (S-1)'
      };
      setProducts((prev) => [enriched, ...prev]);
      setMemberTab('iklan_saya');
      setSelectedCategory('Semua');
      setSearchTerm('');
      closeDetailViews();
      setIsUserMenuOpen(false);
      showPopup({ type: 'success', badge: 'Penayangan berhasil',
        title: 'Produk berhasil ditayangkan!',
        message: `“${newProductFromBackend.title}” sudah masuk ke Jualanku.`,
        confirmText: 'Lihat Jualanku' });
    } else {
      fetchProducts();
    }
  };

  // Mengembalikan true jika berhasil. Barang di server dihapus lewat API (hanya pemilik yang diizinkan).
  const handleDeleteProduct = async (targetProductOrId) => {
    const targetObj = typeof targetProductOrId === 'object' && targetProductOrId !== null
      ? targetProductOrId
      : products.find((p) => String(p._id || p.id) === String(targetProductOrId));
    const idStr = typeof targetProductOrId === 'object' && targetProductOrId !== null
      ? getProductKey(targetProductOrId)
      : String(targetProductOrId);

    if (targetObj && isServerProduct(targetObj)) {
      const { ok, data } = await apiFetch(`/api/products/${encodeURIComponent(idStr)}`, { method: 'DELETE' });
      if (!ok) {
        if (data.code !== 'AUTH_REQUIRED') {
          showToast({ type: 'error', title: 'Gagal menghapus barang', message: data.message || 'Coba lagi sebentar lagi.' });
        }
        return false;
      }
      setProducts((prev) => prev.filter((p) => getProductKey(p) !== idStr));
      return true;
    }

    // Barang contoh / lokal: disembunyikan di perangkat ini saja
    const sigStr = targetObj ? getProductSignature(targetObj) : '';
    const keysToRemove = [idStr, sigStr].filter(Boolean);
    setDeletedProductIds((prev) => {
      const next = Array.from(new Set([...prev.map(String), ...keysToRemove]));
      try {
        localStorage.setItem('kampus_market_deleted_ids', JSON.stringify(next));
      } catch {}
      return next;
    });
    setProducts((prev) =>
      prev.filter((p) => {
        const k = getProductKey(p);
        const sg = getProductSignature(p);
        return (!idStr || k !== idStr) && (!sigStr || sg !== sigStr);
      })
    );
    return true;
  };

  // Tandai terjual (sold=true) -> hilang dari beranda tapi tampil di profil; sold=false -> tampil lagi.
  const handleMarkSold = async (product, sold = true) => {
    if (!isServerProduct(product)) {
      return sold ? handleDeleteProduct(product) : true;
    }
    const idStr = getProductKey(product);
    const { ok, data } = await apiFetch(`/api/products/${encodeURIComponent(idStr)}/sold`, {
      method: 'PATCH',
      json: { sold }
    });
    if (!ok) {
      if (data.code !== 'AUTH_REQUIRED') {
        showToast({ type: 'error', title: 'Gagal memperbarui status', message: data.message || 'Coba lagi sebentar lagi.' });
      }
      return false;
    }
    if (sold) {
      setProducts((prev) => prev.filter((p) => getProductKey(p) !== idStr));
    } else {
      fetchProducts();
    }
    return true;
  };

  // Keranjang hanya untuk akun yang sudah masuk: tamu diarahkan ke modal masuk.
  const promptLoginForCart = () => {
    setIsAuthModalOpen(true);
    showToast({
      type: 'info',
      title: 'Masuk akun dulu ya',
      message: 'Kamu perlu masuk dengan akun UNJAYA untuk memakai keranjang.'
    });
  };

  const handleToggleCartTab = () => {
    if (!currentUser) {
      promptLoginForCart();
      return;
    }
    closeDetailViews();
    setMemberTab((prev) => (prev === 'tersimpan' ? 'semua' : 'tersimpan'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleWishlist = (item) => {
    if (!currentUser) {
      promptLoginForCart();
      return;
    }
    const pid = String(item.id || item._id);
    const exists = wishlistIds.includes(pid);
    setWishlistIds((prev) => {
      const next = prev.includes(pid) ? prev.filter((id) => id !== pid) : [...prev, pid];
      localStorage.setItem('kampus_market_wishlist', JSON.stringify(next));
      return next;
    });
    showToast({
      type: exists ? 'info' : 'success',
      title: exists ? 'Dihapus dari Keranjang' : 'Masuk ke Keranjang!',
      message: exists
        ? `"${item.title}" dikeluarkan dari daftar keranjangmu.`
        : `"${item.title}" siap kamu cek atau negosiasikan dengan penjual.`,
      actionLabel: exists ? undefined : 'Lihat Keranjang',
      onAction: exists ? undefined : () => {
        closeDetailViews();
        setMemberTab('tersimpan');
        scrollToCatalog();
      }
    });
  };

  const theme = {
    bg: isDarkMode ? '#0b1913' : '#faf8f4',
    navBg: isDarkMode ? 'rgba(13, 30, 22, 0.90)' : 'rgba(255, 253, 249, 0.94)',
    surfaceBg: isDarkMode ? '#12261d' : '#ffffff',
    cardBg: isDarkMode ? '#183226' : '#f3efe6',
    border: isDarkMode ? 'rgba(255, 255, 255, 0.12)' : '#e6dfd1',
    navBorder: isDarkMode ? 'rgba(255, 255, 255, 0.10)' : '#e6dfd1',
    textMain: isDarkMode ? '#f8fafc' : '#1e293b',
    textMuted: isDarkMode ? '#a8bfb4' : '#64748b',
    accentGreen: isDarkMode ? '#5a9e7c' : '#256b4c',
    accentGold: isDarkMode ? '#fbbf24' : '#d97706',
    dropdownBg: isDarkMode ? '#12261d' : '#ffffff'
  };

  const parsePrice = (val) => Number(String(val || 0).replace(/\./g, '')) || 0;

  const isMyProduct = (item) => isOwnerOf(item, currentUser);

  const myProductsCount = currentUser ? products.filter(isMyProduct).length : 0;
  const savedProductsCount = !currentUser ? 0 : products.filter((p) => wishlistIds.includes(String(p.id || p._id))).length;

  const filteredProducts = products
    .filter((item) => {
      if (memberTab === 'tersimpan') {
        if (!currentUser || !wishlistIds.includes(String(item.id || item._id))) return false;
      }
      if (currentUser && memberTab === 'iklan_saya') {
        if (!isMyProduct(item)) return false;
      }

      const matchesSearch =
        (item.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.description || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'Semua' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'termurah') return parsePrice(a.price) - parsePrice(b.price);
      if (sortBy === 'termahal') return parsePrice(b.price) - parsePrice(a.price);
      return 0;
    });

  const getUserInitials = (user) => {
    const rawName = user?.name || user?.email?.split('@')[0] || 'M';
    return rawName
      .split(' ')
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  };

  const handleSellClick = () => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    setIsAddModalOpen(true);
  };

  const handleToggleJualanku = () => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    setMemberTab((prev) => (prev === 'iklan_saya' ? 'semua' : 'iklan_saya'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectFooterCategory = (cat) => {
    closeDetailViews();
    setMemberTab('semua');
    setSelectedCategory(cat);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const slideCategories = (direction) => {
    if (!categoryRailRef.current) return;
    categoryRailRef.current.scrollBy({
      left: direction === 'left' ? -260 : 260,
      behavior: 'smooth'
    });
  };

  return (
    <div
      onMouseMove={handlePointerMove}
      className={isDarkMode ? 'km-web-bg-dark' : 'km-web-bg-light'}
      style={{ width: '100%', color: theme.textMain, minHeight: '100vh', transition: 'color 0.3s ease' }}
    >
      {/* Cahaya Gradasi Interaktif Mengikuti Kursor */}
      <div
        className="km-pointer-glow"
        style={{
          background: isDarkMode
            ? `radial-gradient(620px circle at ${pointerPos.x}% ${pointerPos.y}%, rgba(90, 158, 124, 0.13), rgba(251, 191, 36, 0.05) 42%, transparent 72%)`
            : `radial-gradient(620px circle at ${pointerPos.x}% ${pointerPos.y}%, rgba(47, 125, 91, 0.12), rgba(251, 191, 36, 0.09) 42%, transparent 72%)`
        }}
      />

      {/* ================= NAVBAR ================= */}
      <nav
        className="km-sticky-navbar"
        style={{
          width: '100%',
          backgroundColor: theme.navBg,
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: `1px solid ${theme.navBorder}`,
          position: 'sticky',
          top: 0,
          zIndex: 1100
        }}
      >
        <div
          className="km-navbar-inner"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            maxWidth: '1440px',
            margin: '0 auto',
            padding: '11px 32px',
            gap: '16px'
          }}
        >
          {/* 1. Brand Logo */}
          <div
            className="km-nav-brand"
            onClick={() => {
              closeDetailViews();
              setSelectedCategory('Semua');
              setMemberTab('semua');
              setSearchTerm('');
            }}
            style={{ display: 'flex', alignItems: 'center', gap: '11px', cursor: 'pointer', flexShrink: 0 }}
          >
            <img
              src="/lp-logo.png"
              alt="Logo LanjutPakai"
              className="km-nav-logo-img"
              style={{ width: '46px', height: '46px', objectFit: 'contain' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.15 }}>
              <span className="font-display km-nav-brand-title lp-brand" style={{ fontSize: '19px', fontWeight: '800', color: '#ffffff', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
                Lanjut<span style={{ color: '#e3bc55' }}>Pakai</span>
              </span>
              <span className="km-nav-brand-badge lp-brand-sub" style={{
                marginTop: '2px',
                color: '#bfe0cc',
                fontSize: '9.5px',
                fontWeight: '800',
                letterSpacing: '0.07em',
                whiteSpace: 'nowrap'
              }}>
                UNJAYA MARKETPLACE
              </span>
            </div>
          </div>

          {/* 2. Search Bar + Ikon Keranjang Sebaris di Header */}
          <div
            className="km-nav-search-group"
            style={{
              display: 'flex',
              alignItems: 'center',
              flex: 1,
              maxWidth: '560px',
              minWidth: '180px',
              gap: '8px'
            }}
          >
            <div
              className="km-nav-search"
              style={{
                display: 'flex',
                alignItems: 'center',
                flex: 1,
                minWidth: 0,
                height: '40px',
                backgroundColor: theme.cardBg,
                border: `1px solid ${theme.border}`,
                borderRadius: '9999px',
                padding: '0 8px 0 15px'
              }}
            >
              <IconSearch size={16} />
              <input
                type="text"
                placeholder="Cari buku, baju, atau perlengkapan kos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  flex: 1,
                  minWidth: 0,
                  border: 'none',
                  background: 'transparent',
                  color: theme.textMain,
                  fontSize: '13.5px',
                  padding: '0 10px',
                  outline: 'none'
                }}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Hapus pencarian"
                  style={{
                    background: 'none', border: 'none', color: theme.textMuted,
                    cursor: 'pointer', display: 'flex', padding: '5px'
                  }}
                >
                  <IconX size={15} />
                </button>
              )}
            </div>

            {/* Ikon Keranjang Tunggal di Samping Pencarian */}
            <button
              type="button"
              onClick={handleToggleCartTab}
              title="Keranjang Belanja"
              aria-label="Keranjang Belanja"
              className="km-btn km-cart-subbar-btn"
              style={{
                height: '40px',
                padding: '0 12px',
                borderRadius: '9999px',
                backgroundColor: memberTab === 'tersimpan' ? '#2f7d5b' : theme.cardBg,
                color: memberTab === 'tersimpan' ? '#ffffff' : theme.textMain,
                border: `1px solid ${memberTab === 'tersimpan' ? '#2f7d5b' : theme.border}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: '700',
                flexShrink: 0
              }}
            >
              <IconShoppingCart size={17} />
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: '800',
                  padding: '1px 7px',
                  borderRadius: '9999px',
                  backgroundColor: memberTab === 'tersimpan'
                    ? 'rgba(255, 255, 255, 0.22)'
                    : (isDarkMode ? 'rgba(90, 158, 124, 0.18)' : '#ecfdf5'),
                  color: memberTab === 'tersimpan' ? '#ffffff' : theme.accentGreen
                }}
              >
                {savedProductsCount}
              </span>
            </button>
          </div>

          {/* 3. Right User Actions (Profil, Chat) */}
          <div className="km-nav-actions" style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>

            {/* Tombol / Menu Profil Akun Mahasiswa */}
            {currentUser ? (
              <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => (isMobileView ? setIsPillMenuOpen(!isPillMenuOpen) : setIsUserMenuOpen(!isUserMenuOpen))}
                  className="km-user-pill-btn"
                  style={{
                    backgroundColor: theme.cardBg,
                    border: `1px solid ${isUserMenuOpen ? theme.accentGreen : theme.border}`,
                    height: '38px',
                    padding: '0 12px 0 4px',
                    borderRadius: '9999px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                    color: theme.textMain
                  }}
                >
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.name || 'Profil'}
                      className="km-user-pill-avatar"
                      style={{
                        width: '30px', height: '30px', borderRadius: '50%',
                        objectFit: 'cover', flexShrink: 0
                      }}
                    />
                  ) : (
                    <div className="km-user-pill-avatar" style={{
                      width: '30px', height: '30px', borderRadius: '50%',
                      background: 'linear-gradient(135deg, #5a9e7c 0%, #256b4c 100%)',
                      color: '#062016', fontWeight: '800', fontSize: '11.5px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      {getUserInitials(currentUser)}
                    </div>
                  )}
                  <span className="km-user-pill-name" style={{ fontSize: '13px', fontWeight: '600', color: theme.textMain }}>
                    {(currentUser.name || currentUser.email?.split('@')[0] || 'Akun').split(' ')[0]}
                  </span>
                  <IconChevronDown size={13} rotated={isUserMenuOpen} />
                </button>

                {isPillMenuOpen && isMobileView && <div onClick={() => setIsPillMenuOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 1100 }} />}
                {((isUserMenuOpen && !isMobileView) || (isPillMenuOpen && isMobileView)) && (
                  <div
                    className="km-modal-card km-profile-popover"
                    onClick={() => setIsPillMenuOpen(false)}
                    style={{
                      position: 'absolute',
                      top: '46px',
                      right: 0,
                      backgroundColor: theme.dropdownBg,
                      border: `1px solid ${theme.border}`,
                      borderRadius: '20px',
                      boxShadow: '0 20px 48px rgba(0,0,0,0.38)',
                      width: '310px',
                      maxWidth: 'calc(100vw - 24px)',
                      zIndex: 1200,
                      padding: '15px'
                    }}
                  >
                    {/* Header Kartu Profil + Foto Profil + Tombol Close */}
                    <div className="lp-idcard-mini" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0 }}>
                        <div style={{ position: 'relative', flexShrink: 0 }}>
                          {currentUser.avatarUrl ? (
                            <img
                              src={currentUser.avatarUrl}
                              alt={currentUser.name || 'Foto Profil'}
                              style={{
                                width: '52px',
                                height: '52px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '2px solid #e3bc55'
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '52px',
                                height: '52px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #5a9e7c 0%, #256b4c 100%)',
                                color: '#062016',
                                fontWeight: '800',
                                fontSize: '18px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: '2px solid rgba(90, 158, 124, 0.45)'
                              }}
                            >
                              {getUserInitials(currentUser)}
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => setIsEditProfile(true)}
                            title="Ubah Foto Profil"
                            aria-label="Ubah Foto Profil"
                            style={{
                              position: 'absolute',
                              bottom: '-2px',
                              right: '-2px',
                              width: '22px',
                              height: '22px',
                              borderRadius: '50%',
                              backgroundColor: '#2f7d5b',
                              color: '#ffffff',
                              border: `2px solid ${theme.dropdownBg}`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              padding: 0
                            }}
                          >
                            <IconCamera size={11} />
                          </button>
                          <input
                            ref={avatarInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarChange}
                            style={{ display: 'none' }}
                          />
                        </div>

                        <div style={{ minWidth: 0 }}>
                          <div className="font-display" style={{ fontSize: '14.5px', fontWeight: '800', color: '#ffffff', lineHeight: 1.25, wordBreak: 'break-word' }}>
                            {currentUser.name || 'Mahasiswa UNJAYA'}
                          </div>
                          <div style={{ fontSize: '11.5px', fontWeight: '600', color: '#f0dca0', marginTop: '2px' }}>
                            {currentUser.prodi || 'Mahasiswa Aktif'}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsUserMenuOpen(false)}
                        aria-label="Tutup menu profil"
                        title="Tutup profil"
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          border: '1px solid rgba(255,255,255,0.28)',
                          backgroundColor: 'rgba(255,255,255,0.14)',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          flexShrink: 0
                        }}
                      >
                        <IconX size={14} />
                      </button>
                    </div>

                    {/* Data Lengkap Akun Mahasiswa */}
                    <div
                      style={{
                        backgroundColor: theme.cardBg,
                        border: `1px solid ${theme.border}`,
                        borderRadius: '14px',
                        padding: '11px 12px',
                        marginBottom: '10px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '7px',
                        fontSize: '12px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                        <span style={{ color: theme.textMuted }}>Status</span>
                        <span style={{ fontWeight: '700', color: theme.accentGreen }}>Mahasiswa Aktif UNJAYA</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                        <span style={{ color: theme.textMuted }}>NPM</span>
                        <span style={{ fontWeight: '700', color: theme.textMain }}>
                          {currentUser.npm || (currentUser.email ? currentUser.email.split('@')[0] : '-')}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                        <span style={{ color: theme.textMuted }}>Fakultas</span>
                        <span style={{ fontWeight: '600', color: theme.textMain, textAlign: 'right' }}>
                          {(currentUser.fakultas || currentUser.faculty || 'FTTI UNJAYA').replace(/\s*\([^)]*\)/, '')}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                        <span style={{ color: theme.textMuted }}>Angkatan</span>
                        <span style={{ fontWeight: '700', color: theme.textMain }}>
                          {currentUser.angkatan || '2026'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                        <span style={{ color: theme.textMuted }}>WhatsApp</span>
                        <span style={{ fontWeight: '600', color: theme.textMain }}>
                          {currentUser.whatsapp || '-'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                        <span style={{ color: theme.textMuted }}>Email</span>
                        <span style={{ fontWeight: '500', color: theme.textMain, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '175px' }}>
                          {currentUser.email || '-'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="lp-edit-btn"
                      onClick={(e) => { e.stopPropagation(); setIsUserMenuOpen(false); setIsPillMenuOpen(false); setIsEditProfile(true); }}
                      style={{ marginBottom: '10px' }}
                    >
                      <span className="lp-edit-ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg></span>
                      <span className="lp-edit-txt"><b>Edit Profil</b><small>Foto, nama, prodi, dan WhatsApp</small></span>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      style={{
                        width: '100%', padding: '9px 10px', borderRadius: '11px',
                        backgroundColor: 'rgba(248, 113, 113, 0.10)',
                        border: '1px solid rgba(248, 113, 113, 0.25)',
                        color: '#f87171',
                        fontSize: '13px', fontWeight: '700', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                      }}
                    >
                      <IconLogOut size={15} />
                      <span>Keluar dari Akun</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="km-btn km-btn-primary km-login-nav-btn"
                style={{ height: '38px', padding: '0 16px', fontSize: '13px' }}
              >
                <IconUser size={15} />
                <span>Masuk</span>
              </button>
            )}

            {/* Tombol Chat di Samping Profil */}
            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  setIsAuthModalOpen(true);
                  return;
                }
                setChatSeller(null);
                setIsChatOpen(true);
              }}
              title={currentUser ? 'Chat Mahasiswa' : 'Masuk untuk mulai chat'}
              aria-label="Chat Mahasiswa"
              className="km-btn km-chat-nav-btn"
              style={{
                background: currentUser
                  ? 'linear-gradient(135deg, rgba(47, 125, 91, 0.18) 0%, rgba(5, 150, 105, 0.12) 100%)'
                  : theme.cardBg,
                color: currentUser ? theme.accentGreen : theme.textMain,
                border: `1px solid ${currentUser ? 'rgba(47, 125, 91, 0.45)' : theme.border}`,
                position: 'relative',
                height: '38px',
                padding: '0 13px',
                borderRadius: '9999px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: '700'
              }}
             data-lp="chat">
              <IconMessageCircle size={16} />
              <span className="km-nav-btn-label">Chat</span>
              {currentUser && chatUnread > 0 && (
                <span className="mk-chat-unread-dot" aria-label={`${chatUnread} pesan belum dibaca`}>{chatUnread > 99 ? '99+' : chatUnread}</span>
              )}
            </button>
          </div>
        </div>

      </nav>

      {/* ================= KONTEN UTAMA ================= */}
      {sellerProfile ? (
        <SellerProfileView
          key={sellerProfile.userId ?? `demo-${sellerProfile.name}`}
          userId={sellerProfile.userId}
          sellerName={sellerProfile.name}
          localProducts={products}
          currentUser={currentUser}
          theme={theme}
          backLabel={profileFrom ? 'Kembali ke Barang' : 'Kembali ke Katalog'}
          onBack={() => {
            if (profileFrom) {
              setSelectedProduct(profileFrom);
              setSellerProfile(null);
              setProfileFrom(null);
            } else {
              closeDetailViews();
            }
          }}
          onOpenProduct={(product) => {
            setProductFromSeller(sellerProfile);
            setProfileFrom(null);
            setSellerProfile(null);
            setSelectedProduct(product);
          }}
          onChatSeller={openChatWith}
          onEditProfile={() => setIsEditProfile(true)}
          formatProduct={formatProductFromBackend}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
        />
      ) : selectedProduct ? (
        <ProductDetailView
          product={selectedProduct}
          backLabel={productFromSeller ? 'Kembali ke Profil' : 'Kembali ke Katalog'}
          onBack={() => {
            if (productFromSeller) {
              setSelectedProduct(null);
              setSellerProfile(productFromSeller);
              setProductFromSeller(null);
            } else {
              closeDetailViews();
            }
          }}
          onManage={openManageShop}
          onOpenSeller={openSellerProfile}
          onChatSeller={openChatAboutProduct}
          currentUser={currentUser}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          theme={theme}
          isWishlisted={wishlistIds.includes(String(selectedProduct.id || selectedProduct._id))}
          onToggleWishlist={handleToggleWishlist}
          productQuestions={productQna[String(selectedProduct.id || selectedProduct._id || selectedProduct.title || 'default')] || []}
          onAddProductQuestion={(qText) => handleAddProductQuestion(selectedProduct, qText)}
        />
      ) : (
        <>
          {/* ================= HERO LANDING PAGE ESTETIK & INTERAKTIF ================= */}
          {memberTab === 'semua' && (
          <header
            className="km-hero-banner"
            style={{
              padding: '54px 32px 58px',
              borderBottom: `1px solid ${theme.navBorder}`,
              color: '#f8fafc'
            }}
          >
            {/* Ornamen cahaya lembut agar tampilan indah dan tidak polos */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '-80px',
                left: '18%',
                width: '360px',
                height: '360px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(90, 158, 124, 0.22) 0%, rgba(90, 158, 124, 0) 70%)',
                pointerEvents: 'none'
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                bottom: '-110px',
                right: '8%',
                width: '400px',
                height: '400px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(253, 224, 71, 0.18) 0%, rgba(253, 224, 71, 0) 70%)',
                pointerEvents: 'none'
              }}
            />

            <div className="km-hero-grid" style={{
              position: 'relative',
              maxWidth: '1440px',
              margin: '0 auto'
            }}>
              {/* Sapaan, Judul & Tombol Aksi Utama */}
              <div>
                <div style={{
                  display: 'inline-block',
                  color: '#f0dca0',
                  fontSize: '14.5px',
                  fontWeight: '600',
                  marginBottom: '10px',
                  letterSpacing: '0.01em'
                }}>
                  {currentUser
                    ? `${getTimeGreeting()}, ${(currentUser.name || 'Teman').split(' ')[0]}`
                    : `${getTimeGreeting()}, Mahasiswa UNJAYA`}
                </div>

                <h1 className="font-display" style={{
                  fontSize: 'clamp(28px, 3.6vw, 44px)',
                  fontWeight: '800',
                  margin: '0 0 14px 0',
                  lineHeight: '1.16',
                  color: '#ffffff',
                  letterSpacing: '-0.02em',
                  maxWidth: '680px'
                }}>
                  Temukan{' '}
                  <span style={{
                    background: 'linear-gradient(135deg, #e3bc55 0%, #fbbf24 100%)',
                    color: '#14221b',
                    padding: '2px 13px',
                    borderRadius: '13px',
                    display: 'inline-block',
                    boxShadow: '0 8px 20px rgba(251, 191, 36, 0.25)'
                  }}>
                    Barang Preloved
                  </span>{' '}
                  Berkualitas di Sekitar Kampus
                </h1>

                {!isMobileView && (
                  <>
                    <div aria-hidden="true" style={{ height: '26px' }} />

                    {/* Tombol Aksi Utama di Hero (Khusus Tampilan Desktop) */}
                    <div className="km-hero-cta">
                      <button
                        type="button"
                        onClick={() => {
                          setMemberTab('semua');
                          scrollToCatalog();
                        }}
                        className="km-hero-pill km-hero-pill-catalog"
                      >
                        <span>Jelajahi Katalog</span>
                        <IconArrowRight size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={handleSellClick}
                        className="km-hero-pill km-hero-pill-sell"
                      >
                        <IconPlus size={16} />
                        <span className="km-cta-text">Jual Sekarang<small>Pasang iklan barangmu</small></span>
                      </button>

                      <button
                        type="button"
                        onClick={handleToggleJualanku}
                        className={`km-hero-pill km-hero-pill-shop ${memberTab === 'iklan_saya' ? 'is-active' : ''}`}
                      >
                        <IconLapak size={16} />
                        <span className="km-cta-text">Jualanku<small>Kelola barang daganganmu</small></span>
                        <span className="km-hero-shop-badge">
                          {currentUser ? myProductsCount : 0}
                        </span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>
          )}

          {/* ================= MENU FITUR & KATEGORI / HALAMAN PENUH FITUR ================= */}
          <div
            ref={catalogRef}
            className="km-section-pad"
            style={{
              maxWidth: '1440px',
              margin: '0 auto',
              padding: memberTab === 'semua' ? '22px 32px 8px' : '24px 32px 14px'
            }}
          >
            {memberTab === 'semua' ? (
            <>
              {/* Kartu Utama Filter Kategori Produk (Responsif Desktop & Mobile) */}
              <div
                className="km-tokped-hub"
                style={{
                  backgroundColor: theme.surfaceBg,
                  border: `1px solid ${theme.border}`,
                  boxShadow: '0 6px 20px rgba(30,41,59,0.05)'
                }}
              >
                {/* Baris Atas Kartu Kategori */}
                <div
                  className="km-tokped-tabs"
                  style={{
                    borderBottom: `1px solid ${theme.border}`,
                    justifyContent: 'space-between',
                    paddingTop: '12px',
                    paddingBottom: '12px',
                    gap: '10px',
                    flexWrap: 'wrap'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '14.5px', fontWeight: '800', color: theme.textMain }}>
                      Pilihan Produk
                    </span>
                    <span
                      style={{
                        fontSize: '11.5px',
                        fontWeight: '700',
                        color: theme.accentGreen,
                        backgroundColor: isDarkMode ? 'rgba(47, 125, 91, 0.14)' : '#ecfdf5',
                        padding: '3px 10px',
                        borderRadius: '9999px'
                      }}
                    >
                      {selectedCategory}
                    </span>
                  </div>

                  <div className="km-tokped-tabs-meta" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                    {selectedCategory !== 'Semua' && (
                      <button
                        type="button"
                        onClick={() => setSelectedCategory('Semua')}
                        style={{
                          fontSize: '11.5px',
                          fontWeight: '700',
                          color: theme.accentGreen,
                          backgroundColor: isDarkMode ? 'rgba(47, 125, 91, 0.14)' : '#ecfdf5',
                          border: '1px solid rgba(47, 125, 91, 0.25)',
                          borderRadius: '9999px',
                          padding: '4px 11px',
                          cursor: 'pointer'
                        }}
                      >
                        Reset Kategori
                      </button>
                    )}

                    {/* Tombol Geser Kategori di Desktop */}
                    <div className="km-cat-scroll-controls" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <button
                        type="button"
                        onClick={() => slideCategories('left')}
                        aria-label="Geser kategori ke kiri"
                        className="km-cat-nav-arrow"
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          border: `1px solid ${theme.border}`,
                          backgroundColor: theme.cardBg,
                          color: theme.textMain,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <IconChevronLeft size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => slideCategories('right')}
                        aria-label="Geser kategori ke kanan"
                        className="km-cat-nav-arrow"
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          border: `1px solid ${theme.border}`,
                          backgroundColor: theme.cardBg,
                          color: theme.textMain,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <IconChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Baris Shortcut Kategori (Grid 9 Kolom Rapi di Desktop & Horizontal Scroll Snap di Mobile) */}
                <div ref={categoryRailRef} className="km-tokped-menu-grid" onScroll={(e) => { const el = e.currentTarget; el.parentElement.style.setProperty('--lp-pos', el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)); }}>
                  {CATEGORY_NAMES.map((catName) => {
                    const active = selectedCategory === catName;
                    return (
                      <button
                        key={catName}
                        type="button"
                        onClick={() => setSelectedCategory(catName)}
                        aria-pressed={active}
                        className={`km-tokped-menu-item ${active ? 'is-active' : ''}`}
                        style={{
                          color: active ? theme.accentGreen : theme.textMain,
                          backgroundColor: active ? (isDarkMode ? 'rgba(47, 125, 91, 0.14)' : '#ecfdf5') : 'transparent',
                          border: `1px solid ${active ? 'rgba(47, 125, 91, 0.38)' : 'transparent'}`
                        }}
                      >
                        <div
                          className="km-tokped-icon-box"
                          style={{
                            backgroundColor: active ? '#2f7d5b' : '#f1f5f3',
                            color: active ? '#ffffff' : theme.accentGreen,
                            border: `1px solid ${active ? '#2f7d5b' : theme.border}`,
                            boxShadow: active ? '0 6px 14px rgba(47, 125, 91, 0.28)' : 'none'
                          }}
                        >
                          {getCategoryIcon(catName, 20)}
                        </div>
                        <span className="km-tokped-menu-label">{catName}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="lp-scrollbar" aria-hidden="true"><i /></div>
              </div>

              {/* Header Katalog Beranda & Urutan */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                marginTop: '22px',
                marginBottom: '12px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h2 className="font-display" style={{ margin: 0, fontSize: '20px', fontWeight: '800', color: theme.textMain }}>
                    {selectedCategory === 'Semua' ? 'Pilihan Preloved Mahasiswa' : selectedCategory}
                  </h2>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  {selectedCategory !== 'Semua' && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('Semua');
                        setSearchTerm('');
                        setSortBy('terbaru');
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '7px',
                        backgroundColor: theme.surfaceBg,
                        color: theme.textMain,
                        border: `1px solid ${theme.border}`,
                        borderRadius: '12px',
                        padding: '8px 14px',
                        fontSize: '13px',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}
                    >
                      <span>Reset</span>
                    </button>
                  )}

                  <div ref={sortMenuRef} className="km-sort-dropdown" style={{ position: 'relative' }}>
                    <button
                      type="button"
                      onClick={() => setIsSortMenuOpen((prev) => !prev)}
                      aria-expanded={isSortMenuOpen}
                      aria-label="Urutkan katalog"
                      className={`km-sort-trigger ${isSortMenuOpen ? 'is-open' : ''}`}
                      style={{
                        backgroundColor: theme.surfaceBg,
                        color: theme.textMain,
                        border: `1px solid ${isSortMenuOpen ? '#2f7d5b' : theme.border}`
                      }}
                    >
                      <span className="km-sort-trigger-icon">
                        <IconSliders size={14} />
                      </span>
                      <span className="km-sort-trigger-label" style={{ color: theme.textMuted }}>Urutkan:</span>
                      <span className="km-sort-trigger-value">
                        {{
                          terbaru: 'Terbaru',
                          termurah: 'Harga Terendah',
                          termahal: 'Harga Tertinggi'
                        }[sortBy] || 'Terbaru'}
                      </span>
                      <IconChevronDown size={14} rotated={isSortMenuOpen} />
                    </button>

                    {isSortMenuOpen && (
                      <div
                        className="km-sort-menu"
                        role="listbox"
                        style={{
                          backgroundColor: theme.dropdownBg,
                          border: `1px solid ${theme.border}`
                        }}
                      >
                        {[
                          { value: 'terbaru', label: 'Terbaru', desc: 'Baru saja diposting mahasiswa' },
                          { value: 'termurah', label: 'Harga Terendah', desc: 'Mulai dari harga paling hemat' },
                          { value: 'termahal', label: 'Harga Tertinggi', desc: 'Mulai dari harga tertinggi' }
                        ].map((opt) => {
                          const active = sortBy === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              role="option"
                              aria-selected={active}
                              onClick={() => {
                                setSortBy(opt.value);
                                setIsSortMenuOpen(false);
                              }}
                              className={`km-sort-option ${active ? 'is-active' : ''}`}
                            >
                              <div className="km-sort-option-copy">
                                <span className="km-sort-option-title" style={{ color: active ? '#256b4c' : theme.textMain }}>
                                  {opt.label}
                                </span>
                                <span className="km-sort-option-desc" style={{ color: theme.textMuted }}>
                                  {opt.desc}
                                </span>
                              </div>
                              {active && (
                                <span className="km-sort-option-check">
                                  <IconCheck size={14} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
            ) : (
            /* Header Minimalis & Ergonomis Halaman Fitur (Keranjang Belanja & Jualanku) */
            <div className="lp-fpage" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Breadcrumb / Tombol Kembali Ringkas */}
              <div className="lp-fhead" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <button
                  type="button"
                  onClick={() => {
                    setMemberTab('semua');
                    setSelectedCategory('Semua');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 13px',
                    borderRadius: '9999px',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    backgroundColor: theme.surfaceBg,
                    color: '#065f46',
                    border: `1px solid ${theme.border}`,
                    boxShadow: '0 2px 6px rgba(15, 23, 42, 0.03)',
                    cursor: 'pointer'
                  }}
                >
                  <IconArrowLeft size={14} />
                  <span>Beranda</span>
                </button>

                {filteredProducts.length > 0 && (
                  <div ref={featureSortMenuRef} className="km-sort-dropdown" style={{ position: 'relative' }}>
                    <button
                      type="button"
                      onClick={() => setIsFeatureSortMenuOpen((prev) => !prev)}
                      aria-expanded={isFeatureSortMenuOpen}
                      aria-label="Urutkan barang"
                      className={`km-sort-trigger km-sort-trigger-compact ${isFeatureSortMenuOpen ? 'is-open' : ''}`}
                      style={{
                        backgroundColor: theme.surfaceBg,
                        color: theme.textMain,
                        border: `1px solid ${isFeatureSortMenuOpen ? '#2f7d5b' : theme.border}`
                      }}
                    >
                      <span className="km-sort-trigger-icon">
                        <IconSliders size={13} />
                      </span>
                      <span className="km-sort-trigger-value">
                        {{
                          terbaru: 'Terbaru',
                          termurah: 'Harga Terendah',
                          termahal: 'Harga Tertinggi'
                        }[sortBy] || 'Terbaru'}
                      </span>
                      <IconChevronDown size={13} rotated={isFeatureSortMenuOpen} />
                    </button>

                    {isFeatureSortMenuOpen && (
                      <div
                        className="km-sort-menu"
                        role="listbox"
                        style={{
                          backgroundColor: theme.dropdownBg,
                          border: `1px solid ${theme.border}`
                        }}
                      >
                        {[
                          { value: 'terbaru', label: 'Terbaru', desc: 'Baru saja diposting' },
                          { value: 'termurah', label: 'Harga Terendah', desc: 'Harga paling hemat' },
                          { value: 'termahal', label: 'Harga Tertinggi', desc: 'Harga tertinggi' }
                        ].map((opt) => {
                          const active = sortBy === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              role="option"
                              aria-selected={active}
                              onClick={() => {
                                setSortBy(opt.value);
                                setIsFeatureSortMenuOpen(false);
                              }}
                              className={`km-sort-option ${active ? 'is-active' : ''}`}
                            >
                              <div className="km-sort-option-copy">
                                <span className="km-sort-option-title" style={{ color: active ? '#256b4c' : theme.textMain }}>
                                  {opt.label}
                                </span>
                                <span className="km-sort-option-desc" style={{ color: theme.textMuted }}>
                                  {opt.desc}
                                </span>
                              </div>
                              {active && (
                                <span className="km-sort-option-check">
                                  <IconCheck size={14} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Kartu Utama Header Fitur Satu Baris */}
              <div
                className="lp-fcard km-feature-head"
                style={{
                  background: memberTab === 'iklan_saya'
                    ? (isDarkMode
                        ? 'linear-gradient(135deg, rgba(24, 50, 38, 0.95) 0%, rgba(18, 38, 29, 0.98) 100%)'
                        : 'linear-gradient(135deg, #ffffff 0%, #fffbeb 100%)')
                    : theme.surfaceBg,
                  border: `1px solid ${memberTab === 'iklan_saya' ? (isDarkMode ? 'rgba(251, 191, 36, 0.28)' : '#fde68a') : theme.border}`,
                  borderRadius: '20px',
                  padding: '18px 22px',
                  boxShadow: '0 6px 20px rgba(15, 23, 42, 0.04)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '14px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '15px',
                      backgroundColor: memberTab === 'tersimpan'
                        ? (isDarkMode ? 'rgba(47, 125, 91, 0.16)' : '#ecfdf5')
                        : (isDarkMode ? 'rgba(251, 191, 36, 0.16)' : '#fef3c7'),
                      border: `1px solid ${memberTab === 'tersimpan'
                        ? (isDarkMode ? 'rgba(90, 158, 124, 0.35)' : '#a7f3d0')
                        : (isDarkMode ? 'rgba(251, 191, 36, 0.35)' : '#fde68a')}`,
                      color: memberTab === 'tersimpan' ? '#2f7d5b' : '#f59e0b',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {memberTab === 'tersimpan' ? <IconShoppingCart size={22} /> : <IconLapak size={22} />}
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <h1 className="font-display" style={{ margin: 0, fontSize: '19px', fontWeight: '800', color: theme.textMain, lineHeight: 1.25 }}>
                        {memberTab === 'tersimpan' ? 'Keranjang Belanja' : 'Jualanku'}
                      </h1>
                    </div>
                    <p style={{ margin: '3px 0 0', fontSize: '12.5px', color: theme.textMuted }}>
                      {memberTab === 'tersimpan'
                        ? 'Barang pilihanmu yang siap dinego atau COD di kampus'
                        : 'Kelola barang preloved yang sedang kamu tawarkan ke mahasiswa UNJAYA'}
                    </p>
                  </div>
                </div>

                {memberTab === 'iklan_saya' ? (
                  <button
                    type="button"
                    onClick={handleSellClick}
                    className="km-btn km-btn-primary"
                    style={{ padding: '11px 20px', fontSize: '13.5px', boxShadow: '0 8px 20px rgba(47, 125, 91, 0.25)' }}
                  >
                    <IconPlus size={16} />
                    <span>Jual Barang Baru</span>
                  </button>
                ) : (
                  filteredProducts.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setMemberTab('semua');
                        setSelectedCategory('Semua');
                      }}
                      style={{
                        padding: '8px 15px',
                        borderRadius: '9999px',
                        border: '1px solid #a7f3d0',
                        backgroundColor: '#ecfdf5',
                        color: '#256b4c',
                        fontSize: '12.5px',
                        fontWeight: '700',
                        cursor: 'pointer'
                      }}
                    >
                      + Tambah Barang Lain
                    </button>
                  )
                )}
              </div>
            </div>
            )}
          </div>

          {/* ================= KATALOG PRODUK / EMPTY STATE KONTEKSTUAL ================= */}
          {memberTab === 'iklan_saya' && currentUser ? (
            <div className="km-section-pad" style={{ maxWidth: '1440px', margin: '0 auto', padding: '0 32px 48px' }}>
              <MyShopView
                currentUser={currentUser}
                products={products}
                theme={theme}
                formatProduct={formatProductFromBackend}
                onOpenProduct={(product) => setSelectedProduct(product)}
                onMarkSold={handleMarkSold}
                onDeleteProduct={handleDeleteProduct}
                onAddProduct={handleSellClick}
              />
            </div>
          ) : memberTab !== 'semua' && filteredProducts.length === 0 ? (
            <div className="km-section-pad" style={{ maxWidth: '1440px', margin: '0 auto', padding: '0 32px 48px' }}>
              <div
                style={{
                  backgroundColor: theme.surfaceBg,
                  border: `1px solid ${theme.border}`,
                  borderRadius: '22px',
                  padding: '44px 24px',
                  textAlign: 'center',
                  boxShadow: '0 4px 16px rgba(15, 23, 42, 0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}
              >
                <div
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '18px',
                    backgroundColor: memberTab === 'tersimpan' ? '#ecfdf5' : '#fef3c7',
                    border: `1px solid ${memberTab === 'tersimpan' ? '#a7f3d0' : '#fde68a'}`,
                    color: memberTab === 'tersimpan' ? '#256b4c' : '#d97706',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '14px'
                  }}
                >
                  {memberTab === 'tersimpan' ? <IconShoppingCart size={25} /> : <IconLapak size={25} />}
                </div>

                <h3 className="font-display" style={{ margin: '0 0 6px 0', fontSize: '18px', fontWeight: '800', color: theme.textMain }}>
                  {memberTab === 'tersimpan' ? 'Keranjangmu Masih Kosong' : 'Belum Ada Barang Dijual'}
                </h3>
                <p style={{ margin: '0 0 20px 0', fontSize: '13.5px', color: theme.textMuted, maxWidth: '380px', lineHeight: '1.55' }}>
                  {memberTab === 'tersimpan'
                    ? 'Simpan barang preloved incaranmu dari katalog agar mudah dinegosiasikan atau COD di kampus.'
                    : 'Punya buku kuliah, alat kos, atau gadget tak terpakai? Pasang iklanmu sekarang dan jangkau sesama mahasiswa UNJAYA.'}
                </p>

                {memberTab === 'tersimpan' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMemberTab('semua');
                      setSelectedCategory('Semua');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="km-btn km-btn-primary"
                    style={{ padding: '11px 22px', fontSize: '13.5px' }}
                  >
                    <span>Jelajahi Katalog Produk</span>
                    <IconArrowRight size={15} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(true)}
                    className="km-btn km-btn-primary"
                    style={{ padding: '11px 22px', fontSize: '13.5px' }}
                  >
                    <IconPlus size={16} />
                    <span>Mulai Jual Barang</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <ProductCatalog
              products={filteredProducts}
              onSelectProduct={(product) => setSelectedProduct(product)}
              onOpenSeller={openSellerProfile}
              onResetFilter={() => {
                setSelectedCategory('Semua');
                setMemberTab('semua');
                setSearchTerm('');
              }}
              theme={theme}
              currentUser={currentUser}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
            />
          )}
        </>
      )}

      {/* ================= FOOTER DENGAN BACKGROUND GEDUNG UNJAYA (DISEMBUNYIKAN SAAT LIHAT DETAIL PRODUK) ================= */}
      {!selectedProduct && !isMobileView && (
      <footer className="km-footer-building">
        <div
          className="km-footer-inner"
          style={{
            maxWidth: '1440px',
            margin: '0 auto',
            padding: '54px 32px 32px',
            color: '#f8fafc'
          }}
        >
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '36px',
            paddingBottom: '36px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.12)'
          }}>
            {/* Kolom 1: Brand & Kalimat Ramah Marketplace Preloved */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img
                  src="/lp-logo.png"
                  alt="Logo LanjutPakai"
                  style={{
                    width: '38px', height: '38px', borderRadius: '11px',
                    objectFit: 'cover'
                  }}
                />
                <span className="font-display lp-brand" style={{ fontSize: '20px', fontWeight: '800', color: '#ffffff' }}>
                  Lanjut<span style={{ color: '#e3bc55' }}>Pakai</span>
                </span>
              </div>

              <p style={{ margin: 0, fontSize: '13.5px', color: '#f1f5f9', lineHeight: '1.65', maxWidth: '300px' }}>
                Ruang jual beli barang preloved sesama mahasiswa <strong style={{ color: '#e3bc55', fontWeight: '600' }}>UNJAYA</strong>.
              </p>

              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                backgroundColor: 'rgba(255, 255, 255, 0.10)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: '#f0dca0',
                padding: '6px 14px',
                borderRadius: '9999px',
                fontSize: '12px',
                fontWeight: '600',
                width: 'fit-content'
              }}>
                <IconHandshake size={14} />
                <span>Teman Sesama Kampus</span>
              </div>
            </div>

            {/* Kolom 2: Jenis Produk Populer */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
              <h4 className="font-display" style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: '700', color: '#ffffff' }}>
                Jenis Barang Populer
              </h4>
              {['Buku & Alat Tulis', 'Elektronik', 'Perlengkapan Kost', 'Perabot Kost', 'Fashion'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleSelectFooterCategory(cat)}
                  className="km-footer-link"
                >
                  {getCategoryIcon(cat, 14)}
                  <span>{cat}</span>
                </button>
              ))}
            </div>

            {/* Kolom 3: Panduan & Akses Cepat */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
              <h4 className="font-display" style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: '700', color: '#ffffff' }}>
                Panduan Belanja
              </h4>
              <button
                type="button"
                onClick={() => setIsInfoModalOpen(true)}
                className="km-footer-link"
              >
                <IconShieldCheck size={14} />
                <span>Tips Transaksi Nyaman</span>
              </button>
              <button
                type="button"
                onClick={() => (currentUser ? setIsAddModalOpen(true) : setIsAuthModalOpen(true))}
                className="km-footer-link"
              >
                <IconPlus size={14} />
                <span>{currentUser ? 'Jual Barang Preloved' : 'Masuk Akun Mahasiswa'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectFooterCategory('Semua')}
                className="km-footer-link"
              >
                <IconPackage size={14} />
                <span>Lihat Semua Barang</span>
              </button>
            </div>

            {/* Kolom 4: Area Kampus 1 & 2 UNJAYA (Tanpa Titik COD) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h4 className="font-display" style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: '700', color: '#ffffff' }}>
                Area Kampus UNJAYA
              </h4>
              <div className="km-warm-pill-card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '9px' }}>
                  <span style={{ color: '#5a9e7c', marginTop: '2px', flexShrink: 0 }}>
                    <IconMapPin size={15} />
                  </span>
                  <div style={{ fontSize: '12.5px', lineHeight: '1.5' }}>
                    <div style={{ fontWeight: '700', color: '#ffffff' }}>Kampus 1 (Ringroad Barat)</div>
                    <div style={{ color: '#cbd5e1' }}>Jl. Siliwangi, Banyuraden, Gamping, Sleman</div>
                  </div>
                </div>

                <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.12)' }} />

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '9px' }}>
                  <span style={{ color: '#e3bc55', marginTop: '2px', flexShrink: 0 }}>
                    <IconMapPin size={15} />
                  </span>
                  <div style={{ fontSize: '12.5px', lineHeight: '1.5' }}>
                    <div style={{ fontWeight: '700', color: '#ffffff' }}>Kampus 2 (Brawijaya)</div>
                    <div style={{ color: '#cbd5e1' }}>Jl. Brawijaya, Ringroad Barat, Ambarketawang, Gamping</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div style={{
            paddingTop: '22px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '12.5px',
            color: '#cbd5e1'
          }}>
            <span>© {new Date().getFullYear()} LanjutPakai UNJAYA</span>
          </div>
        </div>
      </footer>
      )}

      {/* ================= FULL-SCREEN PROFIL AKUN MAHASISWA (KHUSUS TAMPILAN MOBILE) ================= */}
      {isUserMenuOpen && isMobileView && currentUser && (
        <div
          className="km-mobile-profile-sheet"
          style={{
            position: 'fixed',
            inset: 0,
            bottom: '64px',
            zIndex: 1250,
            backgroundColor: theme.bg,
            color: theme.textMain,
            overflowY: 'auto',
            padding: '18px 16px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}
        >
          {/* Header Halaman Profil */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h2 className="font-display" style={{ margin: 0, fontSize: '19px', fontWeight: '800', color: theme.textMain }}>
                Profil Mahasiswa
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: theme.textMuted }}>
                Data identitas & akun LanjutPakai UNJAYA
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsUserMenuOpen(false)}
              aria-label="Tutup halaman profil"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.surfaceBg,
                color: theme.textMain,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <IconX size={17} />
            </button>
          </div>

          {/* Kartu Utama Avatar & Identitas Mahasiswa */}
          <div className="lp-idcard">
            <div className="lp-idcard-avatar">
              {currentUser.avatarUrl ? (
                <img src={currentUser.avatarUrl} alt={currentUser.name || 'Foto Profil'} />
              ) : (
                <div className="lp-idcard-initials">{getUserInitials(currentUser)}</div>
              )}
              <button
                type="button"
                onClick={() => setIsEditProfile(true)}
                aria-label="Ubah Foto Profil"
                className="lp-idcard-cam"
              >
                <IconCamera size={13} />
              </button>
            </div>

            <div className="lp-idcard-name font-display">
              {currentUser.name || 'Mahasiswa UNJAYA'}
            </div>
            <div className="lp-idcard-prodi">
              {currentUser.prodi || 'Mahasiswa Aktif'}
            </div>
            <span className="lp-idcard-badge">
              <IconShieldCheck size={13} />
              Terverifikasi Mahasiswa UNJAYA
            </span>
          </div>

          {/* Ringkasan Aktivitas Akun */}
                    <button type="button" className="lp-edit-btn" onClick={() => setIsEditProfile(true)}><span className="lp-edit-ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg></span>
            <span className="lp-edit-txt"><b>Edit Profil</b><small>Foto, nama, prodi, dan WhatsApp</small></span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
          </button>

          {/* Rincian Data Diri Akademik */}
          <div
            className="km-profile-info-card"
            style={{
              backgroundColor: theme.surfaceBg,
              border: `1px solid ${theme.border}`,
              borderRadius: '18px',
              padding: '14px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              fontSize: '13px'
            }}
          >
            <div style={{ fontSize: '13.5px', fontWeight: '800', color: theme.textMain, borderBottom: `1px solid ${theme.border}`, paddingBottom: '8px', textAlign: 'left' }}>
              Data Akademik & Kontak
            </div>
            <div className="km-profile-biodata-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '16px' }}>
              <span style={{ color: theme.textMuted, textAlign: 'left', flexShrink: 0 }}>Nama Lengkap</span>
              <span style={{ fontWeight: '700', color: theme.textMain, textAlign: 'right', flex: 1 }}>{currentUser.name || '-'}</span>
            </div>
            <div className="km-profile-biodata-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '16px' }}>
              <span style={{ color: theme.textMuted, textAlign: 'left', flexShrink: 0 }}>NPM</span>
              <span style={{ fontWeight: '700', color: theme.textMain, textAlign: 'right', flex: 1 }}>
                {currentUser.npm || (currentUser.email ? currentUser.email.split('@')[0] : '-')}
              </span>
            </div>
            <div className="km-profile-biodata-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '16px' }}>
              <span style={{ color: theme.textMuted, textAlign: 'left', flexShrink: 0 }}>Program Studi</span>
              <span style={{ fontWeight: '600', color: theme.textMain, textAlign: 'right', flex: 1 }}>{currentUser.prodi || '-'}</span>
            </div>
            <div className="km-profile-biodata-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '16px' }}>
              <span style={{ color: theme.textMuted, textAlign: 'left', flexShrink: 0 }}>Fakultas</span>
              <span style={{ fontWeight: '600', color: theme.textMain, textAlign: 'right', flex: 1 }}>
                {(currentUser.fakultas || currentUser.faculty || 'FTTI UNJAYA').replace(/\s*\([^)]*\)/, '')}
              </span>
            </div>
            <div className="km-profile-biodata-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '16px' }}>
              <span style={{ color: theme.textMuted, textAlign: 'left', flexShrink: 0 }}>Angkatan</span>
              <span style={{ fontWeight: '700', color: theme.textMain, textAlign: 'right', flex: 1 }}>{currentUser.angkatan || '2026'}</span>
            </div>
            <div className="km-profile-biodata-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '16px' }}>
              <span style={{ color: theme.textMuted, textAlign: 'left', flexShrink: 0 }}>Nomor WhatsApp</span>
              <span style={{ fontWeight: '600', color: theme.textMain, textAlign: 'right', flex: 1 }}>{currentUser.whatsapp || '-'}</span>
            </div>
            <div className="km-profile-biodata-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '16px' }}>
              <span style={{ color: theme.textMuted, textAlign: 'left', flexShrink: 0 }}>Email Kampus</span>
              <span style={{ fontWeight: '500', color: theme.textMain, textAlign: 'right', flex: 1, wordBreak: 'break-all' }}>{currentUser.email || '-'}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '13px 16px',
              borderRadius: '14px',
              backgroundColor: 'rgba(248, 113, 113, 0.12)',
              border: '1px solid rgba(248, 113, 113, 0.3)',
              color: '#ef4444',
              fontSize: '14px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              marginTop: '2px'
            }}
          >
            <IconLogOut size={16} />
            <span>Keluar dari Akun</span>
          </button>
        </div>
      )}

      {/* ================= BOTTOM NAVIGATION BAR 5 MENU SEIMBANG (KHUSUS LAYAR HP) ================= */}
      <nav
        aria-label="Navigasi Bawah"
        className="km-mobile-bottom-nav"
        style={{
          backgroundColor: theme.navBg,
          borderTop: `1px solid ${theme.navBorder}`
        }}
      >
        {/* 1. Beranda */}
        <button
          type="button"
          onClick={() => {
            setIsUserMenuOpen(false);
            closeDetailViews();
            setMemberTab('semua');
            setSelectedCategory('Semua');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="km-bottom-nav-item"
          data-active={!isUserMenuOpen && !selectedProduct && memberTab === 'semua'}
          style={{
            color: !isUserMenuOpen && !selectedProduct && memberTab === 'semua' ? theme.accentGreen : theme.textMuted
          }}
        >
          <IconHome size={18} />
          <span>Beranda</span>
        </button>

        {/* 2. Favorit */}
        <button
          type="button"
          onClick={() => {
            setIsUserMenuOpen(false);
            if (!currentUser) {
              promptLoginForCart();
              return;
            }
            closeDetailViews();
            setMemberTab('tersimpan');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="km-bottom-nav-item"
          data-active={!isUserMenuOpen && !selectedProduct && memberTab === 'tersimpan'}
          style={{
            color: !isUserMenuOpen && !selectedProduct && memberTab === 'tersimpan' ? theme.accentGreen : theme.textMuted
          }}
        >
          <IconShoppingCart size={18} />
          <span>Keranjang</span>
        </button>

        {/* 3. JUAL (POSISI TEPAT DI CENTER TENGAH) */}
        <button
          type="button"
          onClick={() => {
            setIsUserMenuOpen(false);
            if (!currentUser) {
              setIsAuthModalOpen(true);
              return;
            }
            setIsAddModalOpen(true);
          }}
          className="km-bottom-nav-item km-bottom-nav-sell"
          style={{ color: theme.accentGreen }}
        >
          <div className="km-bottom-sell-circle">
            <IconPlus size={20} />
          </div>
          <span>Jual</span>
        </button>

        {/* 4. Iklan Saya */}
        <button
          type="button"
          onClick={() => {
            setIsUserMenuOpen(false);
            if (!currentUser) {
              setIsAuthModalOpen(true);
              return;
            }
            closeDetailViews();
            setMemberTab('iklan_saya');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="km-bottom-nav-item"
          data-active={!isUserMenuOpen && !selectedProduct && memberTab === 'iklan_saya'}
          style={{
            color: !isUserMenuOpen && !selectedProduct && memberTab === 'iklan_saya' ? theme.accentGreen : theme.textMuted
          }}
        >
          <IconLapak size={18} />
          <span>Jualanku</span>
        </button>

        {/* 5. Profil */}
        <button
          type="button"
          onClick={() => {
            if (!currentUser) {
              setIsAuthModalOpen(true);
              return;
            }
            setIsUserMenuOpen((prev) => !prev);
          }}
          className="km-bottom-nav-item"
          data-active={isUserMenuOpen}
          style={{
            color: isUserMenuOpen ? theme.accentGreen : theme.textMuted
          }}
        >
          <IconUser size={18} />
          <span>Profil</span>
        </button>
      </nav>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {isEditProfile && currentUser && <EditProfile user={currentUser} onClose={() => setIsEditProfile(false)} onSaved={handleProfileSaved} />}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onProductAdded={handleProductAdded}
        currentUser={currentUser}
        isDarkMode={isDarkMode}
      />

      <InfoModal
        isOpen={isInfoModalOpen}
        onClose={() => setIsInfoModalOpen(false)}
        isDarkMode={isDarkMode}
      />

      <ChatModal
        isOpen={Boolean(isChatOpen && currentUser)}
        onClose={() => setIsChatOpen(false)}
        currentUser={currentUser}
        initialSeller={chatSeller}
        theme={theme}
        onUnreadChange={setChatUnread}
        onOpenSeller={(ref) => {
          setIsChatOpen(false);
          openSellerProfile(ref);
        }}
      />
    </div>
  );
}



class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: '32px', fontFamily: 'sans-serif', maxWidth: '640px', margin: '40px auto' }}>
          <h2 style={{ margin: '0 0 8px' }}>Terjadi kesalahan tampilan</h2>
          <pre style={{ background: '#f1f5f9', padding: '12px', borderRadius: '8px', overflow: 'auto', fontSize: '12px' }}>
            {String(this.state.error?.message || this.state.error)}
          </pre>
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            style={{ marginTop: '12px', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}
          >
            Muat Ulang Komponen
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const SPLASH_WORDS = [
  { text: 'Lanjut', className: 'is-white' },
  { text: 'Pakai', className: 'is-gold' }
];

// Karakter mahasiswa kartun 3D, sudut pandang tiga perempat menghadap +x (kaki di 0,0).
// extend="near": tangan KANAN terjulur; bahu kanan ada di sisi kiri layar sehingga lengan menyilang di depan dada menuju lawan bicara di kanan.
// extend="far": karakter akan dicerminkan (menghadap kiri), sehingga tangan KANAN-nya adalah lengan jauh yang dilukis di belakang badan.
function Student3D({ skin, skinShade, hair, hairHex, shirt, shirtHex, shirtDark, pants, pack, glasses = false, quiff = false, extend = 'near' }) {
  const skinFill = `url(#${skin})`;
  return (
    <>
      <ellipse cx="3" cy="3" rx="42" ry="8" fill="#0f3b28" opacity=".3" filter="url(#lpScBlur)" />
      <g className="lp-sc-leg is-b">
        <rect x="0" y="-62" width="17" height="54" rx="7" fill={`url(#${pants})`} opacity=".92" />
        <path d="M-2 0 Q-3 -11 7 -12 L19 -12 Q31 -10 33 -2 Q33 0 29 0 Z" fill="url(#lpGrShoe)" />
        <path d="M-1 -1 L31 -1" stroke="#cfd8dc" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <g className="lp-sc-leg">
        <rect x="-18" y="-62" width="17" height="54" rx="7" fill={`url(#${pants})`} />
        <path d="M-20 0 Q-21 -11 -11 -12 L1 -12 Q13 -10 15 -2 Q15 0 11 0 Z" fill="url(#lpGrShoe)" />
        <path d="M-19 -1 L13 -1" stroke="#cfd8dc" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <rect x="-39" y="-103" width="17" height="46" rx="8" fill={pack} />
      <path d="M-36 -86 H-24" stroke="#00000022" strokeWidth="2" strokeLinecap="round" />
      {extend === 'near' ? (
        <>
          <path d="M14 -100 Q31 -84 28 -64" stroke={shirtDark} strokeWidth="14" strokeLinecap="round" fill="none" />
          <circle cx="28" cy="-60" r="7.5" fill={skinFill} />
        </>
      ) : (
        <>
          <path d="M4 -101 Q32 -104 56 -89" stroke={shirtDark} strokeWidth="15" strokeLinecap="round" fill="none" />
          <circle cx="61" cy="-83" r="8.5" fill={skinFill} />
          <ellipse cx="63" cy="-88" rx="3.2" ry="4.6" transform="rotate(35 63 -88)" fill={skinFill} />
        </>
      )}
      <path d="M-25 -100 Q-25 -111 -15 -111 L15 -111 Q26 -111 26 -100 L24 -56 Q0 -50 -24 -56 Z" fill={`url(#${shirt})`} />
      <path d="M-21 -104 Q-17 -108 -8 -108 L-10 -62 Q-19 -64 -22 -67 Z" fill="#ffffff" opacity=".14" />
      <path d="M5 -110 L8 -83 M15 -108 L15 -83" stroke="#e3bc55" strokeWidth="2" fill="none" strokeLinecap="round" />
      <rect x="5" y="-83" width="12" height="14" rx="2.5" fill="#ffffff" />
      <circle cx="11" cy="-78" r="2.3" fill="#e3bc55" />
      {extend === 'near' ? (
        <>
          <path d="M-15 -93 Q22 -97 56 -87" stroke={shirtHex} strokeWidth="15" strokeLinecap="round" fill="none" />
          <path d="M-9 -98 Q24 -103 50 -94" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".22" />
          <circle cx="61" cy="-83" r="8.5" fill={skinFill} />
          <ellipse cx="63" cy="-88" rx="3.2" ry="4.6" transform="rotate(35 63 -88)" fill={skinFill} />
        </>
      ) : (
        <>
          <path d="M-10 -100 Q-24 -84 -19 -64" stroke={shirtHex} strokeWidth="15" strokeLinecap="round" fill="none" />
          <circle cx="-19" cy="-60" r="8" fill={skinFill} />
        </>
      )}
      <rect x="-3" y="-120" width="15" height="15" rx="5.5" fill={skinShade} />
      <ellipse cx="4" cy="-135" rx="28" ry="27.5" fill={skinFill} />
      <ellipse cx="32.5" cy="-126" rx="5" ry="4.3" fill={skinFill} />
      <ellipse cx="32.5" cy="-122.6" rx="3" ry="1.3" fill={skinShade} opacity=".4" />
      <circle cx="8.5" cy="-123" r="5.4" fill="#ff8a8a" opacity=".3" />
      <circle cx="27.5" cy="-124" r="3.6" fill="#ff8a8a" opacity=".25" />
      <ellipse cx="9" cy="-134" rx="6.8" ry="8.5" fill="#ffffff" />
      <ellipse cx="24" cy="-134" rx="4.7" ry="8" fill="#ffffff" />
      <circle cx="11.3" cy="-134" r="5.1" fill="url(#lpGrIris)" />
      <circle cx="25.6" cy="-134" r="3.9" fill="url(#lpGrIris)" />
      <circle cx="12" cy="-134" r="2.6" fill="#140d0a" />
      <circle cx="26" cy="-134" r="2.1" fill="#140d0a" />
      <circle cx="9.9" cy="-137" r="1.9" fill="#ffffff" />
      <circle cx="24.4" cy="-136.6" r="1.4" fill="#ffffff" />
      <circle cx="13.4" cy="-131.4" r=".9" fill="#ffffff" opacity=".85" />
      <path d="M2.5 -141 Q9 -144.5 15.5 -141 M20 -141 Q24.5 -143.4 28.5 -140.6" stroke="#1d1613" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".55" />
      <path d="M1.5 -147 Q9 -152 16 -147.6 M19.5 -147.6 Q25 -151 29.5 -147" stroke={hairHex} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M11.5 -120 Q19.5 -107 27 -120 Q19.5 -116.4 11.5 -120 Z" fill="#7a2530" />
      <path d="M13.4 -119.4 Q19.5 -116 25.2 -119.4 L24.2 -117.7 Q19.5 -114.8 14.4 -117.7 Z" fill="#ffffff" />
      <ellipse cx="19.5" cy="-112.3" rx="3.5" ry="1.7" fill="#f08a8a" />
      <circle cx="-10" cy="-132" r="5.8" fill={skinFill} />
      <ellipse cx="-10" cy="-132" rx="2.3" ry="3.3" fill={skinShade} opacity=".55" />
      {glasses && (
        <>
          <circle cx="9" cy="-134" r="10.2" fill="#cfe9ff" fillOpacity=".16" stroke="#24304a" strokeWidth="2.3" />
          <ellipse cx="24" cy="-134" rx="7.2" ry="9.6" fill="#cfe9ff" fillOpacity=".12" stroke="#24304a" strokeWidth="2.3" />
          <path d="M-1 -136 L-8 -134" stroke="#24304a" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M3 -141 Q6 -143.5 10 -142.4" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity=".7" />
        </>
      )}
      {quiff ? (
        <>
          <path d="M-27 -126 C-37 -163 -10 -183 14 -179 C38 -177 45 -157 35 -143 C30 -152 23 -157 12 -157 C2 -157 -4 -151 -4 -141 C-5 -134 -8 -128 -14 -126 C-19 -121 -25 -118 -27 -126 Z" fill={`url(#${hair})`} />
          <ellipse cx="17" cy="-173" rx="17" ry="10" transform="rotate(-14 17 -173)" fill={`url(#${hair})`} />
          <path d="M-2 -172 Q10 -181 26 -175" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".28" />
        </>
      ) : (
        <>
          <path d="M-27 -126 C-35 -161 -9 -179 14 -175 C32 -171 39 -155 34 -144 C29 -151 22 -154 14 -153 C6 -152 -2 -148 -4 -140 C-6 -134 -8 -128 -14 -126 C-19 -121 -25 -118 -27 -126 Z" fill={`url(#${hair})`} />
          <path d="M-14 -167 Q2 -175 20 -169" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".28" />
        </>
      )}
    </>
  );
}

function SplashScene() {
  return (
    <svg className="lp-splash-scene" viewBox="0 0 480 260" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <filter id="lpScBlur" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="4" /></filter>
        <linearGradient id="lpGrGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4aa37a" /><stop offset="1" stopColor="#1b5a3f" /></linearGradient>
        <linearGradient id="lpGrHill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e1f1e8" /><stop offset="1" stopColor="#bfe0cd" /></linearGradient>
        <linearGradient id="lpGrHill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b4dfc6" /><stop offset="1" stopColor="#77bd98" /></linearGradient>
        <linearGradient id="lpGrBuild" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f1f8fd" /><stop offset="1" stopColor="#bcd8ee" /></linearGradient>
        <radialGradient id="lpGrLeaf" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#b9e6c9" /><stop offset=".6" stopColor="#6cb98f" /><stop offset="1" stopColor="#3f8f68" /></radialGradient>
        <linearGradient id="lpGrTrunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#a47b55" /><stop offset="1" stopColor="#6f4e33" /></linearGradient>
        <radialGradient id="lpGrSkinA" cx=".35" cy=".3" r=".85"><stop offset="0" stopColor="#ffe0c2" /><stop offset=".55" stopColor="#f3bf92" /><stop offset="1" stopColor="#d99a6b" /></radialGradient>
        <radialGradient id="lpGrSkinB" cx=".35" cy=".3" r=".85"><stop offset="0" stopColor="#f7cfa4" /><stop offset=".55" stopColor="#e2a576" /><stop offset="1" stopColor="#bd7d4f" /></radialGradient>
        <linearGradient id="lpGrHairA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5b463d" /><stop offset="1" stopColor="#1e1918" /></linearGradient>
        <linearGradient id="lpGrHairB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4a352a" /><stop offset="1" stopColor="#15100e" /></linearGradient>
        <linearGradient id="lpGrShirtA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#52b585" /><stop offset=".55" stopColor="#2f7d5b" /><stop offset="1" stopColor="#1f5c41" /></linearGradient>
        <linearGradient id="lpGrShirtB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#86c8f4" /><stop offset=".55" stopColor="#4f9fd8" /><stop offset="1" stopColor="#2f6fa8" /></linearGradient>
        <linearGradient id="lpGrPantsA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#4a77a3" /><stop offset="1" stopColor="#223c5c" /></linearGradient>
        <linearGradient id="lpGrPantsB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6a7f93" /><stop offset="1" stopColor="#35485a" /></linearGradient>
        <linearGradient id="lpGrShoe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#c9d4d9" /></linearGradient>
        <radialGradient id="lpGrIris" cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#a8703f" /><stop offset="1" stopColor="#3a2216" /></radialGradient>
        <linearGradient id="lpGrBook" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4cb083" /><stop offset="1" stopColor="#1f5c41" /></linearGradient>
        <linearGradient id="lpGrNote" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cfe8d8" /></linearGradient>
      </defs>

      <path d="M-700 214 Q-120 150 120 184 T560 176 T1200 188 L1200 320 L-700 320 Z" fill="url(#lpGrHill1)" />

      <g>
        <rect x="346" y="150" width="104" height="38" fill="url(#lpGrBuild)" />
        <path d="M338 150 L398 120 L458 150 Z" fill="#c4dcee" />
        <path d="M398 120 L458 150 L398 150 Z" fill="#a9c9e2" opacity=".6" />
        {[356, 374, 392, 410, 428].map((x) => (
          <rect key={x} x={x} y="156" width="8" height="32" rx="3" fill="#ffffff" opacity=".95" />
        ))}
        <rect x="342" y="186" width="112" height="6" rx="2" fill="#a7c6df" />
      </g>

      <g>
        <ellipse cx="62" cy="196" rx="26" ry="5" fill="#2f7d5b" opacity=".16" filter="url(#lpScBlur)" />
        <rect x="58" y="146" width="8" height="50" rx="3" fill="url(#lpGrTrunk)" />
        <circle cx="62" cy="132" r="27" fill="url(#lpGrLeaf)" />
        <circle cx="42" cy="146" r="17" fill="url(#lpGrLeaf)" />
        <circle cx="82" cy="145" r="18" fill="url(#lpGrLeaf)" />
      </g>

      <path d="M-700 230 Q-100 184 140 206 T600 200 T1200 210 L1200 320 L-700 320 Z" fill="url(#lpGrHill2)" />

      <g transform="translate(0 207) scale(.3)" opacity=".5">
        <g className="lp-sc-far">
          <Student3D skin="lpGrSkinA" skinShade="#d99a6b" hair="lpGrHairA" hairHex="#2a211f" shirt="lpGrShirtB" shirtHex="#4f9fd8" shirtDark="#3a82bd" pants="lpGrPantsA" pack="#e3bc55" />
        </g>
      </g>
      <g transform="translate(0 207) scale(.3)" opacity=".5">
        <g className="lp-sc-far is-rev">
          <g transform="scale(-1 1)">
            <Student3D skin="lpGrSkinB" skinShade="#bd7d4f" hair="lpGrHairB" hairHex="#241a14" shirt="lpGrShirtA" shirtHex="#2f7d5b" shirtDark="#256a4b" pants="lpGrPantsB" pack="#6aa7d8" quiff extend="far" />
          </g>
        </g>
      </g>

      <rect x="-1000" y="224" width="2500" height="140" fill="url(#lpGrGround)" />
      <rect x="-1000" y="224" width="2500" height="3" fill="#e3bc55" opacity=".75" />
      <rect x="-1000" y="227" width="2500" height="10" fill="#ffffff" opacity=".1" />

      <g transform="translate(150 226)">
        <g className="lp-sc-walk-l">
          <g className="lp-sc-hop">
            <g className="lp-sc-bob">
              <Student3D skin="lpGrSkinA" skinShade="#d99a6b" hair="lpGrHairA" hairHex="#2a211f" shirt="lpGrShirtA" shirtHex="#2f7d5b" shirtDark="#256a4b" pants="lpGrPantsA" pack="#e3bc55" />
            </g>
          </g>
        </g>
      </g>

      <g transform="translate(330 226)">
        <g className="lp-sc-walk-r">
          <g className="lp-sc-hop is-b">
            <g className="lp-sc-bob is-b">
              <g transform="scale(-1 1)">
                <Student3D skin="lpGrSkinB" skinShade="#bd7d4f" hair="lpGrHairB" hairHex="#241a14" shirt="lpGrShirtB" shirtHex="#4f9fd8" shirtDark="#3a82bd" pants="lpGrPantsB" pack="#2f7d5b" glasses quiff extend="far" />
              </g>
            </g>
          </g>
        </g>
      </g>

      <g transform="translate(218 147)">
        <g className="lp-sc-book">
          <rect x="-12" y="-16" width="24" height="32" rx="3.5" fill="url(#lpGrBook)" />
          <rect x="-12" y="-16" width="6" height="32" rx="3" fill="#174d36" />
          <rect x="9" y="-14" width="3" height="28" rx="1" fill="#fffaf0" />
          <rect x="-2" y="-8" width="10" height="3" rx="1.5" fill="#f6e3ab" />
          <circle cx="3" cy="6" r="3.4" fill="#e3bc55" />
          <path d="M-12 -12 Q0 -17 12 -12" stroke="#ffffff" strokeWidth="1.8" fill="none" opacity=".4" />
        </g>
      </g>
      <g transform="translate(262 149) rotate(-6)">
        <g className="lp-sc-money">
          <rect x="-16" y="-9.5" width="32" height="19" rx="3.5" fill="url(#lpGrNote)" stroke="#2f7d5b" strokeWidth="1.6" />
          <circle cx="0" cy="0" r="5.4" fill="#e3bc55" stroke="#c8981a" strokeWidth="1" />
          <circle cx="-10.5" cy="0" r="1.5" fill="#2f7d5b" />
          <circle cx="10.5" cy="0" r="1.5" fill="#2f7d5b" />
          <path d="M-14 -6.5 H-7 M7 6.5 H14" stroke="#2f7d5b" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      </g>

      <g transform="translate(240 74)">
        <g className="lp-sc-deal">
          <circle r="18" fill="#2f7d5b" stroke="#ffffff" strokeWidth="3.4" />
          <circle cx="-5" cy="-6" r="7" fill="#ffffff" opacity=".18" />
          <path d="M-7.5 0.5 L-2.5 5.8 L8.5 -5.5" stroke="#ffffff" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}

function ApkSplashScreen({ onComplete }) {
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setIsLeaving(true), 4300);
    const completeTimer = window.setTimeout(onComplete, 5000);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete]);

  let letterIndex = 0;

  return (
    <div className={`lp-splash${isLeaving ? ' is-leaving' : ''}`} role="status" aria-label="Memuat LanjutPakai">
      <div className="lp-splash-blob is-green" />
      <div className="lp-splash-blob is-blue" />
      <i className="lp-splash-cloud c1" />
      <i className="lp-splash-cloud c2" />
      <i className="lp-splash-cloud c3" />
      <SplashScene />
      <div className="lp-splash-content">
        <div className="lp-splash-logo-wrap">
          <img src="/lp-logo.png" alt="Logo LanjutPakai" className="lp-splash-logo" />
        </div>

        <h1 className="lp-splash-wordmark font-display lp-brand" aria-label="LanjutPakai">
          {SPLASH_WORDS.map((word) => (
            <span key={word.text} className={`lp-splash-word ${word.className}`} aria-hidden="true">
              {word.text.split('').map((letter) => {
                const index = letterIndex++;
                return <span key={`${word.text}-${index}`} className="lp-splash-letter" style={{ '--i': index }}>{letter}</span>;
              })}
            </span>
          ))}
        </h1>

        <div className="lp-splash-sub" aria-hidden="true">
          <b /><span className="lp-brand-sub">UNJAYA MARKETPLACE</span><b />
        </div>
        <p className="lp-splash-tagline">Belanja Tenang, Dekat dengan Teman</p>
        <div className="lp-splash-dots" aria-hidden="true"><span /><span /><span /></div>
      </div>
    </div>
  );
}

export default function App() {
  // Splash tampil setiap membuka web / APK sebelum beranda (tambahkan ?nosplash di URL untuk melewatinya)
  const [showApkSplash, setShowApkSplash] = useState(() => !new URLSearchParams(window.location.search).has('nosplash'));

  return (
    <AppErrorBoundary>
      <FeedbackProvider isDarkMode={false}>
        <AppContent />
        {showApkSplash && <ApkSplashScreen onComplete={() => setShowApkSplash(false)} />}
      </FeedbackProvider>
    </AppErrorBoundary>
  );
}
