import {
    IconShoppingCart,
    IconUser,
    IconMapPin,
    getCategoryIcon
} from './Icons';
import { isOwnerOf } from '../utils/helpers';

export default function ProductCard({ item, onClick, currentUser, isWishlisted, onToggleWishlist, onOpenSeller }) {
    const coverImage = (item.images && item.images.length > 0)
        ? item.images[0]
        : (item.image || 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&q=80');

    const isOwner = isOwnerOf(item, currentUser);
    const isSold = item.status === 'sold';
    const canOpenSeller = Boolean(onOpenSeller && currentUser);

    const price = Number(String(item.price || 0).replace(/\./g, '')).toLocaleString('id-ID');
    const seller = isOwner ? 'Barang kamu' : currentUser ? (item.seller || 'Mahasiswa UNJAYA') : 'Mahasiswa UNJAYA';

    return (
        <article className={`lp-card${isSold ? ' is-sold' : ''}`} tabIndex={0} onClick={() => onClick(item)} onKeyDown={(e) => e.key === 'Enter' && onClick(item)}>
            <div className="lp-card-img">
                <img src={coverImage} alt={item.title} loading="lazy" decoding="async" />
                {isSold && <b className="mk-sold-badge">TERJUAL</b>}
                <span className="lp-card-cat" title={item.category}>{getCategoryIcon(item.category, 14)}</span>
                {!isOwner && !isSold && onToggleWishlist && (
                    <button type="button" className={isWishlisted ? 'is-saved' : ''} aria-label={isWishlisted ? 'Ada di Keranjang' : 'Tambah ke Keranjang'}
                        onClick={(e) => { e.stopPropagation(); onToggleWishlist(item); }}>
                        <IconShoppingCart size={15} />
                    </button>
                )}
            </div>
            <div className="lp-card-body">
                <h4>{item.title}</h4>
                <strong>Rp{price}</strong>
                <small className="lp-card-loc"><IconMapPin size={12} />{item.location || 'Area Kampus UNJAYA'}</small>
                <small
                    className={`lp-card-seller${canOpenSeller ? ' is-link' : ''}`}
                    title={canOpenSeller ? `Lihat profil ${item.seller}` : undefined}
                    onClick={canOpenSeller ? (e) => { e.stopPropagation(); onOpenSeller({ userId: item.userId, name: item.seller }); } : undefined}
                >
                    <i>{(isOwner ? currentUser?.avatarUrl : item.sellerAvatar) ? <img src={isOwner ? currentUser.avatarUrl : item.sellerAvatar} alt="" /> : <IconUser size={11} />}</i>{seller}
                </small>
            </div>
        </article>
    );
}
