import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Heart, Search, Menu, X, ChevronDown, User as UserIcon, LogOut, Package, Truck } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { useCategories } from '@/hooks/useShop';
import { NAV_LINKS } from '@/constants';
import CartDrawer from '@/components/cart/CartDrawer';
import AuthModal from '@/components/auth/AuthModal';

const LOGO_TEXT = {
  shine: 'ITHAL',
  byArya: 'EVERYDAY ELEGANCE',
};

export default function Navbar() {
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { user, isAuthenticated, signOut } = useUserAuth();
  const { data: categories = [] } = useCategories({ isActive: true });
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [collectionsOpen, setCollectionsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile and menus on route change
  useEffect(() => {
    setIsMobileOpen(false);
    setCollectionsOpen(false);
    setIsUserMenuOpen(false);
  }, [pathname]);

  const isHome = pathname === '/';
  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || (user?.phone ? `+91 ${user.phone}` : 'Account');
  const userInitial = userName.charAt(0).toUpperCase();

  const getLinkStyle = (path) => ({
    fontFamily: 'Poppins, sans-serif',
    fontSize: '0.8rem',
    fontWeight: 600,
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    color: pathname === path ? '#A7804B' : '#4A3828',
    textDecoration: 'none',
    transition: 'color 0.25s ease',
    position: 'relative',
    borderBottom: pathname === path ? '1.5px solid #A7804B' : '1.5px solid transparent',
    paddingBottom: '0.2rem'
  });

  return (<>
      {/* Mobile Announcement Bar */}
      <div className="lg:hidden" style={{
          backgroundColor: '#8C7A58',
          color: '#FFF9EF',
          padding: '0.5rem',
          textAlign: 'center',
          fontSize: '0.6rem',
          letterSpacing: '0.15em',
          fontFamily: 'Poppins, sans-serif',
          textTransform: 'uppercase',
          fontWeight: 500,
          zIndex: 201,
          position: 'relative'
      }}>
          PREMIUM JEWELLERY &mdash; JEWELLERY FOR EVERYDAY MOMENTS
      </div>

    {/* Main Navbar & Announcement Bar Combined */}
    <motion.nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 200,
      transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      backgroundColor: isScrolled ? 'rgba(248, 242, 232, 0.97)' : '#F8F2E8',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: isScrolled ? '1px solid #DED0BC' : '1px solid rgba(222, 208, 188, 0.6)',
      boxShadow: isScrolled ? '0 4px 30px rgba(0,0,0,0.06)' : 'none',
    }}>
      <div className="container-luxury">
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 'clamp(76px, 13vw, 132px)', padding: 'clamp(0.45rem, 1.5vw, 1rem) 0 clamp(0.35rem, 1vw, 0.85rem)' }}>

          {/* Left Column (Announcement + Navigation) */}
          <div className="hidden md:flex flex-col justify-between md:self-stretch" style={{ flex: 1 }}>
            <div className="hidden lg:block" style={{
              color: '#6E5A3A', fontSize: '0.7rem', letterSpacing: '0.16em',
              fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', fontWeight: 600
            }}>
              &mdash;&nbsp;&nbsp;PREMIUM QUALITY JEWELS&nbsp;&nbsp;&mdash;
            </div>
            <div className="hidden md:flex" style={{ gap: '2.5rem', alignItems: 'center', marginTop: 'auto' }}>
              <Link to="/" style={getLinkStyle('/')} onMouseEnter={e => e.currentTarget.style.color = '#A7804B'} onMouseLeave={e => { if (pathname !== '/') e.currentTarget.style.color = '#4A3828' }}>HOME</Link>

              {/* Shop / Collections Dropdown */}
              <div style={{ position: 'relative' }} onMouseEnter={() => setCollectionsOpen(true)} onMouseLeave={() => setCollectionsOpen(false)}>
                <Link to="/collections" style={{
                  ...getLinkStyle('/collections'),
                  display: 'flex', alignItems: 'center', gap: '0.25rem'
                }} onMouseEnter={e => e.currentTarget.style.color = '#A7804B'} onMouseLeave={e => { if (pathname !== '/collections') e.currentTarget.style.color = '#4A3828' }}>
                  SHOP
                  <ChevronDown size={13} style={{ transition: 'transform 0.25s', transform: collectionsOpen ? 'rotate(180deg)' : 'rotate(0)' }} />
                </Link>

                {/* Mega dropdown */}
                <AnimatePresence>
                  {collectionsOpen && (<motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.2 }} style={{
                    position: 'absolute',
                    top: 'calc(100% + 0.5rem)',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'white',
                    border: '1px solid #E8E4DE',
                    borderRadius: '0.75rem',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
                    padding: '1.25rem',
                    minWidth: '320px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.25rem',
                    zIndex: 100,
                  }}>
                    {categories.map(cat => (<Link key={cat.id || cat.slug} to={`/category/${cat.slug || cat.id}`} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.625rem 0.875rem',
                      borderRadius: '0.5rem',
                      fontFamily: 'Poppins, sans-serif',
                      fontSize: '0.8rem',
                      color: '#333333',
                      textDecoration: 'none',
                      transition: 'all 0.2s ease',
                    }} onMouseEnter={e => {
                      const el = e.currentTarget;
                      el.style.backgroundColor = '#FAF9F7';
                      el.style.color = '#C8A24F';
                    }} onMouseLeave={e => {
                      const el = e.currentTarget;
                      el.style.backgroundColor = 'transparent';
                      el.style.color = '#333333';
                    }}>
                      <span style={{ color: '#C8A24F', fontSize: '0.6rem' }}>✦</span>
                      {cat.name || cat.label}
                    </Link>))}
                    <div style={{ gridColumn: '1 / -1', borderTop: '1px solid #E8E4DE', marginTop: '0.5rem', paddingTop: '0.75rem' }}>
                      <Link to="/collections" style={{
                        display: 'block',
                        textAlign: 'center',
                        fontFamily: 'Poppins, sans-serif',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        color: '#C8A24F',
                        textDecoration: 'none',
                      }}>
                        View All Collections →
                      </Link>
                    </div>
                  </motion.div>)}
                </AnimatePresence>
              </div>

              <Link to="/about" style={getLinkStyle('/about')} onMouseEnter={e => e.currentTarget.style.color = '#A7804B'} onMouseLeave={e => { if (pathname !== '/about') e.currentTarget.style.color = '#4A3828' }}>ABOUT US</Link>
            </div>
          </div>

          {/* Center Logo */}
          <Link to="/" className="nav-logo-container shrink-0 relative md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 flex items-center justify-center z-10">
            <img src="/logo-header.png" alt="ITHAL Logo" className="nav-logo" />
          </Link>

          {/* Right Column (Announcement + Icons) */}
          <div className="self-center md:self-stretch" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div className="hidden lg:block" style={{
              color: '#6E5A3A', fontSize: '0.7rem', letterSpacing: '0.16em',
              fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', fontWeight: 600
            }}>
              &mdash;&nbsp;&nbsp;JEWELLERY FOR EVERYDAY MOMENTS&nbsp;&nbsp;&mdash;
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 'clamp(0.25rem, 1vw, 1.5rem)', flexWrap: 'wrap', marginTop: 'auto' }}>
              <Link to="/contact" style={{ ...getLinkStyle('/contact'), marginRight: '0.75rem' }} className="hidden md:block" onMouseEnter={e => e.currentTarget.style.color = '#A7804B'} onMouseLeave={e => { if (pathname !== '/contact') e.currentTarget.style.color = '#4A3828' }}>CONTACT</Link>
              {/* Search */}
              <button onClick={() => setIsSearchOpen(true)} aria-label="Search" style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: '#4A3828', padding: 'clamp(0.2rem, 1vw, 0.5rem)', borderRadius: '0.5rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'color 0.25s ease',
              }} onMouseEnter={e => e.currentTarget.style.color = '#A7804B'} onMouseLeave={e => e.currentTarget.style.color = '#4A3828'}>
                <Search size={20} />
              </button>

              {/* User Account / Auth Dropdown */}
              <div style={{ position: 'relative' }}>
                {isAuthenticated ? (
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    aria-label="User Account Menu"
                    style={{
                      background: 'none',
                      border: '1px solid #C8A24F',
                      cursor: 'pointer',
                      color: '#C8A24F',
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      fontFamily: 'Cormorant Garamond, serif',
                      backgroundColor: '#FFFDF9',
                    }}
                  >
                    {userInitial}
                  </button>
                ) : (
                  <button
                    onClick={() => setIsAuthModalOpen(true)}
                    aria-label="Sign In / Register"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#4A3828',
                      padding: 'clamp(0.2rem, 1vw, 0.5rem)',
                      borderRadius: '0.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'color 0.25s ease',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = '#A7804B'}
                    onMouseLeave={e => e.currentTarget.style.color = '#4A3828'}
                  >
                    <UserIcon size={20} />
                  </button>
                )}

                {/* Logged in User Menu Dropdown */}
                <AnimatePresence>
                  {isUserMenuOpen && isAuthenticated && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 0.5rem)',
                        right: 0,
                        backgroundColor: 'white',
                        border: '1px solid #E8E4DE',
                        borderRadius: '0.75rem',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
                        padding: '0.75rem',
                        minWidth: '220px',
                        zIndex: 250,
                      }}
                    >
                      <div style={{ padding: '0.5rem 0.75rem', borderBottom: '1px solid #F0EDE8', marginBottom: '0.5rem' }}>
                        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                          {userName}
                        </p>
                        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.7rem', color: '#888888', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {user?.email || (user?.phone ? `+91 ${user.phone}` : '')}
                        </p>
                      </div>

                      <Link
                        to="/my-orders"
                        onClick={() => setIsUserMenuOpen(false)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.5rem 0.75rem',
                          borderRadius: '0.375rem',
                          color: 'var(--color-primary)',
                          fontFamily: 'Poppins, sans-serif',
                          fontSize: '0.78rem',
                          fontWeight: 500,
                          textDecoration: 'none',
                          marginBottom: '0.25rem',
                        }}
                      >
                        <Package size={14} style={{ color: '#C8A24F' }} />
                        My Orders
                      </Link>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          signOut();
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.5rem 0.75rem',
                          borderRadius: '0.375rem',
                          background: 'none',
                          border: 'none',
                          color: '#D32F2F',
                          fontFamily: 'Poppins, sans-serif',
                          fontSize: '0.78rem',
                          fontWeight: 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <LogOut size={14} />
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Cart */}
              <button onClick={() => setIsCartOpen(true)} aria-label="Shopping cart" style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: '#4A3828', padding: 'clamp(0.2rem, 1vw, 0.5rem)', borderRadius: '0.5rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
                transition: 'color 0.25s ease',
              }} onMouseEnter={e => e.currentTarget.style.color = '#A7804B'} onMouseLeave={e => e.currentTarget.style.color = '#4A3828'}>
                <ShoppingBag size={20} />
                <span style={{
                  position: 'absolute', top: '0', right: '0', background: '#8C7A58',
                  color: 'white', borderRadius: '50%', minWidth: '16px', height: '16px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.65rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif',
                  opacity: itemCount > 0 ? 1 : 0
                }}>{itemCount}</span>
              </button>

              {/* Mobile Menu Toggle */}
              <button onClick={() => setIsMobileOpen(!isMobileOpen)} aria-label="Toggle menu" className="flex md:hidden items-center justify-center" style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: '#4A3828', padding: 'clamp(0.2rem, 1vw, 0.5rem)',
              }}>
                {isMobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileOpen && (<motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} style={{
          overflow: 'hidden',
          borderTop: '1px solid #E8E4DE',
          backgroundColor: '#FAFAF8',
        }}>
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {NAV_LINKS.map(link => (<Link key={link.label} to={link.href} style={{
              fontFamily: 'Poppins, sans-serif',
              fontSize: '0.9rem',
              fontWeight: 500,
              letterSpacing: '0.06em',
              color: pathname === link.href ? '#C8A24F' : '#333333',
              textDecoration: 'none',
              padding: '0.75rem 0',
              borderBottom: '1px solid #F0EDE8',
              display: 'block',
            }}>
              {link.label}
            </Link>))}

            <Link to="/my-orders" style={{
              fontFamily: 'Poppins, sans-serif',
              fontSize: '0.9rem',
              fontWeight: 500,
              letterSpacing: '0.06em',
              color: pathname === '/my-orders' ? '#C8A24F' : '#333333',
              textDecoration: 'none',
              padding: '0.75rem 0',
              borderBottom: '1px solid #F0EDE8',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}>
              <Package size={16} style={{ color: '#C8A24F' }} />
              My Orders
            </Link>

            {/* Mobile Auth Button */}
            {isAuthenticated ? (
              <button
                onClick={() => {
                  setIsMobileOpen(false);
                  signOut();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#D32F2F',
                  padding: '0.75rem 0',
                  borderBottom: '1px solid #F0EDE8',
                  background: 'none',
                  border: 'none',
                  fontFamily: 'Poppins, sans-serif',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                <LogOut size={16} />
                Sign Out ({userName})
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsMobileOpen(false);
                  setIsAuthModalOpen(true);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#C8A24F',
                  padding: '0.75rem 0',
                  borderBottom: '1px solid #F0EDE8',
                  background: 'none',
                  border: 'none',
                  fontFamily: 'Poppins, sans-serif',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <UserIcon size={16} />
                Sign In / Register
              </button>
            )}

            <div style={{ paddingTop: '1rem' }}>
              <p style={{ fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#C8A24F', fontWeight: 600, marginBottom: '0.75rem' }}>
                Categories
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                {categories.map(cat => (<Link key={cat.id || cat.slug} to={`/category/${cat.slug || cat.id}`} style={{
                  fontFamily: 'Poppins, sans-serif',
                  fontSize: '0.8rem',
                  color: '#555555',
                  textDecoration: 'none',
                  padding: '0.5rem 0',
                }}>
                  {cat.name || cat.label}
                </Link>))}
              </div>
            </div>
          </div>
        </motion.div>)}
      </AnimatePresence>
    </motion.nav>

    {/* Auth Modal */}
    <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />

    {/* Search Overlay */}
    <AnimatePresence>
      {isSearchOpen && (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{
        position: 'fixed', inset: 0, zIndex: 300,
        backgroundColor: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'flex-start',
        justifyContent: 'center', paddingTop: '8rem',
      }} onClick={() => setIsSearchOpen(false)}>
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} style={{
          background: '#FFFDF9', borderRadius: '0.5rem', border: '1px solid #DED0BC',
          padding: '1.5rem', width: '90%', maxWidth: '600px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        }} onClick={e => e.stopPropagation()}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid #DED0BC', paddingBottom: '0.75rem' }}>
            <Search size={20} style={{ color: '#8C7A58', flexShrink: 0 }} />
            <input autoFocus type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search for jewellery..." style={{
              flex: 1, border: 'none', outline: 'none',
              fontFamily: 'Poppins, sans-serif', fontSize: '1.1rem',
              color: '#333333', background: 'transparent',
            }} onKeyDown={e => {
              if (e.key === 'Enter' && searchQuery.trim()) {
                setIsSearchOpen(false);
                navigate(`/collections?search=${encodeURIComponent(searchQuery.trim())}`);
              }
              if (e.key === 'Escape')
                setIsSearchOpen(false);
            }} />
            <button onClick={() => setIsSearchOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888888', display: 'flex' }}>
              <X size={20} />
            </button>
          </div>
          <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', color: '#888888', marginTop: '0.75rem' }}>
            Press Enter to search · Esc to close
          </p>
        </motion.div>
      </motion.div>)}
    </AnimatePresence>

    {/* Cart Drawer */}
    <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
  </>);
}

