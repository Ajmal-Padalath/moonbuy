import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Diamond, Package, Shield, Truck, RotateCcw, Headphones, Star, ArrowRight, ChevronDown, MessageCircle } from 'lucide-react';
import { TESTIMONIALS, FEATURES, BRAND } from '@/constants';
import ProductCard from '@/components/product/ProductCard';
import { useNewArrivals, useBestSellers, useFeaturedProducts, useCategories } from '@/hooks/useShop';
import { getImageUrl } from '@/lib/utils';
const ICON_MAP = {
    diamond: <Diamond size={28}/>,
    package: <Package size={28}/>,
    shield: <Shield size={28}/>,
    truck: <Truck size={28}/>,
    'rotate-ccw': <RotateCcw size={28}/>,
    headphones: <Headphones size={28}/>,
};
// ------- HERO -------
function HeroSection() {
    return (
        <section style={{ 
            position: 'relative', 
            overflow: 'hidden', 
            display: 'block',
            width: '100%',
            backgroundColor: 'var(--color-background)'
        }}>
            <Link to="/collections" style={{ display: 'block', width: '100%', position: 'relative' }}>
                <picture style={{ display: 'block', width: '100%' }}>
                    <source media="(min-width: 768px)" srcSet="/hero-jewellery1.png" />
                    <img 
                        src="/hero-jewellery.png" 
                        alt="Everyday Elegance - Moonbuy" 
                        className="hero-banner-img"
                    />
                </picture>
            </Link>
        </section>
    );
}
// ------- MARQUEE BANNER -------
function MarqueeBanner() {
    const items = ['Premium Quality', 'Handcrafted', 'Fast Delivery', 'Easy Returns', 'Gift Ready', 'Made in India'];
    const repeated = [...items, ...items, ...items];
    return (<div style={{ background: '#C8A24F', overflow: 'hidden', padding: 'clamp(0.4rem, 1vw, 0.75rem) 0' }}>
      <motion.div style={{ display: 'flex', gap: '3rem', width: 'max-content' }} animate={{ x: ['0%', '-33.33%'] }} transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}>
        {repeated.map((item, i) => (<span key={i} style={{
                fontFamily: 'Poppins, sans-serif', fontSize: 'clamp(0.6rem, 1vw, 0.75rem)',
                fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase',
                color: 'white', whiteSpace: 'nowrap',
                display: 'flex', alignItems: 'center', gap: '1rem',
            }}>
            ✦ {item}
          </span>))}
      </motion.div>
    </div>);
}
// ------- FEATURED COLLECTION -------
function FeaturedSection() {
    const { data: products = [] } = useFeaturedProducts();
    return (<section className="section-padding" style={{ backgroundColor: '#FAF9F7' }}>
      <div className="container-luxury">
        <div className="section-header">
          <p className="text-label" style={{ marginBottom: '0.75rem' }}>✦ Curated For You ✦</p>
          <h2 className="text-headline" style={{ marginBottom: '0.75rem' }}>Featured Collection</h2>
          <div className="gold-line" style={{ marginBottom: '1rem' }}/>
          <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', color: '#888888', maxWidth: '480px', margin: '0 auto' }}>
            Handpicked pieces that embody elegance, grace, and timeless beauty.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
          {products.map(product => (<ProductCard key={product.id} product={product}/>))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <Link to="/collections" className="btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            View All Products
            <ArrowRight size={16}/>
          </Link>
        </div>
      </div>
    </section>);
}
// ------- CATEGORY GRID -------
function CategoryGrid() {
    const { data: categories = [] } = useCategories({ isActive: true });
    return (<section className="section-padding" style={{ backgroundColor: 'white' }}>
      <div className="container-luxury">
        <div className="section-header">
          <p className="text-label" style={{ marginBottom: '0.75rem' }}>✦ Browse ✦</p>
          <h2 className="text-headline" style={{ marginBottom: '0.75rem' }}>Shop by Category</h2>
          <div className="gold-line"/>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 auto-rows-[200px]">
          {categories.map((cat, i) => {
            const catSlug = cat.slug || cat.id;
            const catName = cat.name || cat.label;
            const catImg = cat.image ? getImageUrl(cat.image, 'categories') : '';
            return (<motion.div key={cat.id || catSlug} whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }} className={i === 0 ? "sm:col-span-2 md:col-span-2 relative rounded-2xl overflow-hidden cursor-pointer" : "col-span-1 relative rounded-2xl overflow-hidden cursor-pointer"} style={{
                backgroundColor: 'var(--color-background)',
                minHeight: '180px',
            }}>
              {catImg && (
                <img src={catImg} alt={catName} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.25 }} />
              )}
              {/* Soft overlay gradient style definition */}
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(247, 243, 238, 0.45) 0%, rgba(247, 243, 238, 0.9) 95%)' }} />

              <Link to={`/category/${catSlug}`} style={{
                position: 'absolute', inset: 0,
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                textDecoration: 'none', padding: '1.5rem',
                zIndex: 2,
            }}>
                <span style={{ fontSize: '2.2rem', marginBottom: '0.35rem', color: '#C9A36A' }}>✦</span>
                <h3 style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: i === 0 ? '2rem' : '1.35rem',
                fontWeight: 650, color: 'var(--color-primary)',
                textAlign: 'center',
            }}>
                  {catName}
                </h3>
                {cat.description && (
                  <p style={{
                    fontFamily: 'Poppins, sans-serif',
                    fontSize: '0.72rem',
                    color: '#666666',
                    textAlign: 'center',
                    marginTop: '0.25rem',
                    maxWidth: '320px',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {cat.description}
                  </p>
                )}
                <p style={{
                fontFamily: 'Poppins, sans-serif', fontSize: '0.72rem',
                fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase',
                color: '#C9A36A', marginTop: '0.5rem',
            }}>
                  Explore →
                </p>
              </Link>
            </motion.div>);
          })}
        </div>
      </div>
    </section>);
}
// ------- NEW ARRIVALS -------
function NewArrivalSection() {
    const { data: products = [] } = useNewArrivals();
    return (<section className="section-padding" style={{ backgroundColor: '#FAF9F7' }}>
      <div className="container-luxury">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '3rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <p className="text-label" style={{ marginBottom: '0.75rem' }}>✦ Just Arrived ✦</p>
            <h2 className="text-headline">New Arrivals</h2>
            <div className="gold-line-left" style={{ marginTop: '0.75rem' }}/>
          </div>
          <Link to="/collections?filter=new" style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', fontWeight: 500, color: '#C8A24F', textDecoration: 'none', letterSpacing: '0.08em', display: 'flex', alignItems: 'center', gap: '0.375rem' }} onMouseEnter={e => e.currentTarget.style.gap = '0.625rem'} onMouseLeave={e => e.currentTarget.style.gap = '0.375rem'}>
            See All <ArrowRight size={16}/>
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
          {products.map(product => (<ProductCard key={product.id} product={product}/>))}
        </div>
      </div>
    </section>);
}
// ------- BEST SELLERS -------
function BestSellersSection() {
    const { data: products = [] } = useBestSellers();
    return (<section className="section-padding" style={{ backgroundColor: 'white' }}>
      <div className="container-luxury">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '3rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <p className="text-label" style={{ marginBottom: '0.75rem' }}>✦ Top Picks ✦</p>
            <h2 className="text-headline">Best Sellers</h2>
            <div className="gold-line-left" style={{ marginTop: '0.75rem' }}/>
          </div>
          <Link to="/collections?filter=bestseller" style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', fontWeight: 500, color: '#C8A24F', textDecoration: 'none', letterSpacing: '0.08em', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            See All <ArrowRight size={16}/>
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
          {products.map(product => (<ProductCard key={product.id} product={product}/>))}
        </div>
      </div>
    </section>);
}
// ------- WHY CHOOSE US -------
function WhyChooseSection() {
    return (<section className="section-padding" style={{ backgroundColor: 'var(--color-primary)' }}>
      <div className="container-luxury">
        <div className="section-header">
          <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.65rem', fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#C8A24F', marginBottom: '0.75rem' }}>
            ✦ Our Promise ✦
          </p>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.8rem, 3.5vw, 3rem)', fontWeight: 400, color: '#FAF9F7', marginBottom: '0.75rem' }}>
            Why Choose Moonbuy?
          </h2>
          <div className="gold-line"/>
        </div>

        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.5rem',
        }}>
          {FEATURES.map((feature, i) => (<motion.div key={feature.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.1 }} style={{
                padding: '2rem',
                border: '1px solid rgba(200, 162, 79, 0.2)',
                borderRadius: '1rem',
                transition: 'all 0.4s ease',
                background: 'rgba(255,255,255,0.03)',
            }} whileHover={{
                borderColor: 'rgba(200, 162, 79, 0.6)',
                background: 'rgba(200, 162, 79, 0.05)',
                y: -4,
            }}>
              <div style={{ color: '#C8A24F', marginBottom: '1.25rem' }}>
                {ICON_MAP[feature.icon]}
              </div>
              <h3 style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '1.3rem', fontWeight: 500, color: '#FAF9F7',
                marginBottom: '0.625rem',
            }}>
                {feature.title}
              </h3>
              <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.82rem', color: '#666666', lineHeight: 1.7 }}>
                {feature.description}
              </p>
            </motion.div>))}
        </div>
      </div>
    </section>);
}
// ------- TESTIMONIALS -------
function TestimonialsSection() {
    return (<section className="section-padding" style={{ backgroundColor: '#FAF9F7' }}>
      <div className="container-luxury">
        <div className="section-header">
          <p className="text-label" style={{ marginBottom: '0.75rem' }}>✦ Happy Customers ✦</p>
          <h2 className="text-headline" style={{ marginBottom: '0.75rem' }}>What Our Customers Say</h2>
          <div className="gold-line"/>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {TESTIMONIALS.map((testimonial, i) => (<motion.div key={testimonial.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.15 }} style={{
                backgroundColor: 'white',
                borderRadius: '1rem',
                padding: '2rem',
                border: '1px solid #F0EDE8',
                transition: 'box-shadow 0.3s ease',
                position: 'relative',
            }}>
              {/* Quote mark */}
              <div style={{
                position: 'absolute', top: '1.5rem', right: '1.75rem',
                fontFamily: 'Cormorant Garamond, serif', fontSize: '5rem',
                lineHeight: 1, color: '#F0EDE8', userSelect: 'none',
            }}>
                "
              </div>

              {/* Stars */}
              <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1rem' }}>
                {Array.from({ length: testimonial.rating }).map((_, si) => (<Star key={si} size={14} className="star-filled"/>))}
              </div>

              <p style={{
                fontFamily: 'Poppins, sans-serif', fontSize: '0.875rem',
                color: '#555555', lineHeight: 1.75, marginBottom: '1.5rem',
                fontStyle: 'italic',
            }}>
                "{testimonial.review}"
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                <div style={{
                width: '44px', height: '44px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #C8A24F, #A8852F)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontFamily: 'Cormorant Garamond, serif',
                fontSize: '1.1rem', fontWeight: 600, flexShrink: 0,
            }}>
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                    {testimonial.name}
                  </p>
                  <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', color: '#888888' }}>
                    {testimonial.location} · {testimonial.product}
                  </p>
                </div>
              </div>
            </motion.div>))}
        </div>
      </div>
    </section>);
}
// Toggle to true when customer reviews are ready to display
const SHOW_TESTIMONIALS = false;

