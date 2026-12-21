import { useState } from 'react';

// Daftar nomor halaman dengan elipsis: 1 … 4 5 6 … 12
function buildPages(page, total) {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const pages = new Set([1, total, page - 1, page, page + 1]);
    if (page <= 3) [2, 3, 4].forEach((n) => pages.add(n));
    if (page >= total - 2) [total - 1, total - 2, total - 3].forEach((n) => pages.add(n));
    const sorted = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
    const out = [];
    sorted.forEach((n, i) => {
        if (i > 0 && n - sorted[i - 1] > 1) out.push('gap');
        out.push(n);
    });
    return out;
}

// Hook: potong daftar per halaman. Halaman otomatis kembali ke 1 saat isi daftar berubah (filter/tab/pencarian).
export function usePagedList(items, perPage, resetKey = '') {
    const key = `${resetKey}|${items.length}`;
    const [state, setState] = useState({ key, page: 1 });
    const totalPages = Math.max(1, Math.ceil(items.length / perPage));
    const page = state.key === key ? Math.min(state.page, totalPages) : 1;
    return {
        page,
        totalPages,
        pageItems: items.slice((page - 1) * perPage, page * perPage),
        setPage: (next) => setState({ key, page: next })
    };
}

export default function Pagination({ page, totalPages, onChange, label = 'Halaman daftar barang' }) {
    if (totalPages <= 1) return null;
    return (
        <nav className="lp-pager" aria-label={label}>
            <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Halaman sebelumnya">‹</button>
            {buildPages(page, totalPages).map((n, i) => (n === 'gap'
                ? <span key={`g${i}`} className="lp-pager-gap" aria-hidden="true">…</span>
                : (
                    <button
                        key={n}
                        type="button"
                        className={n === page ? 'is-current' : ''}
                        aria-current={n === page ? 'page' : undefined}
                        aria-label={`Halaman ${n}`}
                        onClick={() => onChange(n)}
                    >{n}</button>
                )))}
            <button type="button" disabled={page === totalPages} onClick={() => onChange(page + 1)} aria-label="Halaman berikutnya">›</button>
        </nav>
    );
}
