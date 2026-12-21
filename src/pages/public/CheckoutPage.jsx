import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, Loader2, ShieldCheck, Smartphone, ExternalLink, UserCheck, UserX, X, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useCart } from '@/contexts/CartContext';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { formatPrice, getProductPrimaryImage, normalizePhone } from '@/lib/utils';
import SEOHead from '@/components/common/SEOHead';
import { ordersApi, phonepeApi } from '@/services/api';
import { useShippingSettings } from '@/hooks/useShop';
import { UPI_CONFIG } from '@/constants';
import AuthModal from '@/components/auth/AuthModal';

export default function CheckoutPage() {
    const { items, total, clearCart } = useCart();
    const { user, isAuthenticated, customerPhone } = useUserAuth();
    const navigate = useNavigate();


    const [formData, setFormData] = useState(() => {
        try {
            const saved = sessionStorage.getItem('sh_checkout_form');
            if (saved) {
                const parsed = JSON.parse(saved);
                return {
                    ...parsed,
                    name: parsed.name || user?.user_metadata?.full_name || '',
                    email: user?.email || parsed.email || '',
                    phone: parsed.phone || customerPhone || '',
                };
            }
        } catch {}
        return {
            name: user?.user_metadata?.full_name || '',
            email: user?.email || '',
            phone: customerPhone || '',
            address: '',
            city: '',
            state: '',
            pincode: '',
            notes: '',
        };
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [checkoutMode, setCheckoutMode] = useState(() => {
        try {
            return sessionStorage.getItem('sh_checkout_mode'); // 'guest' | 'user' | null
        } catch {
            return null;
        }
    });
    const [showChoiceModal, setShowChoiceModal] = useState(() => {
        try {
            return !isAuthenticated && !sessionStorage.getItem('sh_checkout_mode');
        } catch {
            return !isAuthenticated;
        }
    });
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

    // Save form entries to sessionStorage
    useEffect(() => {
        try {
            sessionStorage.setItem('sh_checkout_form', JSON.stringify(formData));
        } catch {}
    }, [formData]);

    const { data: shippingSettings, isLoading: isShippingLoading } = useShippingSettings();
    const shippingCharge = Number(shippingSettings?.shippingCharge) || 0;
    const shippingLabel = shippingSettings?.label || 'Shipping Charge';
    const netTotal = Number(total) + shippingCharge;

    const processOrderSubmission = useCallback(async () => {
        try {
            setIsSubmitting(true);
            const cleanPhone = normalizePhone(formData.phone) || formData.phone.trim();
            const orderPayload = {
                customer_name: formData.name,
                customer_email: formData.email,
                customer_phone: cleanPhone,
                customer_address: formData.address,
                city: formData.city,
                state: formData.state,
                pincode: formData.pincode,
                subtotal: total,
                shipping_charge: shippingCharge,
                discount: 0,
                total: netTotal,
                payment_method: 'PhonePe / UPI Gateway',
                payment_status: 'pending',
                payment_screenshot_url: null,
                order_status: 'pending',
                notes: formData.notes || null,
                items: items.map(item => ({
                    product_id: item.product.id,
                    product_name: item.product.name,
                    product_image: getProductPrimaryImage(item.product) || null,
                    price: item.product.offer_price ?? item.product.price,
                    quantity: item.quantity,
                    total: (item.product.offer_price ?? item.product.price) * item.quantity,
                })),
            };

            // 1. Save order to Supabase Database
            let createdOrder = orderPayload;
            let orderNum = `SH-${Math.floor(100000 + Math.random() * 900000)}`;

            try {
                const res = await ordersApi.create(orderPayload);
                if (res?.data) {
                    createdOrder = { ...res.data, order_items: orderPayload.items };
                    orderNum = createdOrder.order_number || orderNum;
                }
            } catch (createErr) {
                console.warn('Order save note:', createErr);
            }

            // 2. Initiate PhonePe Payment Gateway session
            let phonepeRes = null;
            try {
                phonepeRes = await phonepeApi.initiatePayment({
                    amount: netTotal,
                    orderId: createdOrder.id || `local-${Date.now()}`,
                    orderNumber: orderNum,
                    phone: cleanPhone,
                    redirectUrl: `${window.location.origin}/order-success`,
                });
            } catch (initErr) {
                console.warn('PhonePe initiate note:', initErr);
            }

            const formattedAmount = Number(netTotal || 0).toFixed(2);
            const phonepeUrl = phonepeRes?.paymentUrl || import.meta.env.VITE_PHONEPE_GATEWAY_URL || 
                `upi://pay?pa=${UPI_CONFIG.upiId}&pn=${encodeURIComponent(UPI_CONFIG.payeeName)}&am=${formattedAmount}&cu=INR&mode=02&purpose=00`;

            const targetUrl = phonepeRes?.redirectUrl || phonepeRes?.paymentUrl;

            // 1. Direct PG pay page redirect / SDK invoke if active live merchant gateway returns URL
            if (targetUrl && !phonepeRes?.isFallback && targetUrl.startsWith('http')) {
                toast.success('Redirecting to PhonePe Payment Gateway...');
                clearCart();
                if (window.PhonePeCheckout && typeof window.PhonePeCheckout.transact === 'function') {
                    try {
                        window.PhonePeCheckout.transact({
                            tokenUrl: targetUrl,
                            type: 'REDIRECT',
                            callback: (response) => {
                                if (response === 'CONCLUDED') {
                                    navigate('/order-success', { state: { order: createdOrder } });
                                }
                            },
                        });
                        return;
                    } catch (sdkErr) {
                        console.warn('PhonePe SDK Note:', sdkErr);
                    }
                }
                window.location.href = targetUrl;
                return;
            }


            // 2. Open PhonePe Gateway Page
            navigate('/payment/phonepe', {
                state: {
                    order: createdOrder,
                    txnId: phonepeRes?.txnId || `MT_${orderNum}_${Date.now()}`,
                    paymentUrl: phonepeUrl,
                },
            });
        } catch (err) {
            console.error('Checkout Submission Error:', err);
            const fallbackOrderNum = `SH-${Math.floor(100000 + Math.random() * 900000)}`;
            const formattedAmount = Number(netTotal || 0).toFixed(2);
            const fallbackUrl = `upi://pay?pa=${UPI_CONFIG.upiId}&pn=${encodeURIComponent(UPI_CONFIG.payeeName)}&am=${formattedAmount}&cu=INR&mode=02&purpose=00`;
            const fallbackOrder = {
                order_number: fallbackOrderNum,
                customer_name: formData.name,
                customer_phone: formData.phone,
                total: netTotal,
                payment_method: 'PhonePe Gateway',
            };
            clearCart();
            navigate('/payment/phonepe', { state: { order: fallbackOrder, paymentUrl: fallbackUrl } });
        } finally {
            setIsSubmitting(false);
        }
    }, [clearCart, formData, items, navigate, netTotal, shippingCharge, total]);

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: prev.name || user.user_metadata?.full_name || '',
                email: user.email || prev.email || '',
                phone: prev.phone || customerPhone || '',
            }));
            setCheckoutMode('user');
            setShowChoiceModal(false);
        }

        const isPendingOAuthSubmit = sessionStorage.getItem('sh_pending_auto_submit');
        if (isPendingOAuthSubmit === 'true' && user) {
            sessionStorage.removeItem('sh_pending_auto_submit');
            processOrderSubmission();
        }
    }, [user, customerPhone, processOrderSubmission]);

    if (items.length === 0) {
        return (
            <div style={{ padding: '8rem 2rem', textAlign: 'center', backgroundColor: '#FAF9F7' }}>
                <ShoppingBag size={48} style={{ color: '#E8DCCB', marginBottom: '1rem' }}/>
                <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.5rem', marginBottom: '1rem' }}>Your Cart is Empty</h1>
                <p style={{ fontFamily: 'Poppins, sans-serif', color: '#888888', marginBottom: '25px' }}>
                    Add jewellery items to your cart before proceeding to checkout.
                </p>
                <Link to="/collections" className="btn-gold">Explore Collections</Link>
            </div>
        );
    }

    const handleFormSubmitClick = (e) => {
        e.preventDefault();
        if (!formData.name || !formData.email || !formData.phone || !formData.address || !formData.city || !formData.state || !formData.pincode) {
            toast.error('Please fill in complete delivery address details.');
            return;
        }

        // If user is not logged in and hasn't confirmed Guest checkout, ask confirmation
        if (!isAuthenticated && checkoutMode !== 'guest') {
            sessionStorage.setItem('sh_pending_auto_submit', 'true');
            setShowChoiceModal(true);
            return;
        }

        processOrderSubmission();
    };

    return (
        <>
            <SEOHead title="Secure Checkout – ITHAL" description="Complete your luxury jewellery order securely via PhonePe / UPI Payment Gateway."/>

            <div style={{ backgroundColor: '#FAF9F7', minHeight: '100vh', padding: '3.5rem 0' }}>
                <div className="container-luxury">
                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8 items-start">

                        {/* Left: Input Form Details */}
                        <form onSubmit={handleFormSubmitClick} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            <div className="bg-white p-5 sm:p-10 rounded-2xl border border-[#FAF9F7] shadow-sm">
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E8E4DE', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.75rem', fontWeight: 500, color: 'var(--color-primary)' }}>
                                        Delivery Details
                                    </h2>
                                    {isAuthenticated ? (
                                        <span style={{ fontSize: '0.75rem', fontFamily: 'Poppins, sans-serif', color: '#2E7D32', backgroundColor: '#E8F5E9', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                            <UserCheck size={14} /> Signed in as {user?.email || `+91 ${customerPhone}`}
                                        </span>
                                    ) : (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                            {checkoutMode === 'guest' && (
                                                <span style={{ fontSize: '0.72rem', fontFamily: 'Poppins, sans-serif', color: '#6E5A3A', backgroundColor: '#FAF9F7', border: '1px solid #E8E4DE', padding: '0.22rem 0.65rem', borderRadius: '9999px', fontWeight: 600 }}>
                                                    Guest Checkout
                                                </span>
                                            )}
                                            <button type="button" onClick={() => setIsAuthModalOpen(true)} style={{ background: 'none', border: 'none', color: '#C8A24F', fontSize: '0.75rem', fontFamily: 'Poppins, sans-serif', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                Sign In / Phone Login →
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                    <div>
                                        <label htmlFor="name" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Full Name *</label>
                                        <input type="text" id="name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="input-luxury" placeholder="Receiver name" required/>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="email" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Email Address *</label>
                                            <input type="email" id="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="input-luxury" placeholder="your@email.com" required/>
                                        </div>
                                        <div>
                                            <label htmlFor="phone" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Phone *</label>
                                            <input type="tel" id="phone" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="input-luxury" placeholder="10-digit number" required/>
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="address" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Shipping Address *</label>
                                        <input type="text" id="address" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} className="input-luxury" placeholder="Apartment, suite, street name" required/>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        <div>
                                            <label htmlFor="city" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>City *</label>
                                            <input type="text" id="city" value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} className="input-luxury" placeholder="City" required/>
                                        </div>
                                        <div>
                                            <label htmlFor="state" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>State *</label>
                                            <input type="text" id="state" value={formData.state} onChange={e => setFormData({ ...formData, state: e.target.value })} className="input-luxury" placeholder="State" required/>
                                        </div>
                                        <div>
                                            <label htmlFor="pincode" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Pincode *</label>
                                            <input type="text" id="pincode" value={formData.pincode} onChange={e => setFormData({ ...formData, pincode: e.target.value })} className="input-luxury" placeholder="PIN" required/>
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="notes" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Order Notes (Optional)</label>
                                        <textarea id="notes" rows={3} value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} className="input-luxury" placeholder="Special instructions or gift notes"/>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Section */}
                            <div className="bg-white p-5 sm:p-10 rounded-2xl border border-[#FAF9F7] shadow-sm">
                                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.75rem', fontWeight: 500, color: 'var(--color-primary)', marginBottom: '1.5rem', borderBottom: '1px solid #E8E4DE', paddingBottom: '0.75rem' }}>
                                    Payment Method
                                </h2>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', border: '1.5px solid #5F259F', padding: '1.75rem', borderRadius: '1rem', backgroundColor: '#F9F5FF' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{ backgroundColor: '#5F259F', color: 'white', padding: '0.5rem 0.85rem', borderRadius: '0.5rem', fontWeight: 700, fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                                                <Smartphone size={18}/>
                                                PhonePe / UPI Gateway
                                            </div>
                                            <span style={{ fontSize: '0.75rem', backgroundColor: '#E8D5FF', color: '#5F259F', padding: '0.2rem 0.6rem', borderRadius: '9999px', fontWeight: 600, fontFamily: 'Poppins, sans-serif' }}>Fast & Instant</span>
                                        </div>
                                        <ShieldCheck size={24} style={{ color: '#5F259F' }}/>
                                    </div>

                                    <p style={{ fontSize: '0.85rem', fontFamily: 'Poppins, sans-serif', color: '#444444', lineHeight: 1.5 }}>
                                        When you click <strong>"Pay via PhonePe ({formatPrice(netTotal)})"</strong>, your order details will be saved in Supabase and you will be redirected to complete your payment securely via <strong>PhonePe / GPay / UPI</strong>.
                                    </p>

                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.75rem', fontFamily: 'Poppins, sans-serif', color: '#666666' }}>
                                        <span style={{ background: 'white', padding: '0.25rem 0.625rem', borderRadius: '0.375rem', border: '1px solid #E5D5F5', fontWeight: 500 }}>📱 PhonePe App</span>
                                        <span style={{ background: 'white', padding: '0.25rem 0.625rem', borderRadius: '0.375rem', border: '1px solid #E5D5F5', fontWeight: 500 }}>💳 GPay</span>
                                        <span style={{ background: 'white', padding: '0.25rem 0.625rem', borderRadius: '0.375rem', border: '1px solid #E5D5F5', fontWeight: 500 }}>🔹 Paytm</span>
                                        <span style={{ background: 'white', padding: '0.25rem 0.625rem', borderRadius: '0.375rem', border: '1px solid #E5D5F5', fontWeight: 500 }}>🏦 Cards & Netbanking</span>
                                    </div>

                                    {/* Secondary Submit Button for Mobile & Desktop */}
                                    <button type="submit" disabled={isSubmitting || isShippingLoading} className="btn-primary" style={{ width: '100%', padding: '0.95rem', backgroundColor: '#5F259F', borderColor: '#5F259F', marginTop: '0.5rem', fontSize: '0.95rem' }}>
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 size={16} className="animate-spin"/>
                                                Saving Order & Launching PhonePe...
                                            </>
                                        ) : (
                                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontWeight: 600 }}>
                                                Place Order / Pay ({formatPrice(netTotal)})
                                                <ExternalLink size={16}/>
                                            </span>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </form>

                        {/* Right: Cart Summary Column */}
                        <div>
                            <div className="bg-white p-5 sm:p-10 rounded-2xl border border-[#FAF9F7] shadow-sm">
                                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.75rem', fontWeight: 500, color: 'var(--color-primary)', marginBottom: '1.5rem', borderBottom: '1px solid #E8E4DE', paddingBottom: '0.75rem' }}>
                                    Order Summary
                                </h2>

                                {/* Items List */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem', maxHeight: '300px', overflowY: 'auto' }}>
                                    {items.map(item => {
                                        const price = item.product.offer_price ?? item.product.price;
                                        const itemImg = getProductPrimaryImage(item.product);
                                        return (
                                            <div key={item.product.id} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                                <div style={{ width: '56px', height: '56px', borderRadius: '0.375rem', overflow: 'hidden', backgroundColor: '#F5F3F0', border: '1px solid #E8E4DE', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#C8A24F' }}>
                                                    {itemImg ? (
                                                        <img src={itemImg} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
                                                    ) : (
                                                        <span>✦</span>
                                                    )}
                                                </div>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <h4 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.product.name}</h4>
                                                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', color: '#888888' }}>Qty: {item.quantity}</p>
                                                </div>
                                                <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', fontWeight: 600, color: '#333333' }}>
                                                    {formatPrice(price * item.quantity)}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Pricing Summary */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', borderTop: '1px solid #F0EDE8', paddingTop: '1.25rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', fontFamily: 'Poppins, sans-serif' }}>
                                        <span style={{ color: '#888888' }}>Product Subtotal</span>
                                        <span style={{ color: '#333333', fontWeight: 500 }}>{formatPrice(total)}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', fontFamily: 'Poppins, sans-serif' }}>
                                        <span style={{ color: '#888888' }}>{shippingLabel}</span>
                                        <span style={{ color: !isShippingLoading && shippingCharge === 0 ? '#2E7D32' : '#333333', fontWeight: 600 }}>
                                            {isShippingLoading
                                                ? 'Calculating...'
                                                : shippingCharge === 0
                                                    ? `Free (${formatPrice(0)})`
                                                    : formatPrice(shippingCharge)}
                                        </span>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontFamily: 'Cormorant Garamond, serif', fontWeight: 600, borderTop: '1px solid #E8E4DE', paddingTop: '1rem', marginTop: '0.25rem' }}>
                                        <span>Grand Total</span>
                                        <span style={{ color: '#C8A24F' }}>{formatPrice(netTotal)}</span>
                                    </div>
                                </div>

                                {/* Notice banner */}
                                <div style={{ border: '1px solid #E5D5F5', borderRadius: '0.75rem', padding: '1rem', display: 'flex', gap: '0.75rem', backgroundColor: '#F9F5FF', marginTop: '1.5rem', marginBottom: '1.5rem' }}>
                                    <ShieldCheck size={18} style={{ color: '#5F259F', flexShrink: 0 }}/>
                                    <div>
                                        <h5 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#5F259F' }}>Instant Order Confirmation</h5>
                                        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.7rem', color: '#4A3266', marginTop: '0.125rem', lineHeight: 1.4 }}>
                                            Your order details are automatically logged into Supabase upon payment redirect.
                                        </p>
                                    </div>
                                </div>

                                {/* Main Submit Button */}
                                <button type="button" onClick={handleFormSubmitClick} disabled={isSubmitting || isShippingLoading} className="btn-primary" style={{ width: '100%', padding: '0.9rem', backgroundColor: '#5F259F', borderColor: '#5F259F' }}>
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin"/>
                                            Saving Order & Launching PhonePe...
                                        </>
                                    ) : (
                                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontWeight: 600 }}>
                                            Place Order / Pay ({formatPrice(netTotal)})
                                            <ExternalLink size={16}/>
                                        </span>
                                    )}
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* Guest vs Logged-In User Choice Modal */}
            <AnimatePresence>
                {showChoiceModal && (
                    <div style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 450,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '1rem',
                        backgroundColor: 'rgba(0, 0, 0, 0.65)',
                        backdropFilter: 'blur(6px)',
                    }} onClick={() => {
                        sessionStorage.removeItem('sh_pending_auto_submit');
                        setShowChoiceModal(false);
                    }}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            transition={{ duration: 0.2 }}
                            style={{
                                backgroundColor: 'white',
                                borderRadius: '1.25rem',
                                width: '100%',
                                maxWidth: '450px',
                                padding: '2rem',
                                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                                position: 'relative',
                                border: '1px solid #E8E4DE',
                                textAlign: 'center',
                            }}
                            onClick={e => e.stopPropagation()}
                        >
                            <button
                                onClick={() => {
                                    sessionStorage.removeItem('sh_pending_auto_submit');
                                    setShowChoiceModal(false);
                                }}
                                style={{
                                    position: 'absolute',
                                    top: '1rem',
                                    right: '1rem',
                                    background: 'none',
                                    border: 'none',
                                    color: '#888888',
                                    cursor: 'pointer',
                                }}
                            >
                                <X size={20} />
                            </button>

                            <div style={{
                                width: '56px',
                                height: '56px',
                                borderRadius: '50%',
                                backgroundColor: '#FFFDF9',
                                border: '1.5px solid #C8A24F',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#C8A24F',
                                marginBottom: '1rem',
                            }}>
                                <ShoppingBag size={28} />
                            </div>

                            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.75rem', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
                                How would you like to checkout?
                            </h3>
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', color: '#666666', marginBottom: '1.75rem', lineHeight: 1.5 }}>
                                Sign in as a user (Email, Google, or Phone) to link &amp; track your order history, or continue as a guest and track later using your phone number.
                            </p>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                                {/* Option 1: Sign In / Create Account */}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowChoiceModal(false);
                                        setIsAuthModalOpen(true);
                                    }}
                                    className="btn-primary"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '0.625rem',
                                        padding: '0.85rem',
                                    }}
                                >
                                    <LogIn size={18} />
                                    Login / Sign Up as User
                                </button>

                                {/* Divider */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '0.25rem 0' }}>
                                    <div style={{ flex: 1, height: '1px', backgroundColor: '#E8E4DE' }} />
                                    <span style={{ fontSize: '0.7rem', fontFamily: 'Poppins, sans-serif', color: '#999999', fontWeight: 600 }}>OR</span>
                                    <div style={{ flex: 1, height: '1px', backgroundColor: '#E8E4DE' }} />
                                </div>

                                {/* Option 2: Continue as Guest */}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowChoiceModal(false);
                                        setCheckoutMode('guest');
                                        try { sessionStorage.setItem('sh_checkout_mode', 'guest'); } catch {}
                                        if (sessionStorage.getItem('sh_pending_auto_submit') === 'true') {
                                            sessionStorage.removeItem('sh_pending_auto_submit');
                                            processOrderSubmission();
                                        }
                                    }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '0.625rem',
                                        padding: '0.85rem',
                                        backgroundColor: '#FAF9F7',
                                        border: '1px solid #E8E4DE',
                                        borderRadius: '9999px',
                                        color: '#444444',
                                        fontFamily: 'Poppins, sans-serif',
                                        fontSize: '0.825rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                    }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.backgroundColor = '#F5F3F0';
                                        e.currentTarget.style.borderColor = '#C8A24F';
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.backgroundColor = '#FAF9F7';
                                        e.currentTarget.style.borderColor = '#E8E4DE';
                                    }}
                                >
                                    <UserX size={18} />
                                    Continue as Guest
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Auth Modal */}
            <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
        </>
    );
}


