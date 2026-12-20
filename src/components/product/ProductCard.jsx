import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCategories } from '@/hooks/useShop';
import { formatPrice, calculateDiscount, getProductPrimaryImage } from '@/lib/utils';
export default function ProductCard({ product, onQuickView }) {
    const { addItem, isInCart } = useCart();
    const { toggleWishlist, isWishlisted } = useWishlist();
    const { data: categories = [] } = useCategories({ isActive: true });
    const [isHovered, setIsHovered] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [primaryError, setPrimaryError] = useState(false);

    const categorySlug = typeof product.category === 'object' && product.category !== null
        ? (product.category.slug || product.category.id || '')
        : (product.category || '');
    const matchedCategory = categories.find(c => (c.slug || c.id || '').toLowerCase() === categorySlug.toLowerCase());
    const categoryLabel = typeof product.category === 'object' && product.category !== null
        ? (product.category.name || categorySlug)
        : (matchedCategory?.name || matchedCategory?.label || product.category);

    const isNewArrival = product.is_new_arrival ?? product.isNewArrival;
    const isBestSeller = product.is_best_seller ?? product.isBestSeller;
    const isOutOfStock = product.in_stock === false || product.inStock === false || Number(product.stock_quantity) === 0;
    const resolvedPrimaryUrl = getProductPrimaryImage(product);
    const primaryImageUrl = primaryError ? '' : resolvedPrimaryUrl;

    useEffect(() => {
        setImageLoaded(false);
        setPrimaryError(false);
    }, [resolvedPrimaryUrl]);
    const hasOffer = product.offer_price !== null && product.offer_price !== undefined && product.offer_price < product.price;
    const discount = hasOffer ? calculateDiscount(product.price, product.offer_price) : 0;
    const displayPrice = hasOffer ? product.offer_price : product.price;
    const wishlisted = isWishlisted(product.id);
    const inCart = isInCart(product.id);
    return (<motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} onHoverStart={() => setIsHovered(true)} onHoverEnd={() => setIsHovered(false)} style={{
            backgroundColor: 'white',
            borderRadius: '1rem',
            overflow: 'hidden',
            border: '1px solid #F0EDE8',
            transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            transform: isHovered ? 'translateY(-6px)' : 'translateY(0)',
            boxShadow: isHovered
                ? '0 20px 60px rgba(0,0,0,0.1), 0 8px 24px rgba(0,0,0,0.06)'
                : '0 1px 3px rgba(0,0,0,0.04)',
            position: 'relative',
        }}>
      {/* Image Container */}
      <Link to={`/product/${product.slug}`} style={{ display: 'block', textDecoration: 'none' }}>
        <div style={{ position: 'relative', paddingBottom: '110%', backgroundColor: '#F5F3F0', overflow: 'hidden' }}>
          {/* Loading Skeleton */}
          {primaryImageUrl && !imageLoaded && (<div className="skeleton" style={{ position: 'absolute', inset: 0 }}/>)}

          {/* Primary Image */}
          {primaryImageUrl && (<img src={primaryImageUrl} alt={product.name} onLoad={() => setImageLoaded(true)} onError={() => { setPrimaryError(true); setImageLoaded(true); }} style={{
                position: 'absolute', inset: 0,
                width: '100%', height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                transform: isHovered ? 'scale(1.04)' : 'scale(1)',
            }}/>)}

          {/* Placeholder */}
          {!primaryImageUrl && (<div style={{
                position: 'absolute', inset: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#C8A24F', fontSize: '3rem',
            }}>
              ✦
            </div>)}

          {/* Badges */}
          <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
            {isNewArrival && (<span className="badge-gold">New</span>)}
            {isBestSeller && (<span style={{
                background: 'var(--color-primary)', color: '#C8A24F',
                padding: '0.2rem 0.75rem', borderRadius: '9999px',
                fontSize: '0.65rem', fontWeight: 600,
                letterSpacing: '0.1em', textTransform: 'uppercase',
                fontFamily: 'Poppins, sans-serif',
            }}>
                Best Seller
              </span>)}
            {hasOffer && (<span className="badge-sale">-{discount}%</span>)}
            {isOutOfStock && (<span style={{
                background: '#333333', color: '#FAF9F7',
                padding: '0.2rem 0.75rem', borderRadius: '9999px',
                fontSize: '0.65rem', fontWeight: 600,
                letterSpacing: '0.08em', textTransform: 'uppercase',
                fontFamily: 'Poppins, sans-serif',
            }}>
                Out of Stock
              </span>)}
          </div>

          {/* Quick Actions (hover) */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }} transition={{ duration: 0.25 }} style={{
            position: 'absolute', bottom: '0.75rem', left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex', gap: '0.5rem',
            pointerEvents: isHovered ? 'auto' : 'none',
            whiteSpace: 'nowrap',
        }}>
            {onQuickView && (<button onClick={e => { e.preventDefault(); onQuickView(product); }} aria-label="Quick view" style={{
                display: 'flex', alignItems: 'center', gap: '0.375rem',
                padding: '0.5rem 0.875rem',
                background: 'rgba(255,255,255,0.95)',
                backdropFilter: 'blur(8px)',
                border: 'none', borderRadius: '9999px',
                fontFamily: 'Poppins, sans-serif', fontSize: '0.72rem',
                fontWeight: 500, cursor: 'pointer', color: '#333333',
                transition: 'all 0.2s',
                boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
            }} onMouseEnter={e => {
                const el = e.currentTarget;
                el.style.background = 'var(--color-gold-dark)';
                el.style.color = '#FFF9EF';
            }} onMouseLeave={e => {
                const el = e.currentTarget;
                el.style.background = 'rgba(255,255,255,0.95)';
                el.style.color = '#333333';
            }}>
                <Eye size={14}/>
                Quick View
              </button>)}
          </motion.div>
        </div>
      </Link>

      {/* Wishlist Button */}
      <button onClick={() => toggleWishlist(product)} aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'} style={{
            position: 'absolute', top: '0.75rem', right: '0.75rem',
            width: '36px', height: '36px',
            background: wishlisted ? '#C8A24F' : 'rgba(255,255,255,0.9)',
            backdropFilter: 'blur(8px)',
            border: wishlisted ? 'none' : '1px solid rgba(255,255,255,0.8)',
            borderRadius: '50%', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.25s ease',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }} onMouseEnter={e => {
            if (!wishlisted)
                e.currentTarget.style.background = '#fff0d6';
        }} onMouseLeave={e => {
            if (!wishlisted)
                e.currentTarget.style.background = 'rgba(255,255,255,0.9)';
        }}>
        <Heart size={16} style={{
            color: wishlisted ? 'white' : '#C8A24F',
            fill: wishlisted ? 'white' : 'none',
            transition: 'all 0.25s',
        }}/>
      </button>

      {/* Product Info */}
      <div style={{ padding: '1rem 1.125rem 1.25rem' }}>
        {categoryLabel && (<p style={{
                fontFamily: 'Poppins, sans-serif', fontSize: '0.65rem',
                fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase',
                color: '#C8A24F', marginBottom: '0.375rem',
            }}>
            {categoryLabel}
          </p>)}

        <Link to={`/product/${product.slug}`} style={{ textDecoration: 'none' }}>
          <h3 style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '1.1rem', fontWeight: 500, color: 'var(--color-primary)',
            marginBottom: '0.5rem', lineHeight: 1.3,
            transition: 'color 0.25s',
        }} onMouseEnter={e => e.currentTarget.style.color = '#C8A24F'} onMouseLeave={e => e.currentTarget.style.color = 'var(--color-primary)'}>
            {product.name}
          </h3>
        </Link>

        {/* Price Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.875rem' }}>
          <span style={{
            fontFamily: 'Poppins, sans-serif', fontSize: '1rem',
            fontWeight: 600, color: 'var(--color-primary)',
        }}>
            {formatPrice(displayPrice)}
          </span>
          {hasOffer && (<span style={{
                fontFamily: 'Poppins, sans-serif', fontSize: '0.825rem',
                color: '#BBBBBB', textDecoration: 'line-through',
            }}>
              {formatPrice(product.price)}
            </span>)}
        </div>

        {/* Add to Cart */}
        <button onClick={() => addItem(product)} aria-label={`Add ${product.name} to cart`} style={{
            width: '100%', display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: '0.5rem',
            padding: '0.625rem', borderRadius: '9999px',
            backgroundColor: inCart ? 'var(--color-gold)' : 'var(--color-gold-dark)',
            color: '#FFF9EF', border: 'none', cursor: 'pointer',
            fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem',
            fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase',
            transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        }} onMouseEnter={e => {
            const el = e.currentTarget;
            if (!inCart)
                el.style.backgroundColor = 'var(--color-gold)';
        }} onMouseLeave={e => {
            const el = e.currentTarget;
            if (!inCart)
                el.style.backgroundColor = 'var(--color-gold-dark)';
        }}>
          <ShoppingBag size={14}/>
          {inCart ? 'Added to Cart' : 'Add to Cart'}
        </button>
      </div>
    </motion.div>);
}
