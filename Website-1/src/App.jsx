import EditProfile from './components/EditProfile';
import './desktop.css';
import './pages.css';
import { Component, useState, useEffect, useRef } from 'react';
import ProductCatalog from './components/ProductCatalog';
import ProductDetailView from './components/ProductDetailView';
import AuthModal from './components/AuthModal';
import AddProductModal from './components/AddProductModal';
import InfoModal from './components/InfoModal';
import ChatModal from './components/ChatModal';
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
  const PRODUCT_STORAGE_KEY = 'kampus_market_local_products';
  const normalizeText = (value) => String(value || '').trim().toLowerCase();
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

  const readLocalProducts = () => {
    try {
      const stored = JSON.parse(localStorage.getItem(PRODUCT_STORAGE_KEY) || '[]');
      return Array.isArray(stored) ? stored : [];
    } catch {
      return [];
    }
  };

  const mergeUniqueProducts = (...groups) => {
    const result = [];
    const seenKeys = new Set();
    const seenSignatures = new Set();
    groups.flat().forEach((product) => {
      if (!product) return;
      const key = getProductKey(product);
      const signature = getProductSignature(product);
      if ((key && seenKeys.has(key)) || (signature && seenSignatures.has(signature))) return;
      if (key) seenKeys.add(key);
      if (signature) seenSignatures.add(signature);
      result.push(product);
    });
    return result;
  };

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

  useEffect(() => {
    // Filter harga hanya relevan di katalog utama; tutup saat berpindah fitur.
    setIsSortMenuOpen(false);
    setIsFeatureSortMenuOpen(false);
  }, [memberTab]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatSeller, setChatSeller] = useState(null);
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

    // Sinkronkan juga ke riwayat thread ChatModal agar muncul di daftar obrolan / ruang chat penjual
    try {
      const rawThreads = localStorage.getItem('km_chat_threads');
      const parsedThreads = rawThreads ? JSON.parse(rawThreads) : {};
      const existingThread = Array.isArray(parsedThreads[sellerName]) ? parsedThreads[sellerName] : [];
      const syncedMsg = {
        id: `qna-${newEntry.id}`,
        timestamp: newEntry.id,
        sender: 'me',
        text: `[Tanya Penjual · ${product.title}]: ${trimmed}`,
        time: newEntry.timeLabel,
        read: true,
        productCard: {
          productId: prodKey,
          title: product.title || 'Barang Preloved',
          price: product.price || 0,
          image: product.image || (Array.isArray(product.images) ? product.images[0] : ''),
          condition: product.condition || 'Sangat Baik',
          location: product.location || 'Kampus 1 UNJAYA',
          sellerName
        }
      };
      const updatedThreads = {
        ...parsedThreads,
        [sellerName]: [...existingThread, syncedMsg]
      };
      localStorage.setItem('km_chat_threads', JSON.stringify(updatedThreads));
      window.dispatchEvent(new Event('km_chat_threads_updated'));
    } catch {}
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
    const localProducts = readLocalProducts().map(formatProductFromBackend).filter(isNotDeleted);
    try {
      const response = await fetch('http://localhost:5000/api/products');
      const data = await response.json();
      if (data.success && Array.isArray(data.products)) {
        const backendItems = data.products
          .map(formatProductFromBackend)
          .filter(isNotDeleted);
        const existingTitles = new Set(backendItems.map((p) => (p.title || '').toLowerCase()));
        const extras = DEFAULT_PRODUCTS.filter(
          (p) => !existingTitles.has(p.title.toLowerCase()) && isNotDeleted(p)
        );
        setProducts(mergeUniqueProducts(localProducts, backendItems, extras));
      } else {
        setProducts(mergeUniqueProducts(localProducts, DEFAULT_PRODUCTS.filter(isNotDeleted)));
      }
    } catch {
      setProducts(mergeUniqueProducts(localProducts, DEFAULT_PRODUCTS.filter(isNotDeleted)));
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
    setMemberTab('semua');
    setIsUserMenuOpen(false);
    localStorage.removeItem('kampus_market_user');
    showToast({
      type: 'info',
      title: 'Kamu telah keluar dari akun',
      message: 'Sampai jumpa kembali di KampusMarket UNJAYA!'
    });
  };

  const handleProductAdded = (newProductFromBackend) => {
    if (newProductFromBackend) {
      const enriched = {
        ...formatProductFromBackend(newProductFromBackend),
        seller: currentUser?.name || newProductFromBackend.seller || 'Mahasiswa UNJAYA',
        sellerEmail: currentUser?.email || '',
        sellerNpm: currentUser?.npm || newProductFromBackend.sellerNpm || newProductFromBackend.seller_npm || '',
        userId: currentUser?.id || newProductFromBackend.userId || newProductFromBackend.user_id || null,
        prodi: currentUser?.prodi || newProductFromBackend.prodi || 'Sistem Informasi (S-1)'
      };
      const nextProducts = mergeUniqueProducts([enriched], products);
      setProducts(nextProducts);
      try {
        const localProducts = mergeUniqueProducts([enriched], readLocalProducts());
        localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(localProducts.slice(0, 60)));
      } catch {}
      setSelectedCategory('Semua');
      setSearchTerm('');
      setMemberTab('iklan_saya');
    } else {
      fetchProducts();
    }
  };

  const handleDeleteProduct = async (targetProductOrId) => {
    const targetObj = typeof targetProductOrId === 'object' && targetProductOrId !== null
      ? targetProductOrId
      : products.find((p) => String(p._id || p.id) === String(targetProductOrId));
    const idStr = typeof targetProductOrId === 'object' && targetProductOrId !== null
      ? getProductKey(targetProductOrId)
      : String(targetProductOrId);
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
        const s = getProductSignature(p);
        return (!idStr || k !== idStr) && (!sigStr || s !== sigStr);
      })
    );

    if (selectedProduct && (getProductKey(selectedProduct) === idStr || (sigStr && getProductSignature(selectedProduct) === sigStr))) {
      setSelectedProduct(null);
    }

    if (idStr) {
      try {
        await fetch(`http://localhost:5000/api/products/${encodeURIComponent(idStr)}`, {
          method: 'DELETE'
        });
      } catch {}
    }
  };

  const handleToggleWishlist = (item) => {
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
        setSelectedProduct(null);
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
    accentGreen: isDarkMode ? '#34d399' : '#059669',
    accentGold: isDarkMode ? '#fbbf24' : '#d97706',
    dropdownBg: isDarkMode ? '#12261d' : '#ffffff'
  };

  const parsePrice = (val) => Number(String(val || 0).replace(/\./g, '')) || 0;

  const isMyProduct = (item) => {
    if (!currentUser) return false;
    return (
      (item.sellerEmail && item.sellerEmail === currentUser.email) ||
      (item.seller && currentUser.name && item.seller.toLowerCase() === currentUser.name.toLowerCase())
    );
  };

  const myProductsCount = currentUser ? products.filter(isMyProduct).length : 0;
  const savedProductsCount = products.filter((p) => wishlistIds.includes(String(p.id || p._id))).length;

  const filteredProducts = products
    .filter((item) => {
      if (memberTab === 'tersimpan') {
        if (!wishlistIds.includes(String(item.id || item._id))) return false;
      }
      if (currentUser && memberTab === 'iklan_saya') {
        if (!isMyProduct(item)) return false;
      }

      const matchesSearch =
        (item.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.description || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'Semua' || normalizeText(item.category) === normalizeText(selectedCategory);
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
    setSelectedProduct(null);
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
            ? `radial-gradient(620px circle at ${pointerPos.x}% ${pointerPos.y}%, rgba(52, 211, 153, 0.13), rgba(251, 191, 36, 0.05) 42%, transparent 72%)`
            : `radial-gradient(620px circle at ${pointerPos.x}% ${pointerPos.y}%, rgba(16, 185, 129, 0.12), rgba(251, 191, 36, 0.09) 42%, transparent 72%)`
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
              setSelectedProduct(null);
              setSelectedCategory('Semua');
              setMemberTab('semua');
              setSearchTerm('');
            }}
            style={{ display: 'flex', alignItems: 'center', gap: '11px', cursor: 'pointer', flexShrink: 0 }}
          >
            <img
              src="/unjaya-marketplace-logo.png"
              alt="Logo UNJAYA Marketplace"
              className="km-nav-logo-img"
              style={{
                width: '40px', height: '40px', borderRadius: '12px',
                objectFit: 'cover',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.24)'
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.15 }}>
              <span className="font-display km-nav-brand-title" style={{ fontSize: '19px', fontWeight: '800', color: theme.textMain, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
                Kampus<span style={{ color: theme.accentGreen }}>Market</span>
              </span>
              <span className="km-nav-brand-badge" style={{
                marginTop: '2px',
                color: theme.accentGold,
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
              onClick={() => {
                setSelectedProduct(null);
                setMemberTab((prev) => (prev === 'tersimpan' ? 'semua' : 'tersimpan'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              title="Keranjang Belanja"
              aria-label="Keranjang Belanja"
              className="km-btn km-cart-subbar-btn"
              style={{
                height: '40px',
                padding: '0 12px',
                borderRadius: '9999px',
                backgroundColor: memberTab === 'tersimpan' ? '#10b981' : theme.cardBg,
                color: memberTab === 'tersimpan' ? '#ffffff' : theme.textMain,
                border: `1px solid ${memberTab === 'tersimpan' ? '#10b981' : theme.border}`,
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
                    : (isDarkMode ? 'rgba(52, 211, 153, 0.18)' : '#ecfdf5'),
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
                      background: 'linear-gradient(135deg, #34d399 0%, #059669 100%)',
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
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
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
                                border: '2px solid #2f7d5b'
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '52px',
                                height: '52px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #34d399 0%, #059669 100%)',
                                color: '#062016',
                                fontWeight: '800',
                                fontSize: '18px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: '2px solid rgba(52, 211, 153, 0.45)'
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
                          <div style={{ fontSize: '14.5px', fontWeight: '800', color: theme.textMain, lineHeight: 1.25, wordBreak: 'break-word' }}>
                            {currentUser.name || 'Mahasiswa UNJAYA'}
                          </div>
                          <div style={{ fontSize: '11.5px', fontWeight: '600', color: theme.accentGreen, marginTop: '2px' }}>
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
                          border: `1px solid ${theme.border}`,
                          backgroundColor: theme.cardBg,
                          color: theme.textMuted,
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
                  ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.18) 0%, rgba(5, 150, 105, 0.12) 100%)'
                  : theme.cardBg,
                color: currentUser ? theme.accentGreen : theme.textMain,
                border: `1px solid ${currentUser ? 'rgba(16, 185, 129, 0.45)' : theme.border}`,
                height: '38px',
                padding: '0 13px',
                borderRadius: '9999px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: '700'
              }}
            >
              <IconMessageCircle size={16} />
              <span className="km-nav-btn-label">Chat</span>
            </button>
          </div>
        </div>

      </nav>

      {/* ================= KONTEN UTAMA ================= */}
      {selectedProduct ? (
        <ProductDetailView
          product={selectedProduct}
          onBack={() => setSelectedProduct(null)}
          currentUser={currentUser}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          theme={theme}
          isWishlisted={wishlistIds.includes(String(selectedProduct.id || selectedProduct._id))}
          onToggleWishlist={handleToggleWishlist}
          onDeleteProduct={handleDeleteProduct}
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
                background: 'radial-gradient(circle, rgba(52, 211, 153, 0.22) 0%, rgba(52, 211, 153, 0) 70%)',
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
                  color: '#fef08a',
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
                    background: 'linear-gradient(135deg, #fde047 0%, #fbbf24 100%)',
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
                        backgroundColor: isDarkMode ? 'rgba(16, 185, 129, 0.14)' : '#ecfdf5',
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
                          backgroundColor: isDarkMode ? 'rgba(16, 185, 129, 0.14)' : '#ecfdf5',
                          border: '1px solid rgba(16, 185, 129, 0.25)',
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
                <div ref={categoryRailRef} className="km-tokped-menu-grid">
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
                          backgroundColor: active ? (isDarkMode ? 'rgba(16, 185, 129, 0.14)' : '#ecfdf5') : 'transparent',
                          border: `1px solid ${active ? 'rgba(16, 185, 129, 0.38)' : 'transparent'}`
                        }}
                      >
                        <div
                          className="km-tokped-icon-box"
                          style={{
                            backgroundColor: active ? '#10b981' : '#f1f5f3',
                            color: active ? '#ffffff' : theme.accentGreen,
                            border: `1px solid ${active ? '#10b981' : theme.border}`,
                            boxShadow: active ? '0 6px 14px rgba(16, 185, 129, 0.28)' : 'none'
                          }}
                        >
                          {getCategoryIcon(catName, 20)}
                        </div>
                        <span className="km-tokped-menu-label">{catName}</span>
                      </button>
                    );
                  })}
                </div>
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
                        border: `1px solid ${isSortMenuOpen ? '#10b981' : theme.border}`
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
                          { value: 'terbaru', label: 'Terbaru', desc: 'Paling baru' },
                          { value: 'termurah', label: 'Termurah', desc: 'Paling hemat' },
                          { value: 'termahal', label: 'Termahal', desc: 'Harga tertinggi' }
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
                                <span className="km-sort-option-title" style={{ color: active ? '#059669' : theme.textMain }}>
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Breadcrumb / Tombol Kembali Ringkas */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
                  <div ref={featureSortMenuRef} className="km-sort-dropdown km-feature-sort-control" style={{ position: 'relative' }}>
                    <button
                      type="button"
                      onClick={() => setIsFeatureSortMenuOpen((prev) => !prev)}
                      aria-expanded={isFeatureSortMenuOpen}
                      aria-label="Urutkan barang"
                      className={`km-sort-trigger km-sort-trigger-compact ${isFeatureSortMenuOpen ? 'is-open' : ''}`}
                      style={{
                        backgroundColor: theme.surfaceBg,
                        color: theme.textMain,
                        border: `1px solid ${isFeatureSortMenuOpen ? '#10b981' : theme.border}`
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
                          { value: 'terbaru', label: 'Terbaru', desc: 'Paling baru' },
                          { value: 'termurah', label: 'Termurah', desc: 'Paling hemat' },
                          { value: 'termahal', label: 'Termahal', desc: 'Harga tertinggi' }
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
                                <span className="km-sort-option-title" style={{ color: active ? '#059669' : theme.textMain }}>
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
                className="km-feature-head"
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
                        ? (isDarkMode ? 'rgba(16, 185, 129, 0.16)' : '#ecfdf5')
                        : (isDarkMode ? 'rgba(251, 191, 36, 0.16)' : '#fef3c7'),
                      border: `1px solid ${memberTab === 'tersimpan'
                        ? (isDarkMode ? 'rgba(52, 211, 153, 0.35)' : '#a7f3d0')
                        : (isDarkMode ? 'rgba(251, 191, 36, 0.35)' : '#fde68a')}`,
                      color: memberTab === 'tersimpan' ? '#10b981' : '#f59e0b',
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
                    style={{ padding: '11px 20px', fontSize: '13.5px', boxShadow: '0 8px 20px rgba(16, 185, 129, 0.25)' }}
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
                        color: '#059669',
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
          {memberTab !== 'semua' && filteredProducts.length === 0 ? (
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
                    color: memberTab === 'tersimpan' ? '#059669' : '#d97706',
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
                  src="/unjaya-marketplace-logo.png"
                  alt="Logo UNJAYA Marketplace"
                  style={{
                    width: '38px', height: '38px', borderRadius: '11px',
                    objectFit: 'cover'
                  }}
                />
                <span className="font-display" style={{ fontSize: '20px', fontWeight: '800', color: '#ffffff' }}>
                  Kampus<span style={{ color: '#34d399' }}>Market</span>
                </span>
              </div>

              <p style={{ margin: 0, fontSize: '13.5px', color: '#f1f5f9', lineHeight: '1.65', maxWidth: '300px' }}>
                Ruang jual beli barang preloved sesama mahasiswa <strong style={{ color: '#fde047', fontWeight: '600' }}>UNJAYA</strong>.
              </p>

              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                backgroundColor: 'rgba(255, 255, 255, 0.10)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: '#fef08a',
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
                  <span style={{ color: '#34d399', marginTop: '2px', flexShrink: 0 }}>
                    <IconMapPin size={15} />
                  </span>
                  <div style={{ fontSize: '12.5px', lineHeight: '1.5' }}>
                    <div style={{ fontWeight: '700', color: '#ffffff' }}>Kampus 1 (Ringroad Barat)</div>
                    <div style={{ color: '#cbd5e1' }}>Jl. Siliwangi, Banyuraden, Gamping, Sleman</div>
                  </div>
                </div>

                <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.12)' }} />

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '9px' }}>
                  <span style={{ color: '#fde047', marginTop: '2px', flexShrink: 0 }}>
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
            <span>© {new Date().getFullYear()} KampusMarket UNJAYA</span>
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
          <div
            style={{
              background: isDarkMode
                ? 'linear-gradient(135deg, #132d22 0%, #0f231a 100%)'
                : 'linear-gradient(135deg, #064e3b 0%, #065f46 100%)',
              borderRadius: '22px',
              padding: '20px 18px',
              color: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              boxShadow: '0 14px 32px rgba(6, 78, 59, 0.25)'
            }}
          >
            <div style={{ position: 'relative', marginBottom: '12px' }}>
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name || 'Foto Profil'}
                  style={{
                    width: '82px',
                    height: '82px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '3px solid #5a9e7c'
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '82px',
                    height: '82px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #5a9e7c 0%, #2f7d5b 100%)',
                    color: '#062016',
                    fontWeight: '800',
                    fontSize: '26px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '3px solid rgba(255,255,255,0.28)'
                  }}
                >
                  {getUserInitials(currentUser)}
                </div>
              )}
              <button
                type="button"
                onClick={() => setIsEditProfile(true)}
                aria-label="Ubah Foto Profil"
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: '#fbbf24',
                  color: '#14221b',
                  border: '2px solid #064e3b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  padding: 0
                }}
              >
                <IconCamera size={13} />
              </button>
            </div>

            <div style={{ fontSize: '18px', fontWeight: '800', lineHeight: 1.25 }}>
              {currentUser.name || 'Mahasiswa UNJAYA'}
            </div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#a7f3d0', marginTop: '4px' }}>
              {currentUser.prodi || 'Mahasiswa Aktif'}
            </div>
            <span
              style={{
                marginTop: '10px',
                fontSize: '11px',
                fontWeight: '700',
                backgroundColor: 'rgba(255,255,255,0.14)',
                color: '#f0dca0',
                padding: '4px 12px',
                borderRadius: '9999px'
              }}
            >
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
            setSelectedProduct(null);
            setMemberTab('semua');
            setSelectedCategory('Semua');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="km-bottom-nav-item"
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
            setSelectedProduct(null);
            setMemberTab('tersimpan');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="km-bottom-nav-item"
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
            setSelectedProduct(null);
            setMemberTab('iklan_saya');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="km-bottom-nav-item"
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
        onClose={() => {
          setIsChatOpen(false);
          try {
            const raw = localStorage.getItem('km_product_qna');
            if (raw) setProductQna(JSON.parse(raw));
          } catch {}
        }}
        currentUser={currentUser}
        onOpenAuth={() => {
          setIsChatOpen(false);
          setIsAuthModalOpen(true);
        }}
        products={products}
        initialSeller={chatSeller}
        theme={theme}
        productQna={productQna}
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

export default function App() {
  return (
    <AppErrorBoundary>
      <FeedbackProvider isDarkMode={false}>
        <AppContent />
      </FeedbackProvider>
    </AppErrorBoundary>
  );
}
