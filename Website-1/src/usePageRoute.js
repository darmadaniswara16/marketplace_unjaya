import { useEffect, useRef } from 'react';

// Setiap menu/fitur punya alamat sendiri (#/...), sehingga tombol Back berfungsi.
export default function usePageRoute(s) {
  const route =
    s.auth ? 'masuk'
    : s.add && s.user ? 'jual'
    : s.chat && s.user ? 'chat'
    : s.info ? 'panduan'
    : s.profile && s.mobile && s.user ? 'profil'
    : s.product ? `produk/${s.product.id || s.product._id}`
    : s.tab === 'tersimpan' && s.user ? 'keranjang'
    : s.tab === 'iklan_saya' ? 'jualanku'
    : s.category !== 'Semua' ? `kategori/${encodeURIComponent(s.category)}`
    : 'beranda';

  const latest = useRef(s);
  const previous = useRef(route);
  useEffect(() => { latest.current = s; });

  useEffect(() => {
    const apply = () => {
      const c = latest.current;
      let [page, arg] = window.location.hash.replace(/^#\/?/, '').split('/');
      if (['jual', 'chat', 'jualanku', 'profil', 'keranjang'].includes(page) && !c.user) page = 'masuk';
      c.set.auth(page === 'masuk');
      c.set.add(page === 'jual');
      c.set.chat(page === 'chat');
      c.set.info(page === 'panduan');
      c.set.profile(page === 'profil');
      c.set.product(page === 'produk'
        ? c.products.find((p) => String(p.id || p._id) === arg) || null
        : null);
      c.set.tab(page === 'keranjang' ? 'tersimpan' : page === 'jualanku' ? 'iklan_saya' : 'semua');
      c.set.category(page === 'kategori' && arg ? decodeURIComponent(arg) : 'Semua');
    };
    if (window.location.hash) apply();
    window.addEventListener('popstate', apply);
    return () => window.removeEventListener('popstate', apply);
  }, []);

  useEffect(() => {
    if (route === previous.current) return;
    const from = previous.current;
    previous.current = route;
    const hash = `#/${route}`;
    if (window.location.hash !== hash) {
      // Menutup halaman = kembali, agar riwayat tidak menumpuk
      if (window.history.state?.from === route) window.history.back();
      else window.history.pushState({ from }, '', hash);
    }
    window.scrollTo({ top: 0 });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelector('.km-page')?.animate(
        [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
        { duration: 280, easing: 'ease-out' }
      );
    }
  }, [route]);
}
