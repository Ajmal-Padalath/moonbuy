import { useState, useEffect } from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, ShoppingBag, MessageCircle, ArrowRight, Smartphone, Copy, ExternalLink, Package } from 'lucide-react';
import { toast } from 'sonner';
import { formatPrice } from '@/lib/utils';
import SEOHead from '@/components/common/SEOHead';
import { BRAND, UPI_CONFIG } from '@/constants';
import { phonepeApi, ordersApi } from '@/services/api';

function readStoredPendingOrder() {
    try {
        const raw = sessionStorage.getItem('sh_pending_payment_order');
        if (raw) return JSON.parse(raw);
    } catch {}
    return null;
}

export default function OrderSuccessPage() {
    const location = useLocation();
    const storedPending = readStoredPendingOrder();
    const searchParams = new URLSearchParams(location.search);
    const queryOrderNum = searchParams.get('order') || '';

    const initialOrder = location.state?.order || storedPending?.order || null;
    const txnId = location.state?.txnId || storedPending?.txnId || null;

    const [order, setOrder] = useState(initialOrder);
    const [isLoadingOrder, setIsLoadingOrder] = useState(!initialOrder && !!queryOrderNum);
    const [isVerifying, setIsVerifying] = useState(false);

    useEffect(() => {
        if (!order && queryOrderNum) {
            setIsLoadingOrder(true);
            ordersApi.getByOrderNumber(queryOrderNum)
                .then(res => {
                    if (res?.data) setOrder(res.data);
                })
                .catch(() => {})
                .finally(() => setIsLoadingOrder(false));
        }
    }, [order, queryOrderNum]);

    const orderId = order?.id;
    const paymentStatus = order?.payment_status;

    useEffect(() => {
        if (txnId && orderId && paymentStatus !== 'paid' && paymentStatus !== 'completed') {
            setIsVerifying(true);
            phonepeApi.checkStatus(txnId).then(res => {
                if (res?.state === 'COMPLETED' || res?.success) {
                    toast.success('Payment Status Verified: COMPLETED');
                    setOrder(prev => prev ? { ...prev, payment_status: 'paid', order_status: 'confirmed' } : prev);
                    if (!String(orderId).startsWith('local-')) {
                        ordersApi.markPaymentCompleted(orderId).catch(() => {});
                    }
                    try {
                        sessionStorage.removeItem('sh_pending_payment_order');
                    } catch {}
                }
            }).catch(() => {}).finally(() => setIsVerifying(false));
        }
    }, [txnId, orderId, paymentStatus]);

    if (isLoadingOrder) {
        return (
            <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAF9F7' }}>
                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', color: '#888888' }}>Confirming your order...</p>
            </div>
        );
    }

    // Guard: if accessed directly without order context, redirect home
    if (!order) {
        return <Navigate to="/" replace/>;
    }


    const formattedAmount = Number(order.total || 0).toFixed(2);
    const paymentUrl = `upi://pay?pa=${UPI_CONFIG.upiId}&pn=${encodeURIComponent(UPI_CONFIG.payeeName)}&tr=${order.order_number || '1001'}&mc=5399&am=${formattedAmount}&cu=INR`;
    const dynamicQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(paymentUrl)}`;

    const copyUpiId = () => {
        navigator.clipboard.writeText(UPI_CONFIG.upiId);
        toast.success(`UPI ID copied: ${UPI_CONFIG.upiId}`);
    };

    const copyAmount = () => {
        navigator.clipboard.writeText(String(order.total));
        toast.success(`Amount ₹${order.total} copied!`);
    };

    const whatsappMessage = encodeURIComponent(`Hi Moonbuy, I have placed order: ${order.order_number || 'Order'}. Please confirm my order details.`);

    return (<>
      <SEOHead title="Order Placed Successfully – Moonbuy" description="Thank you for your purchase. We are verifying your order payment."/>

      <div style={{ backgroundColor: '#FAF9F7', minHeight: '100vh', padding: '4rem 0' }}>
        <div className="container-luxury" style={{ maxWidth: '640px' }}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} className="bg-white p-5 sm:p-12 rounded-2xl border border-[#E8E4DE] text-center shadow-md">
            {/* Tick Mark */}
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#E8F5E9', color: '#2E7D32', marginBottom: '1.5rem' }}>
              <CheckCircle2 size={48}/>
            </div>

            <p className="text-label" style={{ color: '#C8A24F', marginBottom: '0.5rem' }}>✦ Thank You for Your Patronage ✦</p>
            <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.5rem', fontWeight: 400, color: 'var(--color-primary)', marginBottom: '1.5rem', lineHeight: 1.2 }}>
              {order.payment_status === 'paid' || order.payment_status === 'completed' || order.order_status === 'confirmed' ? 'Order Confirmed & Payment Verified!' : 'Order Saved Successfully!'}
            </h1>
            {isVerifying && (
              <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.78rem', color: '#5F259F', marginBottom: '1rem', fontWeight: 500 }}>
                Verifying PhonePe payment status...
              </p>
            )}
            <div className="gold-line" style={{ marginBottom: '2rem' }}/>

            {order.payment_status === 'paid' || order.order_status === 'confirmed' ? (
              /* Payment Confirmed Banner */
              <div style={{ border: '1.5px solid #2E7D32', borderRadius: '1rem', padding: '1.75rem', backgroundColor: '#E8F5E9', marginBottom: '2rem', textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: '#2E7D32' }}>
                  <CheckCircle2 size={24} />
                  <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 600, margin: 0 }}>
                    Payment Received ({formatPrice(order.total)})
                  </h3>
                </div>
                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.825rem', color: '#1B5E20', margin: 0 }}>
                  Transaction processed successfully via <strong>PhonePe Payment Gateway</strong>. Your order is now being prepared for shipping!
                </p>
              </div>
            ) : (
              /* PhonePe Pending Payment Box */
              <div style={{ border: '2px dashed #5F259F', borderRadius: '1rem', padding: '1.75rem', backgroundColor: '#F9F5FF', marginBottom: '2rem', textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <Smartphone size={22} style={{ color: '#5F259F' }} />
                  <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 600, color: '#5F259F' }}>
                    Complete Payment via PhonePe / UPI
                  </h3>
                </div>

                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.825rem', color: '#4A3266', marginBottom: '1.25rem' }}>
                  Amount to Pay: <strong style={{ color: '#5F259F', fontSize: '1.2rem' }}>{formatPrice(order.total)}</strong>
                </p>

                {/* Dynamic QR Code preview displaying exact order amount */}
                <div style={{ display: 'inline-block', backgroundColor: 'white', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #E5D5F5', marginBottom: '1.25rem', boxShadow: '0 2px 8px rgba(95, 37, 159, 0.1)' }}>
                  <img 
                    src={dynamicQrUrl} 
                    alt={`UPI QR Code for ${formatPrice(order.total)}`} 
                    style={{ width: '180px', height: '180px', objectFit: 'contain' }} 
                    onError={(e) => { e.currentTarget.src = UPI_CONFIG.qrCodeImage; }} 
                  />
                  <p style={{ fontSize: '0.75rem', fontFamily: 'Poppins, sans-serif', color: '#5F259F', fontWeight: 600, marginTop: '0.4rem' }}>
                    Scan to Pay {formatPrice(order.total)}
                  </p>
                  <p style={{ fontSize: '0.68rem', fontFamily: 'Poppins, sans-serif', color: '#888888' }}>
                    (Works with GPay / PhonePe / Paytm / BHIM)
                  </p>
                </div>

                {/* Pay Now Button */}
                <a
                  href={paymentUrl}
                  className="btn-primary"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    padding: '0.85rem 1.75rem',
                    backgroundColor: '#5F259F',
                    borderColor: '#5F259F',
                    width: '100%',
                    textDecoration: 'none',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    marginBottom: '1rem',
                  }}
                >
                  <Smartphone size={18} />
                  Open PhonePe / UPI App ({formatPrice(order.total)})
                  <ExternalLink size={16} />
                </a>

                {/* UPI & Amount Copy Box */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'white', border: '1px solid #E5D5F5', borderRadius: '0.5rem', padding: '0.6rem 0.85rem' }}>
                    <span style={{ fontSize: '0.8rem', fontFamily: 'Poppins, sans-serif', color: '#333333' }}>
                      UPI ID: <strong style={{ color: '#5F259F' }}>{UPI_CONFIG.upiId}</strong>
                    </span>
                    <button
                      onClick={copyUpiId}
                      style={{
                        background: '#F0E6FF',
                        border: '1px solid #D6BCFA',
                        borderRadius: '0.375rem',
                        padding: '0.3rem 0.6rem',
                        color: '#5F259F',
                        fontSize: '0.75rem',
                        fontFamily: 'Poppins, sans-serif',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                      }}
                    >
                      <Copy size={14} />
                      Copy UPI ID
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'white', border: '1px solid #E5D5F5', borderRadius: '0.5rem', padding: '0.6rem 0.85rem' }}>
                    <span style={{ fontSize: '0.8rem', fontFamily: 'Poppins, sans-serif', color: '#333333' }}>
                      Amount: <strong style={{ color: '#5F259F' }}>{formatPrice(order.total)}</strong>
                    </span>
                    <button
                      onClick={copyAmount}
                      style={{
                        background: '#F0E6FF',
                        border: '1px solid #D6BCFA',
                        borderRadius: '0.375rem',
                        padding: '0.3rem 0.6rem',
                        color: '#5F259F',
                        fontSize: '0.75rem',
                        fontFamily: 'Poppins, sans-serif',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                      }}
                    >
                      <Copy size={14} />
                      Copy Amount
                    </button>
                  </div>
                </div>

                {/* Bank Limit Warning Box */}
                <div style={{ backgroundColor: '#FFFDF0', border: '1px solid #F6E05E', borderRadius: '0.625rem', padding: '0.75rem 1rem', fontSize: '0.78rem', fontFamily: 'Poppins, sans-serif', color: '#744210', textAlign: 'left', display: 'flex', gap: '0.625rem', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '1rem', flexShrink: 0 }}>ℹ️</span>
                  <div style={{ lineHeight: '1.5' }}>
                    <strong>Getting "Bank Limit Exceeded" error on link click?</strong>
                    <br />
                    SBI & Indian banks block automated browser links to personal UPI accounts. To pay without errors:
                    <ol style={{ margin: '0.4rem 0 0 1.1rem', padding: 0 }}>
                      <li>Copy the UPI ID: <strong>{UPI_CONFIG.upiId}</strong></li>
                      <li>Open <strong>GPay / PhonePe / Paytm</strong> app</li>
                      <li>Select <strong>Pay UPI ID</strong> or <strong>Scan QR Code</strong> and pay <strong>{formatPrice(order.total)}</strong>.</li>
                    </ol>
                  </div>
                </div>
              </div>
            )}


            {/* Order summary info */}
            <div style={{ backgroundColor: '#FAF9F7', borderRadius: '0.75rem', padding: '1.5rem', marginBottom: '2.5rem', textAlign: 'left', border: '1px solid #F0EDE8' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Poppins, sans-serif', fontSize: '0.825rem', marginBottom: '0.75rem', borderBottom: '1px solid #E8E4DE', paddingBottom: '0.5rem' }}>
                <span style={{ color: '#888888' }}>Order Number</span>
                <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>{order.order_number}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Poppins, sans-serif', fontSize: '0.825rem', marginBottom: '0.75rem' }}>
                <span style={{ color: '#888888' }}>Customer Name</span>
                <span style={{ color: 'var(--color-primary)', fontWeight: 500 }}>{order.customer_name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Poppins, sans-serif', fontSize: '0.825rem', marginBottom: '0.75rem' }}>
                <span style={{ color: '#888888' }}>Payment Method</span>
                <span style={{ color: 'var(--color-primary)', fontWeight: 500 }}>{order.payment_method}</span>
              </div>
              {(() => {
                const orderShipping = Number(order.shipping_charge) || 0;
                const orderSubtotal = order.subtotal != null ? Number(order.subtotal) : Math.max(0, (Number(order.total) || 0) - orderShipping);
                return (
                  <div style={{ borderTop: '1px solid #E8E4DE', paddingTop: '0.6rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem' }}>
                      <span style={{ color: '#888888' }}>Product Subtotal</span>
                      <span style={{ color: 'var(--color-primary)', fontWeight: 500 }}>{formatPrice(orderSubtotal)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem' }}>
                      <span style={{ color: '#888888' }}>Shipping Charge</span>
                      <span style={{ color: orderShipping === 0 ? '#2E7D32' : 'var(--color-primary)', fontWeight: 500 }}>
                        {orderShipping === 0 ? `Free (${formatPrice(0)})` : formatPrice(orderShipping)}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Poppins, sans-serif', fontSize: '0.875rem', borderTop: '1px dashed #E8E4DE', paddingTop: '0.5rem', marginTop: '0.15rem' }}>
                      <span style={{ color: '#555555', fontWeight: 650 }}>Grand Total</span>
                      <span style={{ color: '#C8A24F', fontWeight: 650 }}>{formatPrice(order.total)}</span>
                    </div>
                  </div>
                );
              })()}
              {order.customer_phone && (
                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.74rem', color: '#666666', marginTop: '0.875rem', paddingTop: '0.75rem', borderTop: '1px dashed #E8E4DE' }}>
                  You can track this order anytime in <strong>My Orders</strong> using your phone number (<strong>{order.customer_phone}</strong>) or email.
                </p>
              )}
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <a href={`https://wa.me/${BRAND.whatsapp}?text=${whatsappMessage}`} target="_blank" rel="noopener noreferrer" style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
            padding: '0.9rem', backgroundColor: '#25D366', color: 'white', textDecoration: 'none',
            borderRadius: '9999px', fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem',
            fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase',
            transition: 'background 0.25s',
        }} onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#1ebd59')} onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#25D366')}>
                <MessageCircle fill="white" size={16}/>
                Confirm Order on WhatsApp
              </a>

              <Link to="/my-orders" className="btn-gold" style={{ width: '100%', padding: '0.85rem', textDecoration: 'none' }}>
                <Package size={16} />
                View My Orders
              </Link>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link to="/collections" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
            padding: '0.8rem', border: '1px solid #111111', borderRadius: '9999px',
            color: 'var(--color-primary)', textDecoration: 'none', fontFamily: 'Poppins, sans-serif',
            fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
            transition: 'all 0.25s',
        }} onMouseEnter={e => {
            const el = e.currentTarget;
            el.style.backgroundColor = 'var(--color-primary)';
            el.style.color = 'white';
        }} onMouseLeave={e => {
            const el = e.currentTarget;
            el.style.backgroundColor = 'transparent';
            el.style.color = 'var(--color-primary)';
        }}>
                  <ShoppingBag size={14}/>
                  Continue Shop
                </Link>

                <Link to="/" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
            padding: '0.8rem', backgroundColor: '#FAF9F7', border: '1px solid #E8E4DE',
            borderRadius: '9999px', color: '#555555', textDecoration: 'none',
            fontFamily: 'Poppins, sans-serif', fontSize: '0.78rem', fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.05em', transition: 'all 0.25s',
        }} onMouseEnter={e => (e.currentTarget.style.borderColor = '#C8A24F')} onMouseLeave={e => (e.currentTarget.style.borderColor = '#E8E4DE')}>
                  Go Home Page
                  <ArrowRight size={14}/>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>);
}

