import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { formatPrice, getProductPrimaryImage } from '@/lib/utils';
export default function CartDrawer({ isOpen, onClose }) {
    const { items, total, itemCount, removeItem, updateQuantity } = useCart();
    return (<AnimatePresence>
      {isOpen && (<>
          {/* Backdrop */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} style={{
                position: 'fixed', inset: 0, zIndex: 300,
                backgroundColor: 'rgba(0,0,0,0.4)',
                backdropFilter: 'blur(4px)',
            }}/>

          {/* Drawer */}
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} style={{
                position: 'fixed', top: 0, right: 0, bottom: 0, zIndex: 400,
                width: '100%', maxWidth: '440px',
                backgroundColor: '#FAF9F7',
                display: 'flex', flexDirection: 'column',
                boxShadow: '-20px 0 60px rgba(0,0,0,0.12)',
            }}>
            {/* Header */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '1.5rem', borderBottom: '1px solid #E8E4DE',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <ShoppingBag size={20} style={{ color: '#C8A24F' }}/>
                <h2 style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '1.5rem', fontWeight: 500, color: 'var(--color-primary)',
            }}>
                  Your Cart
                </h2>
                {itemCount > 0 && (<span style={{
                    background: '#C8A24F', color: 'white', borderRadius: '50%',
                    width: '22px', height: '22px', fontSize: '0.7rem',
                    fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'Poppins, sans-serif',
                }}>
                    {itemCount}
                  </span>)}
              </div>
              <button onClick={onClose} aria-label="Close cart" style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: '#888888', padding: '0.5rem',
                borderRadius: '0.5rem', display: 'flex',
                transition: 'color 0.25s',
            }} onMouseEnter={e => e.currentTarget.style.color = 'var(--color-primary)'} onMouseLeave={e => e.currentTarget.style.color = '#888888'}>
                <X size={22}/>
              </button>
            </div>

            {/* Cart Items */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem 1.5rem' }}>
              {items.length === 0 ? (<div style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    justifyContent: 'center', height: '100%', gap: '1rem',
                    textAlign: 'center', padding: '2rem',
                }}>
                  <ShoppingBag size={48} style={{ color: '#E8DCCB' }}/>
                  <div>
                    <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
                      Your cart is empty
                    </h3>
                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', color: '#888888' }}>
                      Discover our beautiful jewellery collection
                    </p>
                  </div>
                  <button onClick={onClose} className="btn-gold" style={{ marginTop: '0.5rem' }}>
                    <span>Explore Collections</span>
                  </button>
                </div>) : (<div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {items.map(item => {
                    const price = item.product.offer_price ?? item.product.price;
                    const primaryImage = getProductPrimaryImage(item.product);
                    return (<motion.div key={item.product.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 20 }} style={{
                            display: 'flex', gap: '1rem',
                            padding: '1rem', backgroundColor: 'white',
                            borderRadius: '0.75rem', border: '1px solid #F0EDE8',
                        }}>
                        {/* Product Image */}
                        <div style={{
                            width: '80px', height: '80px', flexShrink: 0,
                            borderRadius: '0.5rem', overflow: 'hidden',
                            backgroundColor: '#F5F3F0',
                        }}>
                          {primaryImage ? (<img src={primaryImage} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>) : (<div style={{
                                width: '100%', height: '100%',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: '#C8A24F', fontSize: '1.5rem',
                            }}>
                              ✦
                            </div>)}
                        </div>

                        {/* Product Info */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h4 style={{
                            fontFamily: 'Cormorant Garamond, serif',
                            fontSize: '1rem', fontWeight: 500,
                            color: 'var(--color-primary)', marginBottom: '0.25rem',
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                            {item.product.name}
                          </h4>
                          <p style={{
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.9rem', fontWeight: 600,
                            color: '#C8A24F',
                        }}>
                            {formatPrice(price)}
                          </p>

                          {/* Quantity Controls */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                            <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} aria-label="Decrease quantity" style={{
                            width: '28px', height: '28px', border: '1px solid #E8E4DE',
                            borderRadius: '50%', background: 'none', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#333333', transition: 'all 0.2s',
                        }} onMouseEnter={e => {
                            const el = e.currentTarget;
                            el.style.borderColor = '#C8A24F';
                            el.style.color = '#C8A24F';
                        }} onMouseLeave={e => {
                            const el = e.currentTarget;
                            el.style.borderColor = '#E8E4DE';
                            el.style.color = '#333333';
                        }}>
                              <Minus size={12}/>
                            </button>
                            <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.875rem', fontWeight: 500, minWidth: '20px', textAlign: 'center' }}>
                              {item.quantity}
                            </span>
                            <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} aria-label="Increase quantity" style={{
                            width: '28px', height: '28px', border: '1px solid #E8E4DE',
                            borderRadius: '50%', background: 'none', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#333333', transition: 'all 0.2s',
                        }} onMouseEnter={e => {
                            const el = e.currentTarget;
                            el.style.borderColor = '#C8A24F';
                            el.style.color = '#C8A24F';
                        }} onMouseLeave={e => {
                            const el = e.currentTarget;
                            el.style.borderColor = '#E8E4DE';
                            el.style.color = '#333333';
                        }}>
                              <Plus size={12}/>
                            </button>

                            <button onClick={() => removeItem(item.product.id)} aria-label="Remove item" style={{
                            marginLeft: 'auto', background: 'none', border: 'none',
                            cursor: 'pointer', color: '#BBBBBB', padding: '4px',
                            display: 'flex', transition: 'color 0.2s',
                        }} onMouseEnter={e => e.currentTarget.style.color = '#C62828'} onMouseLeave={e => e.currentTarget.style.color = '#BBBBBB'}>
                              <Trash2 size={14}/>
                            </button>
                          </div>
                        </div>
                      </motion.div>);
                })}
                </div>)}
            </div>

            {/* Footer */}
            {items.length > 0 && (<div style={{
                    borderTop: '1px solid #E8E4DE',
                    padding: '1.5rem',
                    backgroundColor: 'white',
                }}>
                {/* Totals */}
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', color: '#888888' }}>Subtotal</span>
                    <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', color: '#333333', fontWeight: 500 }}>{formatPrice(total)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.75rem', borderTop: '1px solid #F0EDE8' }}>
                    <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-primary)' }}>Total</span>
                    <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', fontWeight: 600, color: '#C8A24F' }}>
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>

                <Link to="/checkout" onClick={onClose} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    gap: '0.5rem', padding: '0.875rem', borderRadius: '9999px',
                    backgroundColor: 'var(--color-primary)', color: 'white', textDecoration: 'none',
                    fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem',
                    fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase',
                    transition: 'background 0.25s ease',
                }} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#C8A24F'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--color-primary)'}>
                  Proceed to Checkout
                  <ArrowRight size={16}/>
                </Link>

                <p style={{
                    textAlign: 'center', fontFamily: 'Poppins, sans-serif',
                    fontSize: '0.72rem', color: '#888888', marginTop: '0.75rem',
                }}>
                  🔒 Secure Payment via UPI / QR Code
                </p>
              </div>)}
          </motion.div>
        </>)}
    </AnimatePresence>);
}
