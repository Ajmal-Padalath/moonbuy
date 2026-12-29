import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import SEOHead from '@/components/common/SEOHead';
import { useProducts, useCategory } from '@/hooks/useShop';
import { getImageUrl } from '@/lib/utils';

export default function CategoryPage() {
    const { slug } = useParams();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [slug]);

    const { data: category } = useCategory(slug || '');
    const { data: products = [], isLoading } = useProducts({ category: slug, isActive: true });

    const categoryName = category ? category.name : (slug ? slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Collection');
    const categoryImageUrl = category?.image ? getImageUrl(category.image, 'categories') : '';

    return (
        <>
            <SEOHead
                title={`${categoryName} Collection – Moonbuy`}
                description={`Explore our premium luxury ${categoryName} collection at Moonbuy. Exquisite craftsmanship, elegant designs.`}
            />

            <div style={{ backgroundColor: '#FAF9F7', minHeight: '100vh', padding: '3rem 0' }}>
                <div className="container-luxury">
                    {/* Back button */}
                    <Link
                        to="/collections"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.8rem',
                            fontWeight: 500,
                            color: '#C8A24F',
                            textDecoration: 'none',
                            marginBottom: '2rem',
                            transition: 'transform 0.25s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateX(-4px)')}
                        onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
                    >
                        <ArrowLeft size={16} /> Back to Collections
                    </Link>

                    {/* Header */}
                    <div style={{
                        marginBottom: '3rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '2rem',
                        flexWrap: 'wrap',
                        backgroundColor: 'white',
                        borderRadius: '1.25rem',
                        border: '1px solid #E8E4DE',
                        padding: '2rem',
                    }}>
                        <div style={{ flex: 1, minWidth: '240px' }}>
                            <p className="text-label" style={{ marginBottom: '0.5rem' }}>✦ Category Collection ✦</p>
                            <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 400, color: 'var(--color-primary)', lineHeight: 1.1 }}>
                                {categoryName}
                            </h1>
                            {category?.description && (
                                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', color: '#666666', marginTop: '0.75rem', maxWidth: '640px', lineHeight: 1.6 }}>
                                    {category.description}
                                </p>
                            )}
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#C8A24F', marginTop: '0.875rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                                {products.length} {products.length === 1 ? 'Design' : 'Designs'} Available
                            </p>
                            <div className="gold-line-left" style={{ marginTop: '0.75rem' }} />
                        </div>

                        {categoryImageUrl && (
                            <div style={{
                                width: '140px',
                                height: '140px',
                                borderRadius: '1rem',
                                overflow: 'hidden',
                                border: '1px solid #E8E4DE',
                                flexShrink: 0,
                                backgroundColor: '#FAF9F7',
                            }}>
                                <img
                                    src={categoryImageUrl}
                                    alt={categoryName}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                            </div>
                        )}
                    </div>

                    {/* Products Grid */}
                    {isLoading ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
                            {Array.from({ length: 4 }).map((_, idx) => (
                                <div key={idx} style={{ height: '380px', borderRadius: '1rem' }} className="skeleton" />
                            ))}
                        </div>
                    ) : products.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '5rem 2rem', backgroundColor: 'white', borderRadius: '1rem', border: '1px solid #E8E4DE' }}>
                            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
                                No items in this category yet
                            </p>
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', color: '#888888', marginBottom: '1.5rem' }}>
                                We are currently crafting new pieces. Check back soon!
                            </p>
                            <Link to="/collections" className="btn-gold">
                                <span>View All Collections</span>
                            </Link>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
                            {products.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
