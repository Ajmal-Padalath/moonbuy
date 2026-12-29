import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Search, ArrowUpDown, X } from 'lucide-react';
import { useProducts, useCategories } from '@/hooks/useShop';
import ProductCard from '@/components/product/ProductCard';
import SEOHead from '@/components/common/SEOHead';
import { getImageUrl } from '@/lib/utils';

export default function CollectionsPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const initialCategory = searchParams.get('category') || undefined;
    const initialSearch = searchParams.get('search') || undefined;
    const initialFilter = searchParams.get('filter') || undefined;

    const [filters, setFilters] = useState({
        category: initialCategory,
        search: initialSearch,
        isNewArrival: initialFilter === 'new' ? true : undefined,
        isBestSeller: initialFilter === 'bestseller' ? true : undefined,
        isFeatured: initialFilter === 'featured' ? true : undefined,
        sortBy: initialFilter === 'bestseller' ? 'popular' : 'newest',
        page: 1,
        pageSize: 12,
    });
    const [searchVal, setSearchVal] = useState(initialSearch || '');
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    // Sync state if URL query params change (e.g. clicking Navbar search or HomePage See All)
    useEffect(() => {
        const paramCat = searchParams.get('category') || undefined;
        const paramSearch = searchParams.get('search') || undefined;
        const paramFilter = searchParams.get('filter') || undefined;

        setSearchVal(paramSearch || '');
        setFilters(prev => ({
            ...prev,
            category: paramCat,
            search: paramSearch,
            isNewArrival: paramFilter === 'new' ? true : undefined,
            isBestSeller: paramFilter === 'bestseller' ? true : undefined,
            isFeatured: paramFilter === 'featured' ? true : undefined,
            sortBy: paramFilter === 'bestseller' ? 'popular' : prev.sortBy,
            page: 1,
        }));
    }, [searchParams]);

    const queryFilters = useMemo(() => ({
        category: filters.category,
        search: filters.search,
        isNewArrival: filters.isNewArrival,
        isBestSeller: filters.isBestSeller,
        isFeatured: filters.isFeatured,
        isActive: true,
    }), [filters.category, filters.search, filters.isNewArrival, filters.isBestSeller, filters.isFeatured]);

    const { data: products = [], isLoading } = useProducts(queryFilters);
    const { data: categories = [] } = useCategories({ isActive: true });

    const activeCategory = useMemo(() => {
        if (!filters.category) return null;
        return categories.find(c => (c.slug || c.id) === filters.category) || null;
    }, [categories, filters.category]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const nextSearch = searchVal.trim() || undefined;
        setFilters(prev => ({ ...prev, search: nextSearch, page: 1 }));
        const nextParams = new URLSearchParams(searchParams);
        if (nextSearch) nextParams.set('search', nextSearch);
        else nextParams.delete('search');
        setSearchParams(nextParams);
    };
    const handleCategorySelect = (categorySlug) => {
        setFilters(prev => ({ ...prev, category: categorySlug, page: 1 }));
        const nextParams = new URLSearchParams(searchParams);
        if (categorySlug) nextParams.set('category', categorySlug);
        else nextParams.delete('category');
        setSearchParams(nextParams);
    };
    const handleSortChange = (sortBy) => {
        setFilters(prev => ({ ...prev, sortBy, page: 1 }));
    };
    const clearFilters = () => {
        setFilters({
            category: undefined,
            search: undefined,
            isNewArrival: undefined,
            isBestSeller: undefined,
            isFeatured: undefined,
            sortBy: 'newest',
            page: 1,
            pageSize: 12,
        });
        setSearchVal('');
        setSearchParams({});
    };
    // Sort active products list based on selected filter
    let sortedProducts = [...products];
    if (filters.sortBy === 'price_asc') {
        sortedProducts.sort((a, b) => (a.offer_price ?? a.price) - (b.offer_price ?? b.price));
    } else if (filters.sortBy === 'price_desc') {
        sortedProducts.sort((a, b) => (b.offer_price ?? b.price) - (a.offer_price ?? a.price));
    } else if (filters.sortBy === 'popular') {
        sortedProducts.sort((a, b) => ((b.is_best_seller || b.isBestSeller) ? 1 : 0) - ((a.is_best_seller || a.isBestSeller) ? 1 : 0));
    }
    return (<>
      <SEOHead title="Luxury Collections – Moonbuy" description="Browse our complete collection of premium necklaces, earrings, bracelets, rings, and gift sets. Handcrafted luxury jewellery items."/>

      <div style={{ backgroundColor: '#FAF9F7', minHeight: '100vh', padding: '3rem 0' }}>
        <div className="container-luxury">
          {/* Header */}
          <div style={{ marginBottom: '3rem' }}>
            <p className="text-label" style={{ marginBottom: '0.5rem' }}>✦ Explore ✦</p>
            <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '3rem', fontWeight: 300, color: 'var(--color-primary)', lineHeight: 1.1 }}>
              Our Collections
            </h1>
            <div className="gold-line-left" style={{ marginTop: '0.75rem' }}/>
          </div>

          {/* Controls Bar */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '1.25rem 1.5rem', backgroundColor: 'white', borderRadius: '1rem',
            border: '1px solid #E8E4DE', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem',
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button onClick={() => setShowMobileFilters(true)} style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.5rem 1rem', background: '#FAF9F7', border: '1px solid #E8E4DE',
            borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 500, fontFamily: 'Poppins, sans-serif',
            color: '#333333', cursor: 'pointer',
        }}>
                <SlidersHorizontal size={14} style={{ color: '#C8A24F' }}/>
                Filter / Categories
              </button>

              {(filters.category || filters.search || filters.isNewArrival || filters.isBestSeller || filters.isFeatured) && (<button onClick={clearFilters} style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: '#C62828', fontSize: '0.75rem', fontFamily: 'Poppins, sans-serif',
                fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem',
            }}>
                  <X size={12}/> Clear Filters
                </button>)}
            </div>

            {/* Search Input inline */}
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', position: 'relative', width: '100%', maxWidth: '300px' }}>
              <input type="text" value={searchVal} onChange={e => setSearchVal(e.target.value)} placeholder="Search collections..." style={{
            width: '100%', padding: '0.5rem 1rem 0.5rem 2.25rem',
            borderRadius: '9999px', border: '1px solid #E8E4DE',
            fontSize: '0.8rem', fontFamily: 'Poppins, sans-serif',
            outline: 'none',
        }}/>
              <Search size={14} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#C8A24F' }}/>
            </form>

            {/* Sort Dropdown */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ArrowUpDown size={14} style={{ color: '#C8A24F' }}/>
              <select value={filters.sortBy} onChange={e => handleSortChange(e.target.value)} style={{
            border: '1px solid #E8E4DE', padding: '0.5rem 1.5rem 0.5rem 0.75rem', borderRadius: '9999px',
            fontSize: '0.8rem', fontFamily: 'Poppins, sans-serif',
            backgroundColor: '#FAF9F7', color: '#333333', outline: 'none', cursor: 'pointer',
        }}>
                <option value="newest">Newest Arrivals</option>
                <option value="popular">Best Sellers</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8 items-start">
            {/* Sidebar Desktop Filters */}
            <div style={{ backgroundColor: 'white', border: '1px solid #F0EDE8', borderRadius: '1rem', padding: '1.5rem' }} className="hidden md:block">
              <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.25rem', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '1rem', borderBottom: '1px solid #E8E4DE', paddingBottom: '0.5rem' }}>
                Categories
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                <button onClick={() => handleCategorySelect(undefined)} style={{
            width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer',
            padding: '0.5rem 0.75rem', borderRadius: '0.5rem', fontFamily: 'Poppins, sans-serif',
            fontSize: '0.825rem', color: !filters.category ? '#C8A24F' : '#555555',
            fontWeight: !filters.category ? 600 : 400,
            backgroundColor: !filters.category ? '#FAF9F7' : 'transparent',
            display: 'flex', alignItems: 'center', gap: '0.5rem',
        }}>
                  <span style={{ color: '#C8A24F' }}>✦</span> All Products
                </button>
                {categories.map(cat => {
            const catSlug = cat.slug || cat.id;
            const isSel = filters.category === catSlug;
            return (<button key={cat.id || catSlug} onClick={() => handleCategorySelect(catSlug)} style={{
                    width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer',
                    padding: '0.5rem 0.75rem', borderRadius: '0.5rem', fontFamily: 'Poppins, sans-serif',
                    fontSize: '0.825rem', color: isSel ? '#C8A24F' : '#555555',
                    fontWeight: isSel ? 600 : 400,
                    backgroundColor: isSel ? '#FAF9F7' : 'transparent',
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                }}>
                      <span style={{ color: '#C8A24F' }}>✦</span> {cat.name || cat.label}
                    </button>);
        })}
              </div>
            </div>

            {/* Products Grid */}
            <div style={{ flex: 1, minWidth: 0 }}>
              {activeCategory && (
                <div style={{
                  backgroundColor: 'white',
                  border: '1px solid #E8E4DE',
                  borderRadius: '1rem',
                  padding: '1.25rem 1.5rem',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.25rem',
                  flexWrap: 'wrap',
                }}>
                  {activeCategory.image && getImageUrl(activeCategory.image, 'categories') && (
                    <img
                      src={getImageUrl(activeCategory.image, 'categories')}
                      alt={activeCategory.name}
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '0.75rem',
                        objectFit: 'cover',
                        border: '1px solid #E8E4DE',
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', fontWeight: 600, color: 'var(--color-primary)', lineHeight: 1.2 }}>
                      {activeCategory.name}
                    </h2>
                    {activeCategory.description && (
                      <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.82rem', color: '#666666', marginTop: '0.25rem', lineHeight: 1.5 }}>
                        {activeCategory.description}
                      </p>
                    )}
                  </div>
                </div>
              )}
              {isLoading ? (<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.5rem' }}>
                  {Array.from({ length: 4 }).map((_, idx) => (<div key={idx} style={{ height: '380px', borderRadius: '1rem' }} className="skeleton"/>))}
                </div>) : sortedProducts.length === 0 ? (<div style={{ textAlign: 'center', padding: '5rem 2rem', backgroundColor: 'white', borderRadius: '1rem', border: '1px solid #E8E4DE' }}>
                  <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
                    No products found
                  </p>
                  <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', color: '#888888', marginBottom: '1.5rem' }}>
                    Try clearing filters or searching for something else.
                  </p>
                  <button onClick={clearFilters} className="btn-gold">
                    <span>View All Products</span>
                  </button>
                </div>) : (<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.5rem' }}>
                  {sortedProducts.map(product => (<ProductCard key={product.id} product={product}/>))}
                </div>)}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Filters */}
      {showMobileFilters && (<div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', justifyContent: 'flex-end' }}>
          <div onClick={() => setShowMobileFilters(false)} style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}/>
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} style={{
                position: 'relative', width: '100%', maxWidth: '320px', height: '100%',
                backgroundColor: 'white', padding: '1.5rem', display: 'flex', flexDirection: 'column',
                boxShadow: '-10px 0 30px rgba(0,0,0,0.1)',
            }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 600 }}>Filter By</h3>
              <button onClick={() => setShowMobileFilters(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
                <X size={20}/>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', overflowY: 'auto' }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#C8A24F', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                Categories
              </p>
              <button onClick={() => { handleCategorySelect(undefined); setShowMobileFilters(false); }} style={{
                width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer',
                padding: '0.625rem 0.75rem', borderRadius: '0.5rem', fontFamily: 'Poppins, sans-serif',
                fontSize: '0.85rem', color: !filters.category ? '#C8A24F' : '#333333',
                backgroundColor: !filters.category ? '#FAF9F7' : 'transparent',
            }}>
                All Products
              </button>
              {categories.map(cat => {
                const catSlug = cat.slug || cat.id;
                const isSel = filters.category === catSlug;
                return (<button key={cat.id || catSlug} onClick={() => { handleCategorySelect(catSlug); setShowMobileFilters(false); }} style={{
                        width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer',
                        padding: '0.625rem 0.75rem', borderRadius: '0.5rem', fontFamily: 'Poppins, sans-serif',
                        fontSize: '0.85rem', color: isSel ? '#C8A24F' : '#333333',
                        backgroundColor: isSel ? '#FAF9F7' : 'transparent',
                    }}>
                    {cat.name || cat.label}
                  </button>);
            })}
            </div>
          </motion.div>
        </div>)}
    </>);
}
