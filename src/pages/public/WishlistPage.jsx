import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlist } from '@/contexts/WishlistContext';
import { useProducts } from '@/hooks/useShop';
import ProductCard from '@/components/product/ProductCard';
import SEOHead from '@/components/common/SEOHead';

export default function WishlistPage() {
    const { wishlist, clearWishlist } = useWishlist();
    const { data: allProducts = [] } = useProducts();

    // Find actual products matching saved wishlist IDs (or items directly saved in WishlistContext)
    const wishlistedProducts = allProducts.filter((p) =>
        wishlist.some((saved) => (typeof saved === 'string' ? saved === p.id : saved.id === p.id))
    );

    return (
        <>
            <SEOHead title="Your Wishlist – Moonbuy" description="View your saved luxury imitation jewellery pieces at Moonbuy." />

            <div style={{ backgroundColor: '#FAF9F7', minHeight: '100vh', padding: '3.5rem 0' }}>
                <div className="container-luxury">
                    {/* Header */}
                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '3rem', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                            <p className="text-label" style={{ marginBottom: '0.5rem' }}>✦ Saved Items ✦</p>
                            <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '3rem', fontWeight: 300, color: 'var(--color-primary)', lineHeight: 1.1 }}>
                                My Wishlist
                            </h1>
                            <div className="gold-line-left" style={{ marginTop: '0.75rem' }} />
                        </div>

                        {wishlistedProducts.length > 0 && (
                            <button
                                onClick={clearWishlist}
                                style={{
                                    padding: '0.5rem 1.25rem',
                                    border: '1px solid #C62828',
                                    color: '#C62828',
                                    borderRadius: '9999px',
                                    background: 'none',
                                    cursor: 'pointer',
                                    fontFamily: 'Poppins, sans-serif',
                                    fontSize: '0.8rem',
                                    fontWeight: 500,
                                    transition: 'all 0.25s',
                                }}
                                onMouseEnter={(e) => {
                                    const el = e.currentTarget;
                                    el.style.backgroundColor = '#C62828';
                                    el.style.color = 'white';
                                }}
                                onMouseLeave={(e) => {
                                    const el = e.currentTarget;
                                    el.style.backgroundColor = 'transparent';
                                    el.style.color = '#C62828';
                                }}
                            >
                                Clear All Saved Items
                            </button>
                        )}
                    </div>

                    {/* Grid or Empty */}
                    {wishlistedProducts.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '6rem 2rem', backgroundColor: 'white', borderRadius: '1rem', border: '1px solid #E8E4DE' }}>
                            <Heart size={48} style={{ color: '#E8DCCB', marginBottom: '1.25rem' }} />
                            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
                                Your wishlist is empty
                            </h2>
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', color: '#888888', marginBottom: '1.8rem' }}>
                                Save items here to watch developments or order later.
                            </p>
                            <Link to="/collections" className="btn-gold">
                                Explore Collections
                            </Link>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
                            {wishlistedProducts.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
