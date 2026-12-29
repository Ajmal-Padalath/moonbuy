import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, ArrowLeft, MessageCircle, ShieldCheck, Truck, RotateCcw, CheckCircle2, XCircle, Tag } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useProduct, useRelatedProducts, useCategory } from '@/hooks/useShop';
import { formatPrice, calculateDiscount, getProductPrimaryImage } from '@/lib/utils';
import SEOHead from '@/components/common/SEOHead';
import ProductCard from '@/components/product/ProductCard';
import { BRAND } from '@/constants';

export default function ProductPage() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { addItem, isInCart } = useCart();
    const { toggleWishlist, isWishlisted } = useWishlist();

    const { data: product, isLoading } = useProduct(slug || '');
    const categorySlug = typeof product?.category === 'string'
        ? product.category
        : (product?.category?.slug || product?.category?.id || '');
    const { data: category } = useCategory(categorySlug);
    const { data: relatedProducts = [] } = useRelatedProducts(product?.id || '', categorySlug);

    const [activeImageIdx, setActiveImageIdx] = useState(0);
    const [isZoomed, setIsZoomed] = useState(false);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        setActiveImageIdx(0);
    }, [slug]);

    if (isLoading) {
        return (
            <div style={{ backgroundColor: '#FAF9F7', minHeight: '80vh', padding: '4rem 0' }}>
                <div className="container-luxury">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14">
                        <div style={{ height: '480px', borderRadius: '1.25rem' }} className="skeleton" />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            <div style={{ height: '32px', width: '40%', borderRadius: '0.5rem' }} className="skeleton" />
                            <div style={{ height: '48px', width: '80%', borderRadius: '0.5rem' }} className="skeleton" />
                            <div style={{ height: '140px', borderRadius: '0.75rem' }} className="skeleton" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div style={{ padding: '8rem 2rem', textAlign: 'center', backgroundColor: '#FAF9F7' }}>
                <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.5rem', marginBottom: '1rem' }}>Product Not Found</h1>
                <p style={{ fontFamily: 'Poppins, sans-serif', color: '#888888', marginBottom: '2rem' }}>The product you are looking for does not exist or has been removed.</p>
                <Link to="/collections" className="btn-gold">Go to Collections</Link>
            </div>
        );
    }

    const categoryName = category?.name || (typeof product.category === 'object' ? product.category?.name : categorySlug) || 'Exclusive Jewellery';
    const stockQty = product.stock_quantity !== undefined && product.stock_quantity !== null ? Number(product.stock_quantity) : null;
    const isOutOfStock = product.in_stock === false || product.inStock === false || stockQty === 0;
    const isLowStock = !isOutOfStock && stockQty !== null && stockQty <= 5;
    const tags = Array.isArray(product.tags) ? product.tags : [];

    const latestImage = getProductPrimaryImage(product);
    const productImages = latestImage ? [latestImage] : [];
    const primaryImage = productImages[activeImageIdx] || productImages[0] || '';
    const hasOffer = product.offer_price !== null && product.offer_price !== undefined && product.offer_price < product.price;
    const discount = hasOffer ? calculateDiscount(product.price, product.offer_price) : 0;
    const displayPrice = hasOffer ? product.offer_price : product.price;
    const inCart = isInCart(product.id);
    const wishlisted = isWishlisted(product.id);
    const handleMouseMove = (e) => {
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;
        setMousePos({ x, y });
    };
    const handleBuyNow = () => {
        if (!inCart) {
            addItem(product);
        }
        navigate('/checkout');
    };
    const whatsappMessage = encodeURIComponent(`Hi IMoonbuyTHAL, I'm interested in buying: ${product.name} (SKU: ${product.sku || product.id}) priced at ${formatPrice(displayPrice)}. Please share availability.`);
    return (<>
      <SEOHead title={`${product.name} – Moonbuy`} description={product.short_description || product.description} ogImage={primaryImage} ogType="product"/>

      <div style={{ backgroundColor: '#FAF9F7', minHeight: '100vh', padding: '3.5rem 0' }}>
        <div className="container-luxury">
          {/* Breadcrumb & Back Link */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
            <Link to="/collections" style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem',
              fontWeight: 500, color: '#C8A24F', textDecoration: 'none',
              transition: 'all 0.2s',
            }} onMouseEnter={e => (e.currentTarget.style.transform = 'translateX(-4px)')} onMouseLeave={e => (e.currentTarget.style.transform = 'none')}>
              <ArrowLeft size={16}/> Back to Collections
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', color: '#888888' }}>
              <Link to="/collections" style={{ color: '#888888', textDecoration: 'none' }}>Collections</Link>
              <span>/</span>
              {categorySlug ? (
                <Link to={`/category/${categorySlug}`} style={{ color: '#C8A24F', textDecoration: 'none', fontWeight: 500 }}>
                  {categoryName}
                </Link>
              ) : (
                <span>{categoryName}</span>
              )}
              <span>/</span>
              <span style={{ color: 'var(--color-primary)', fontWeight: 500 }}>{product.name}</span>
            </div>
          </div>

          {/* Core Info Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 mb-16">
            {/* Left: Images Column */}
            <div>
              {/* Main Image Frame (Zoomable) */}
              <div onMouseMove={handleMouseMove} onMouseEnter={() => primaryImage && setIsZoomed(true)} onMouseLeave={() => setIsZoomed(false)} style={{
            position: 'relative', paddingBottom: '110%',
            borderRadius: '1.25rem', overflow: 'hidden',
            backgroundColor: '#F5F3F0', border: '1px solid #E8E4DE',
            cursor: primaryImage ? 'zoom-in' : 'default',
        }}>
                {primaryImage ? (
                  <img src={primaryImage} alt={product.name} style={{
                    position: 'absolute', inset: 0,
                    width: '100%', height: '100%',
                    objectFit: 'cover',
                    transition: isZoomed ? 'none' : 'transform 0.5s ease',
                    transform: isZoomed ? 'scale(1.8)' : 'scale(1)',
                    transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
                  }}/>
                ) : (
                  <div style={{
                    position: 'absolute', inset: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#C8A24F', fontSize: '4rem',
                  }}>
                    ✦
                  </div>
                )}

                {/* Offer Badge inside Image */}
                {hasOffer && (<span className="badge-sale" style={{ position: 'absolute', top: '1rem', left: '1rem' }}>
                    Sale
                  </span>)}
              </div>

              {/* Thumbnails row */}
              {productImages.length > 1 && (<div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                  {productImages.map((imgUrl, idx) => (<button key={idx} onClick={() => setActiveImageIdx(idx)} style={{
                    width: '72px', height: '72px', borderRadius: '0.5rem',
                    overflow: 'hidden', border: idx === activeImageIdx ? '2px solid #C8A24F' : '1px solid #E8E4DE',
                    padding: 0, cursor: 'pointer', backgroundColor: 'transparent',
                    transition: 'border 0.25s',
                }}>
                      <img src={imgUrl} alt={`gallery view ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
                    </button>))}
                </div>)}
            </div>

            {/* Right: details info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                {categorySlug ? (
                  <Link
                    to={`/category/${categorySlug}`}
                    className="text-label"
                    style={{ marginBottom: '0.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none' }}
                  >
                    <Tag size={12} /> {categoryName}
                  </Link>
                ) : (
                  <span className="text-label" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>
                    {categoryName}
                  </span>
                )}
                <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 4vw, 2.75rem)', fontWeight: 400, color: 'var(--color-primary)', lineHeight: 1.2 }}>
                  {product.name}
                </h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                  {product.sku && (
                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', color: '#888888' }}>
                      SKU: {product.sku}
                    </p>
                  )}
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    fontFamily: 'Poppins, sans-serif',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    padding: '0.2rem 0.65rem',
                    borderRadius: '9999px',
                    backgroundColor: isOutOfStock ? '#FFEBEE' : (isLowStock ? '#FFF3E0' : '#E8F5E9'),
                    color: isOutOfStock ? '#C62828' : (isLowStock ? '#E65100' : '#2E7D32'),
                  }}>
                    {isOutOfStock ? <XCircle size={12} /> : <CheckCircle2 size={12} />}
                    {isOutOfStock
                      ? 'Out of Stock'
                      : isLowStock
                        ? `Only ${stockQty} left in stock`
                        : 'In Stock'}
                  </span>
                </div>
              </div>

              {/* Price Details */}
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem', borderBottom: '1px solid #E8E4DE', paddingBottom: '1.25rem' }}>
                <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.75rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                  {formatPrice(displayPrice)}
                </span>
                {hasOffer && (<>
                    <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.1rem', color: '#BBBBBB', textDecoration: 'line-through' }}>
                      {formatPrice(product.price)}
                    </span>
                    <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.875rem', color: '#2E7D32', fontWeight: 600 }}>
                      Save {discount}%
                    </span>
                  </>)}
              </div>

              {/* Description */}
              <div>
                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.25rem', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
                  Description
                </h2>
                {product.short_description && (
                  <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.92rem', fontWeight: 500, color: 'var(--color-primary)', lineHeight: 1.6, marginBottom: '0.5rem' }}>
                    {product.short_description}
                  </p>
                )}
                {product.description && (
                  <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', color: '#555555', lineHeight: 1.7 }}>
                    {product.description}
                  </p>
                )}
              </div>

              {/* Category Details Card */}
              {category && (
                <div style={{
                  backgroundColor: 'white',
                  border: '1px solid #E8E4DE',
                  borderRadius: '0.75rem',
                  padding: '0.875rem 1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}>
                  <div>
                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#C8A24F' }}>
                      Category: {category.name}
                    </p>
                    {category.description && (
                      <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.76rem', color: '#666666', marginTop: '0.2rem' }}>
                        {category.description}
                      </p>
                    )}
                  </div>
                  <Link
                    to={`/category/${category.slug || category.id}`}
                    style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#C8A24F', textDecoration: 'none', whiteSpace: 'nowrap' }}
                  >
                    View Category →
                  </Link>
                </div>
              )}

              {/* Tags */}
              {tags.length > 0 && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {tags.map((tag, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontFamily: 'Poppins, sans-serif',
                        fontSize: '0.7rem',
                        color: '#666666',
                        backgroundColor: 'white',
                        border: '1px solid #E8E4DE',
                        borderRadius: '9999px',
                        padding: '0.2rem 0.65rem',
                      }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Specifications */}
              {product.specifications && Object.keys(product.specifications).length > 0 && (<div>
                  <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.25rem', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '0.75rem' }}>
                    Specifications
                  </h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', backgroundColor: 'white', border: '1px solid #FAF9F7', borderRadius: '0.75rem', padding: '1rem' }}>
                    {Object.entries(product.specifications).map(([key, val]) => (<div key={key} className="grid grid-cols-1 sm:grid-cols-[120px_1fr] text-xs font-poppins gap-1 sm:gap-2">
                        <span style={{ color: '#888888', fontWeight: 500 }}>{key}</span>
                        <span style={{ color: '#333333' }}>{val}</span>
                      </div>))}
                  </div>
                </div>)}

              {/* Purchase Actions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', marginTop: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button
                    onClick={() => addItem(product)}
                    disabled={isOutOfStock}
                    className="btn-primary"
                    style={{
                      flex: 1,
                      padding: '1rem',
                      opacity: isOutOfStock ? 0.55 : 1,
                      cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                    }}
                  >
                    <ShoppingBag size={16}/>
                    <span>{isOutOfStock ? 'Out of Stock' : (inCart ? 'In Your Cart' : 'Add to Cart')}</span>
                  </button>

                  <button onClick={() => toggleWishlist(product)} aria-label="Wishlist" style={{
            width: '52px', height: '52px', borderRadius: '50%',
            border: '1px solid #E8E4DE', backgroundColor: wishlisted ? '#C8A24F' : 'white',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            transition: 'all 0.25s',
        }}>
                    <Heart size={20} style={{ color: wishlisted ? 'white' : '#C8A24F', fill: wishlisted ? 'white' : 'none' }}/>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={handleBuyNow}
                    disabled={isOutOfStock}
                    className="btn-gold"
                    style={{
                      padding: '0.9rem',
                      opacity: isOutOfStock ? 0.55 : 1,
                      cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {isOutOfStock ? 'Currently Unavailable' : 'Buy It Now'}
                  </button>

                  <a href={`https://wa.me/${BRAND.whatsapp}?text=${whatsappMessage}`} target="_blank" rel="noopener noreferrer" style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
            padding: '0.9rem', backgroundColor: '#25D366', color: 'white', textDecoration: 'none',
            borderRadius: '9999px', fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem',
            fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase',
            transition: 'background 0.25s',
        }} onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#1ebd59')} onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#25D366')}>
                    <MessageCircle fill="white" size={16}/>
                    WhatsApp Enquiry
                  </a>
                </div>
              </div>

              {/* Guarantees */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginTop: '1.5rem', borderTop: '1px solid #E8E4DE', paddingTop: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '0.5rem' }}>
                  <ShieldCheck size={20} style={{ color: '#C8A24F', marginBottom: '0.5rem' }}/>
                  <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-primary)' }}>Certified Quality</p>
                  <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.65rem', color: '#888888', marginTop: '0.125rem' }}>Inspected prior to boxing</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '0.5rem' }}>
                  <Truck size={20} style={{ color: '#C8A24F', marginBottom: '0.5rem' }}/>
                  <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-primary)' }}>Safe Delivery</p>
                  <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.65rem', color: '#888888', marginTop: '0.125rem' }}>All-India transit insurance</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '0.5rem' }}>
                  <RotateCcw size={20} style={{ color: '#C8A24F', marginBottom: '0.5rem' }}/>
                  <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-primary)' }}>Easy Returns</p>
                  <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.65rem', color: '#888888', marginTop: '0.125rem' }}>7 day replacement guarantee</p>
                </div>
              </div>
            </div>
          </div>

          {/* Related Products Section */}
          {relatedProducts.length > 0 && (<div>
              <div style={{ marginBottom: '2.5rem' }}>
                <p className="text-label" style={{ marginBottom: '0.375rem' }}>✦ Handpicked Complementary Pieces ✦</p>
                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', fontWeight: 400, color: 'var(--color-primary)' }}>
                  You May Also Like
                </h2>
                <div className="gold-line-left" style={{ marginTop: '0.5rem' }}/>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
                {relatedProducts.map(rel => (<ProductCard key={rel.id} product={rel}/>))}
              </div>
            </div>)}
        </div>
      </div>
    </>);
}
