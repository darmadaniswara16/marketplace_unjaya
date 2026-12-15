function InfoModal({ isOpen, onClose, isDarkMode = false }) {
    if (!isOpen) return null;
    const bgSurface = isDarkMode ? '#0f291e' : '#ffffff';
    const borderCol = isDarkMode ? '#234735' : '#d1fae5';
    const textMain = isDarkMode ? '#f0fdf4' : '#0f172a';
    const textMuted = isDarkMode ? '#cbd5e1' : '#475569';
    const titleCol = isDarkMode ? '#facc15' : '#047857';

    return (
        <div
            onClick={onClose}
            className="km-modal-overlay"
            style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(6, 15, 11, 0.78)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1100,
                padding: '16px'
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="km-modal-card"
                style={{
                    backgroundColor: bgSurface,
                    border: `1px solid ${borderCol}`,
                    borderRadius: '22px',
                    padding: '22px',
                    maxWidth: '450px',
                    width: '100%',
                    color: textMain,
                    boxShadow: '0 20px 48px rgba(0, 0, 0, 0.35)'
                }}
            >
                <h3 className="font-display" style={{ color: titleCol, marginTop: 0, marginBottom: '10px', fontSize: '17px', fontWeight: '800' }}>
                    Informasi Fungsi Aplikasi
                </h3>
                <p style={{ fontSize: '13.5px', color: textMuted, lineHeight: '1.62', margin: 0 }}>
                    <strong style={{ color: textMain }}>KampusMarket</strong> adalah platform jual beli barang preloved khusus civitas akademika UNJAYA. Memastikan keamanan transaksi antar mahasiswa melalui verifikasi KTM &amp; Wajah otomatis serta kategori produk yang terstruktur.
                </p>
                <button
                    type="button"
                    onClick={onClose}
                    className="km-btn km-btn-primary"
                    style={{
                        width: '100%',
                        padding: '11px',
                        borderRadius: '12px',
                        fontWeight: '700',
                        marginTop: '16px'
                    }}
                >
                    Tutup
                </button>
            </div>
        </div>
    );
}

export default InfoModal;