// ------- INSTAGRAM & WHATSAPP CTA -------
function InstagramSection() {
    const instagramUrl = BRAND.instagramUrl || `https://www.instagram.com/${BRAND.instagram.replace('@', '')}/`;
    return (<section style={{ backgroundColor: 'white', padding: '4rem 0' }}>
      <div className="container-luxury" style={{ textAlign: 'center' }}>
        <p className="text-label" style={{ marginBottom: '0.75rem' }}>✦ Follow Us ✦</p>
        <h2 className="text-headline" style={{ marginBottom: '0.5rem' }}>{BRAND.instagram}</h2>
        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.875rem', color: '#888888', marginBottom: '2rem' }}>
          Follow us on Instagram or message us directly on WhatsApp
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            Follow on Instagram
          </a>
          <a
            href={`https://wa.me/${BRAND.whatsapp}?text=Hi%2C%20I%20am%20interested%20in%20your%20jewellery%20collection`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.875rem 2.5rem',
              backgroundColor: '#25D366',
              color: 'white',
              borderRadius: '9999px',
              fontFamily: 'Poppins, sans-serif',
              fontSize: '0.8rem',
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              textDecoration: 'none',
              boxShadow: '0 4px 15px rgba(37, 211, 102, 0.25)',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#1ebd59'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#25D366'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <MessageCircle size={16} fill="white" />
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>);
}
// ------- WHATSAPP FLOAT -------
function WhatsAppFloat() {
    return (<a href={`https://wa.me/${BRAND.whatsapp}?text=Hi%2C%20I%20am%20interested%20in%20your%20jewellery%20collection`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" style={{
            position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 100,
            width: '56px', height: '56px',
            background: '#25D366', color: 'white',
            borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 30px rgba(37, 211, 102, 0.4)',
            transition: 'all 0.3s ease',
            textDecoration: 'none',
        }} onMouseEnter={e => {
            const el = e.currentTarget;
            el.style.transform = 'scale(1.1)';
            el.style.boxShadow = '0 12px 40px rgba(37, 211, 102, 0.5)';
        }} onMouseLeave={e => {
            const el = e.currentTarget;
            el.style.transform = 'scale(1)';
            el.style.boxShadow = '0 8px 30px rgba(37, 211, 102, 0.4)';
        }}>
      <MessageCircle size={26} fill="white"/>
    </a>);
}
// ------- SEO HEAD -------
import { Helmet } from 'react-helmet-async';
// ------- MAIN HOME PAGE -------
export default function HomePage() {
    return (<>
      <Helmet>
        <title>Moonbuy – Premium Imitation Jewellery</title>
        <meta name="description" content="Discover luxury imitation jewellery at Moonbuy. Shop necklaces, earrings, bracelets, rings, anklets & gift sets. Premium quality, elegant designs, fast delivery across India."/>
        <meta property="og:title" content="Moonbuy – Premium Imitation Jewellery"/>
        <meta property="og:description" content="Shop premium imitation jewellery. Elegance. Quality. Luxury."/>
        <meta property="og:type" content="website"/>
        <meta name="twitter:card" content="summary_large_image"/>
      </Helmet>

      <HeroSection />
      <FeaturedSection />
      <CategoryGrid />
      <NewArrivalSection />
      <BestSellersSection />
      <WhyChooseSection />
      {SHOW_TESTIMONIALS && <TestimonialsSection />}
      <InstagramSection />
      <WhatsAppFloat />
    </>);
}
