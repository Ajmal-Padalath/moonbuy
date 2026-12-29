import { Link } from 'react-router-dom';
import { Mail, Phone, Heart, MapPin } from 'lucide-react';
import { BRAND, NAV_LINKS } from '@/constants';
import { useCategories } from '@/hooks/useShop';

const Instagram = ({ size = 24, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const WhatsApp = ({ size = 24, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
  </svg>
);
export default function Footer() {
    const year = new Date().getFullYear();
    const { data: categories = [] } = useCategories({ isActive: true });
    return (<footer style={{ backgroundColor: 'var(--color-primary)', color: '#E4DBD0' }}>
      {/* Newsletter Strip */}
      <div style={{
            borderBottom: '1px solid rgba(200, 162, 79, 0.2)',
            padding: '3rem 0',
            background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0.15) 100%), var(--color-primary)',
        }}>
        <div className="container-luxury">
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            gap: '1.5rem', textAlign: 'center',
        }}>
            <div>
              <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#C8A24F', marginBottom: '0.5rem' }}>
                ✦ Stay Connected ✦
              </p>
              <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', fontWeight: 400, color: '#FAF9F7', lineHeight: 1.2 }}>
                Join Our Inner Circle
              </h3>
              <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', color: '#888888', marginTop: '0.5rem' }}>
                Get early access to new collections, exclusive offers & style inspiration
              </p>
            </div>
            <form onSubmit={e => e.preventDefault()} style={{ display: 'flex', gap: '0', borderRadius: '9999px', overflow: 'hidden', border: '1px solid rgba(200, 162, 79, 0.3)', width: '100%', maxWidth: '480px' }}>
              <input type="email" placeholder="Your email address" style={{
            flex: 1, padding: '0.875rem 1.5rem',
            background: 'rgba(255,255,255,0.05)',
            border: 'none', outline: 'none',
            fontFamily: 'Poppins, sans-serif', fontSize: '0.875rem',
            color: '#E8DCCB',
        }}/>
              <button type="submit" style={{
            padding: '0.875rem 1.75rem',
            background: '#C8A24F', color: 'white',
            border: 'none', cursor: 'pointer',
            fontFamily: 'Poppins, sans-serif',
            fontSize: '0.75rem', fontWeight: 600,
            letterSpacing: '0.1em', textTransform: 'uppercase',
            transition: 'background 0.25s',
            whiteSpace: 'nowrap',
        }} onMouseEnter={e => e.currentTarget.style.background = '#A8852F'} onMouseLeave={e => e.currentTarget.style.background = '#C8A24F'}>
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div style={{ padding: '4rem 0 2rem' }}>
        <div className="container-luxury">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '2.5rem',
            marginBottom: '3rem',
        }}>
            {/* Brand Column */}
            <div>
              <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  height: '60px',
                  width: '60px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                }}>
                  <img 
                    src="/logo.png" 
                    alt="Moonbuy Logo" 
                    style={{ 
                      height: '100%',
                      width: '100%',
                      objectFit: 'cover'
                    }} 
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <span style={{
                      fontFamily: 'Cormorant Garamond, serif',
                      fontSize: '1.5rem',
                      fontWeight: 700,
                      color: '#FAF9F7',
                      letterSpacing: '0.15em',
                      lineHeight: 1,
                      textTransform: 'uppercase',
                  }}>
                    Moonbuy
                  </span>
                  <span style={{
                      fontFamily: 'Cormorant Garamond, serif',
                      fontSize: '0.75rem',
                      fontStyle: 'italic',
                      fontWeight: 600,
                      color: '#C9A36A',
                      letterSpacing: '0.1em',
                      lineHeight: 1.2,
                      marginTop: '0.2rem',
                      textTransform: 'uppercase'
                  }}>
                    EVERYDAY ELEGANCE
                  </span>
                </div>
              </div>
              <p style={{
            fontFamily: 'Poppins, sans-serif',
            fontSize: '0.82rem', color: '#888888',
            lineHeight: 1.7, marginBottom: '1.5rem',
        }}>
                Crafting elegance in every piece. Premium imitation jewellery that mirrors the beauty of fine gold.
              </p>

              {/* Social Links */}
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <a href={BRAND.instagramUrl || `https://www.instagram.com/${BRAND.instagram.replace('@', '')}/`} target="_blank" rel="noopener noreferrer" aria-label="Instagram" style={{
            width: '38px', height: '38px',
            border: '1px solid rgba(200, 162, 79, 0.3)',
            borderRadius: '50%', display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: '#888888',
            transition: 'all 0.25s ease',
        }} onMouseEnter={e => {
            const el = e.currentTarget;
            el.style.borderColor = '#C8A24F';
            el.style.color = '#C8A24F';
            el.style.backgroundColor = 'rgba(200, 162, 79, 0.1)';
        }} onMouseLeave={e => {
            const el = e.currentTarget;
            el.style.borderColor = 'rgba(200, 162, 79, 0.3)';
            el.style.color = '#888888';
            el.style.backgroundColor = 'transparent';
        }}>
                  <Instagram size={16}/>
                </a>
                <a href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" style={{
            width: '38px', height: '38px',
            border: '1px solid rgba(200, 162, 79, 0.3)',
            borderRadius: '50%', display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: '#888888',
            transition: 'all 0.25s ease',
        }} onMouseEnter={e => {
            const el = e.currentTarget;
            el.style.borderColor = '#C8A24F';
            el.style.color = '#C8A24F';
            el.style.backgroundColor = 'rgba(200, 162, 79, 0.1)';
        }} onMouseLeave={e => {
            const el = e.currentTarget;
            el.style.borderColor = 'rgba(200, 162, 79, 0.3)';
            el.style.color = '#888888';
            el.style.backgroundColor = 'transparent';
        }}>
                  <WhatsApp size={16} />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 style={{
            fontFamily: 'Poppins, sans-serif',
            fontSize: '0.65rem', fontWeight: 600,
            letterSpacing: '0.15em', textTransform: 'uppercase',
            color: '#C8A24F', marginBottom: '1.25rem',
        }}>
                Quick Links
              </h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {NAV_LINKS.map(link => (<li key={link.label}>
                    <Link to={link.href} style={{
                fontFamily: 'Poppins, sans-serif',
                fontSize: '0.825rem', color: '#666666',
                textDecoration: 'none', transition: 'color 0.25s ease',
            }} onMouseEnter={e => e.currentTarget.style.color = '#C8A24F'} onMouseLeave={e => e.currentTarget.style.color = '#666666'}>
                      {link.label}
                    </Link>
                  </li>))}
              </ul>
            </div>

            {/* Categories */}
            <div>
              <h4 style={{
            fontFamily: 'Poppins, sans-serif',
            fontSize: '0.65rem', fontWeight: 600,
            letterSpacing: '0.15em', textTransform: 'uppercase',
            color: '#C8A24F', marginBottom: '1.25rem',
        }}>
                Collections
              </h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {categories.map(cat => (<li key={cat.id || cat.slug}>
                    <Link to={`/category/${cat.slug || cat.id}`} style={{
                fontFamily: 'Poppins, sans-serif',
                fontSize: '0.825rem', color: '#666666',
                textDecoration: 'none', transition: 'color 0.25s ease',
            }} onMouseEnter={e => e.currentTarget.style.color = '#C8A24F'} onMouseLeave={e => e.currentTarget.style.color = '#666666'}>
                      {cat.name || cat.label}
                    </Link>
                  </li>))}
              </ul>
            </div>

            {/* Policies */}
            <div>
              <h4 style={{
            fontFamily: 'Poppins, sans-serif',
            fontSize: '0.65rem', fontWeight: 600,
            letterSpacing: '0.15em', textTransform: 'uppercase',
            color: '#C8A24F', marginBottom: '1.25rem',
        }}>
                Policies
              </h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {[
            { label: 'Privacy Policy', href: '/privacy-policy' },
            { label: 'Refund Policy', href: '/refund-policy' },
            { label: 'Shipping Policy', href: '/shipping-policy' },
            { label: 'Terms & Conditions', href: '/terms-conditions' },
        ].map(link => (<li key={link.label}>
                    <Link to={link.href} style={{
                fontFamily: 'Poppins, sans-serif',
                fontSize: '0.825rem', color: '#666666',
                textDecoration: 'none', transition: 'color 0.25s ease',
            }} onMouseEnter={e => e.currentTarget.style.color = '#C8A24F'} onMouseLeave={e => e.currentTarget.style.color = '#666666'}>
                      {link.label}
                    </Link>
                  </li>))}
              </ul>

              {/* Contact Info */}
              <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                <a href={`mailto:${BRAND.email}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#666666', textDecoration: 'none', fontSize: '0.82rem', fontFamily: 'Poppins, sans-serif', transition: 'color 0.25s' }} onMouseEnter={e => e.currentTarget.style.color = '#C8A24F'} onMouseLeave={e => e.currentTarget.style.color = '#666666'}>
                  <Mail size={14} style={{ flexShrink: 0 }}/>
                  {BRAND.email}
                </a>
                <a href={`tel:${BRAND.phone}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#666666', textDecoration: 'none', fontSize: '0.82rem', fontFamily: 'Poppins, sans-serif', transition: 'color 0.25s' }} onMouseEnter={e => e.currentTarget.style.color = '#C8A24F'} onMouseLeave={e => e.currentTarget.style.color = '#666666'}>
                  <Phone size={14} style={{ flexShrink: 0 }}/>
                  {BRAND.phone}
                </a>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#666666', fontSize: '0.82rem', fontFamily: 'Poppins, sans-serif' }}>
                  <MapPin size={14} style={{ flexShrink: 0 }}/>
                  {BRAND.address}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div style={{
            borderTop: '1px solid rgba(255,255,255,0.06)',
            paddingTop: '1.5rem',
            display: 'flex', flexDirection: 'column', gap: '0.5rem',
            alignItems: 'center', textAlign: 'center',
        }}>
            <p style={{
            fontFamily: 'Poppins, sans-serif',
            fontSize: '0.75rem', color: '#444444',
        }}>
              © {year} {BRAND.fullName}. All rights reserved.
            </p>
            <p style={{
            fontFamily: 'Poppins, sans-serif',
            fontSize: '0.75rem', color: '#666666', fontWeight: 500,
        }}>
              This website is managed by ARYA N M
            </p>
            <p style={{
            fontFamily: 'Poppins, sans-serif',
            fontSize: '0.72rem', color: '#333333',
            display: 'flex', alignItems: 'center', gap: '0.25rem',
        }}>
              Made with <Heart size={12} style={{ color: '#C8A24F', fill: '#C8A24F' }}/> in India
            </p>
          </div>
        </div>
      </div>
    </footer>);
}
