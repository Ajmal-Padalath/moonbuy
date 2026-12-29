import { motion } from 'framer-motion';
import SEOHead from '@/components/common/SEOHead';
export default function AboutPage() {
    return (<>
      <SEOHead title="Our Story – Moonbuy" description="Discover the heritage of Moonbuy. We craft premium luxury imitation jewellery with a vision of timeless elegance."/>

      <div style={{ backgroundColor: '#FAF9F7', minHeight: '100vh' }}>
        {/* Hero Section */}
        <section style={{ position: 'relative', height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, backgroundColor: 'var(--color-primary)' }}/>
          <div style={{ position: 'absolute', inset: 0, opacity: 0.35, background: 'linear-gradient(135deg, #111 0%, #C8A24F 100%)' }}/>
          <div className="container-luxury" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-label" style={{ color: '#C8A24F', marginBottom: '1rem' }}>
              ✦ Our Heritage ✦
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15 }} style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 300, color: 'white', lineHeight: 1.1 }}>
              The Story of Moonbuy
            </motion.h1>
            <div className="gold-line" style={{ marginTop: '1.5rem' }}/>
          </div>
        </section>

        {/* Brand Philosophy */}
        <section className="section-padding" style={{ backgroundColor: 'white' }}>
          <div className="container-luxury">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
                <p className="text-label" style={{ marginBottom: '0.75rem' }}>✦ The Philosophy ✦</p>
                <h2 className="text-headline" style={{ marginBottom: '1.5rem', fontFamily: 'Cormorant Garamond, serif', fontWeight: 400 }}>
                  Crafting Timeless Luxury
                </h2>
                <div className="gold-line-left" style={{ marginBottom: '1.5rem' }}/>
                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.95rem', color: '#555555', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                  Born out of a passion for luxury fashion and fine craftsmanship, <strong>Moonbuy</strong> was established to redefine how modern women experience imitation jewellery. Our journey began with a simple belief: that luxury should be accessible without compromising on design, weight, and visual excellence.
                </p>
                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.95rem', color: '#555555', lineHeight: 1.8 }}>
                  Every necklace, earring, bracelet, and ring we curate represents weeks of meticulous planning, quality selection, and styling. We match the rich shine of 22k gold and the brilliance of fine-cut diamonds using advanced premium plating technologies and hand-selected stones, ensuring your piece sparkles with unmatched grandeur.
                </p>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} style={{ position: 'relative', borderRadius: '1rem', overflow: 'hidden', paddingBottom: '75%', background: 'linear-gradient(135deg, #e8dccb 0%, #FAF9F7 100%)', boxShadow: 'var(--shadow-lg)' }}>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#C8A24F', fontSize: '4rem' }}>
                  ✦
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Our Values */}
        <section className="section-padding" style={{ backgroundColor: '#FAF9F7' }}>
          <div className="container-luxury">
            <div className="section-header">
              <p className="text-label" style={{ marginBottom: '0.75rem' }}>✦ Our Pillars ✦</p>
              <h2 className="text-headline">Core Values</h2>
              <div className="gold-line"/>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              <div style={{ backgroundColor: 'white', padding: '2.5rem', borderRadius: '1rem', border: '1px solid #F0EDE8' }}>
                <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', color: '#C8A24F', marginBottom: '1rem' }}>01</div>
                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', fontWeight: 500, marginBottom: '0.75rem' }}>Exquisite Quality</h3>
                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', color: '#666666', lineHeight: 1.7 }}>
                  We work only with superior alloys, high-grade cubic zirconia, and authentic synthetic pearls, finished with luxury multi-layer gold plating.
                </p>
              </div>

              <div style={{ backgroundColor: 'white', padding: '2.5rem', borderRadius: '1rem', border: '1px solid #F0EDE8' }}>
                <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', color: '#C8A24F', marginBottom: '1rem' }}>02</div>
                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', fontWeight: 500, marginBottom: '0.75rem' }}>Modern Artistry</h3>
                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', color: '#666666', lineHeight: 1.7 }}>
                  Our designs bridge traditional Indian heritage and contemporary Western minimal styling to serve all occasions.
                </p>
              </div>

              <div style={{ backgroundColor: 'white', padding: '2.5rem', borderRadius: '1rem', border: '1px solid #F0EDE8' }}>
                <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', color: '#C8A24F', marginBottom: '1rem' }}>03</div>
                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', fontWeight: 500, marginBottom: '0.75rem' }}>Customer Dedication</h3>
                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', color: '#666666', lineHeight: 1.7 }}>
                  Providing a seamless, luxury retail experience with secure UPI payments, tracked shipping, and immediate WhatsApp support.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>);
}
