import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Package,
    Phone,
    Mail,
    CheckCircle2,
    Clock,
    Truck,
    PackageCheck,
    XCircle,
    MessageCircle,
    ShoppingBag,
    RefreshCw,
    LogIn,
    MapPin,
} from 'lucide-react';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { useCustomerOrders } from '@/hooks/useShop';
import { formatPrice, formatDate, getImageUrl } from '@/lib/utils';
import { BRAND } from '@/constants';
import SEOHead from '@/components/common/SEOHead';
import AuthModal from '@/components/auth/AuthModal';

const PROGRESS_STEPS = [
    { key: 'pending', label: 'Order Placed', icon: Clock },
    { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
    { key: 'packed', label: 'Packed', icon: Package },
    { key: 'dispatched', label: 'Dispatched', icon: Truck },
    { key: 'delivered', label: 'Delivered', icon: PackageCheck },
];

const STATUS_BADGE_MAP = {
    pending: { label: 'Pending', color: '#C8A24F', bg: '#FFFDE7' },
    confirmed: { label: 'Confirmed', color: '#2E7D32', bg: '#E8F5E9' },
    packed: { label: 'Packed', color: '#0288D1', bg: '#E1F5FE' },
    processing: { label: 'Packed', color: '#0288D1', bg: '#E1F5FE' },
    dispatched: { label: 'Dispatched', color: '#7B1FA2', bg: '#F3E5F5' },
    shipped: { label: 'Dispatched', color: '#7B1FA2', bg: '#F3E5F5' },
    delivered: { label: 'Delivered', color: '#1B5E20', bg: '#C8E6C9' },
    cancelled: { label: 'Cancelled', color: '#C62828', bg: '#FFEBEE' },
};

function getStepIndex(status) {
    const s = (status || 'pending').toLowerCase();
    if (s === 'cancelled') return -1;
    if (s === 'delivered') return 4;
    if (s === 'dispatched' || s === 'shipped') return 3;
    if (s === 'packed' || s === 'processing') return 2;
    if (s === 'confirmed') return 1;
    return 0;
}

export default function MyOrdersPage() {
    const {
        user,
        isAuthenticated,
        authType,
        customerEmail,
        customerPhone,
        signInWithPhone,
    } = useUserAuth();

    const { data: ordersRes, isLoading, refetch, isFetching } = useCustomerOrders({
        email: customerEmail,
        phone: customerPhone,
    });
    const orders = ordersRes?.data || [];

    const [phoneInput, setPhoneInput] = useState('');
    const [isPhoneSubmitting, setIsPhoneSubmitting] = useState(false);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

    const handlePhoneLogin = async (e) => {
        e.preventDefault();
        setIsPhoneSubmitting(true);
        try {
            await signInWithPhone(phoneInput);
            setPhoneInput('');
        } catch {
            // error toast shown in context
        } finally {
            setIsPhoneSubmitting(false);
        }
    };

    return (
        <>
            <SEOHead
                title="My Orders – Moonbuy"
                description="Track your Moonbuy jewellery orders, packing, dispatch status, and order details."
            />

            <div style={{ backgroundColor: '#FAF9F7', minHeight: '80vh', padding: '3.5rem 0' }}>
                <div className="container-luxury" style={{ maxWidth: '960px' }}>
                    {/* Page Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
                        <div>
                            <p className="text-label" style={{ marginBottom: '0.5rem' }}>✦ Order Tracking & History ✦</p>
                            <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 400, color: 'var(--color-primary)', lineHeight: 1.1 }}>
                                My Orders
                            </h1>
                            <div className="gold-line-left" style={{ marginTop: '0.75rem' }} />
                        </div>

                        {isAuthenticated && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', color: '#666666', backgroundColor: 'white', border: '1px solid #E8E4DE', padding: '0.45rem 0.85rem', borderRadius: '9999px' }}>
                                    {authType === 'phone'
                                        ? `Phone: +91 ${customerPhone}`
                                        : `${user?.email}${customerPhone ? ` · +91 ${customerPhone}` : ''}`}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => refetch()}
                                    disabled={isFetching}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '0.375rem',
                                        padding: '0.5rem 0.9rem',
                                        borderRadius: '9999px',
                                        border: '1px solid #E8E4DE',
                                        backgroundColor: 'white',
                                        color: '#4A3828',
                                        fontFamily: 'Poppins, sans-serif',
                                        fontSize: '0.75rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                    }}
                                >
                                    <RefreshCw size={13} className={isFetching ? 'animate-spin' : ''} />
                                    Refresh
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Unauthenticated View: Guest Phone Login + Email/Google Sign In */}
                    {!isAuthenticated ? (
                        <div style={{
                            backgroundColor: 'white',
                            borderRadius: '1.25rem',
                            border: '1px solid #E8E4DE',
                            padding: '2.5rem',
                            maxWidth: '540px',
                            margin: '0 auto',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.04)',
                        }}>
                            <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    borderRadius: '50%',
                                    backgroundColor: '#FAF9F7',
                                    border: '1px solid #C8A24F',
                                    color: '#C8A24F',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '1rem',
                                }}>
                                    <Package size={24} />
                                </div>
                                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.85rem', fontWeight: 500, color: 'var(--color-primary)' }}>
                                    View Your Orders
                                </h2>
                                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.82rem', color: '#666666', marginTop: '0.375rem', lineHeight: 1.6 }}>
                                    Checked out as a guest? Enter the <strong>phone number</strong> you used at checkout, or sign in with your Email / Google account.
                                </p>
                            </div>

                            <form onSubmit={handlePhoneLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.72rem', fontWeight: 600, color: '#444444', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem' }}>
                                        Checkout Phone Number
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <Phone size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: '#C8A24F' }} />
                                        <input
                                            type="tel"
                                            required
                                            value={phoneInput}
                                            onChange={(e) => setPhoneInput(e.target.value)}
                                            placeholder="Enter 10-digit mobile number"
                                            className="input-luxury"
                                            style={{ paddingLeft: '2.5rem' }}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isPhoneSubmitting}
                                    className="btn-gold"
                                    style={{ width: '100%', padding: '0.85rem' }}
                                >
                                    {isPhoneSubmitting ? 'Finding Your Orders...' : 'Sign In with Phone Number'}
                                </button>
                            </form>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '1.5rem 0' }}>
                                <div style={{ flex: 1, height: '1px', backgroundColor: '#E8E4DE' }} />
                                <span style={{ fontSize: '0.7rem', fontFamily: 'Poppins, sans-serif', color: '#999999' }}>OR</span>
                                <div style={{ flex: 1, height: '1px', backgroundColor: '#E8E4DE' }} />
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsAuthModalOpen(true)}
                                className="btn-outline"
                                style={{ width: '100%', padding: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                            >
                                <LogIn size={16} />
                                Sign In with Email / Google
                            </button>
                        </div>
                    ) : isLoading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            {[1, 2].map((n) => (
                                <div key={n} style={{ height: '200px', borderRadius: '1rem' }} className="skeleton" />
                            ))}
                        </div>
                    ) : orders.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '5rem 2rem', backgroundColor: 'white', borderRadius: '1.25rem', border: '1px solid #E8E4DE' }}>
                            <ShoppingBag size={48} style={{ color: '#E8DCCB', margin: '0 auto 1.25rem' }} />
                            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.85rem', color: 'var(--color-primary)', marginBottom: '0.5rem' }}>
                                No Orders Found Yet
                            </h2>
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', color: '#888888', maxWidth: '420px', margin: '0 auto 1.75rem' }}>
                                Any orders placed with your email or phone number will appear here automatically.
                            </p>
                            <Link to="/collections" className="btn-gold">
                                Explore Collections
                            </Link>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {authType === 'phone' && (
                                <div style={{
                                    backgroundColor: '#FFFDF8',
                                    border: '1px solid #E8DCCB',
                                    borderRadius: '0.875rem',
                                    padding: '0.875rem 1.25rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '1rem',
                                    flexWrap: 'wrap',
                                }}>
                                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.78rem', color: '#5D4037' }}>
                                        Signed in using phone <strong>+91 {customerPhone}</strong>. Want to save your wishlist too?
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setIsAuthModalOpen(true)}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: '#A7804B',
                                            fontFamily: 'Poppins, sans-serif',
                                            fontSize: '0.76rem',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            textDecoration: 'underline',
                                        }}
                                    >
                                        Create Email / Google Account →
                                    </button>
                                </div>
                            )}

                            {orders.map((order) => {
                                const statusKey = (order.order_status || 'pending').toLowerCase();
                                const badge = STATUS_BADGE_MAP[statusKey] || { label: order.order_status || 'Pending', color: '#666', bg: '#f5f5f5' };
                                const currentStep = getStepIndex(statusKey);
                                const isPaid = order.payment_status === 'paid' || order.payment_status === 'completed';
                                const orderItems = Array.isArray(order.order_items) ? order.order_items : [];
                                const supportMsg = encodeURIComponent(
                                    `Hi Moonbuy, I would like an update on my order #${order.order_number} (Phone: ${order.customer_phone || customerPhone}).`
                                );

                                return (
                                    <motion.div
                                        key={order.id}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        style={{
                                            backgroundColor: 'white',
                                            borderRadius: '1.25rem',
                                            border: '1px solid #E8E4DE',
                                            padding: '1.75rem',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '1.25rem',
                                        }}
                                    >
                                        {/* Top Summary Row */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid #F0EDE8', paddingBottom: '1rem' }}>
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.45rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                                        Order #{order.order_number}
                                                    </h2>
                                                    <span style={{
                                                        fontFamily: 'Poppins, sans-serif',
                                                        fontSize: '0.68rem',
                                                        fontWeight: 600,
                                                        textTransform: 'uppercase',
                                                        padding: '0.2rem 0.65rem',
                                                        borderRadius: '9999px',
                                                        backgroundColor: badge.bg,
                                                        color: badge.color,
                                                    }}>
                                                        {badge.label}
                                                    </span>
                                                    <span style={{
                                                        fontFamily: 'Poppins, sans-serif',
                                                        fontSize: '0.68rem',
                                                        fontWeight: 600,
                                                        padding: '0.2rem 0.65rem',
                                                        borderRadius: '9999px',
                                                        backgroundColor: isPaid ? '#E8F5E9' : '#FFF8E1',
                                                        color: isPaid ? '#2E7D32' : '#B8893E',
                                                    }}>
                                                        {isPaid ? 'Paid' : 'Payment Pending'}
                                                    </span>
                                                </div>
                                                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', color: '#888888', marginTop: '0.25rem' }}>
                                                    Placed on {order.created_at ? formatDate(order.created_at) : 'Recently'} · {order.payment_method}
                                                </p>
                                            </div>

                                            <div style={{ textAlign: 'right' }}>
                                                <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.7rem', color: '#888888', display: 'block' }}>
                                                    Order Total
                                                </span>
                                                <strong style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.15rem', fontWeight: 650, color: 'var(--color-primary)' }}>
                                                    {formatPrice(order.total)}
                                                </strong>
                                            </div>
                                        </div>

                                        {/* Fulfillment Stepper */}
                                        {currentStep >= 0 ? (
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.5rem', padding: '0.5rem 0' }}>
                                                {PROGRESS_STEPS.map((st, idx) => {
                                                    const done = idx <= currentStep;
                                                    const Icon = st.icon;
                                                    return (
                                                        <div key={st.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.35rem' }}>
                                                            <div style={{
                                                                width: '32px',
                                                                height: '32px',
                                                                borderRadius: '50%',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                backgroundColor: done ? '#C8A24F' : '#F5F3F0',
                                                                color: done ? 'white' : '#AAAAAA',
                                                                border: done ? 'none' : '1px solid #E8E4DE',
                                                            }}>
                                                                <Icon size={15} />
                                                            </div>
                                                            <span style={{
                                                                fontFamily: 'Poppins, sans-serif',
                                                                fontSize: '0.68rem',
                                                                fontWeight: done ? 600 : 400,
                                                                color: done ? 'var(--color-primary)' : '#999999',
                                                            }}>
                                                                {st.label}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#FFEBEE', color: '#C62828', padding: '0.75rem 1rem', borderRadius: '0.625rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', fontWeight: 600 }}>
                                                <XCircle size={16} /> This order has been cancelled.
                                            </div>
                                        )}

                                        {/* Ordered Items */}
                                        {orderItems.length > 0 && (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: '#FAF9F7', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #F0EDE8' }}>
                                                {orderItems.map((item, idx) => {
                                                    const itemImg = item.product_image ? getImageUrl(item.product_image, 'products') : '';
                                                    return (
                                                        <div key={item.id || idx} style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                                                            <div style={{
                                                                width: '50px',
                                                                height: '50px',
                                                                borderRadius: '0.5rem',
                                                                overflow: 'hidden',
                                                                backgroundColor: 'white',
                                                                border: '1px solid #E8E4DE',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                color: '#C8A24F',
                                                                flexShrink: 0,
                                                            }}>
                                                                {itemImg ? (
                                                                    <img src={itemImg} alt={item.product_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                                ) : (
                                                                    <span>✦</span>
                                                                )}
                                                            </div>
                                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.825rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                                                    {item.product_name}
                                                                </p>
                                                                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.72rem', color: '#888888' }}>
                                                                    Qty: {item.quantity} × {formatPrice(item.price)}
                                                                </p>
                                                            </div>
                                                            <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                                                {formatPrice(item.total || item.price * item.quantity)}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* Order Amount Breakdown */}
                                        {(() => {
                                            const shippingAmt = Number(order.shipping_charge) || 0;
                                            const subtotalAmt = order.subtotal != null ? Number(order.subtotal) : Math.max(0, (Number(order.total) || 0) - shippingAmt);
                                            return (
                                                <div style={{
                                                    display: 'flex',
                                                    flexWrap: 'wrap',
                                                    justifyContent: 'space-between',
                                                    gap: '0.75rem',
                                                    padding: '0.65rem 0.9rem',
                                                    borderRadius: '0.6rem',
                                                    backgroundColor: '#FAF9F7',
                                                    border: '1px solid #F0EDE8',
                                                    fontFamily: 'Poppins, sans-serif',
                                                    fontSize: '0.76rem',
                                                    color: '#666666',
                                                }}>
                                                    <span>Subtotal: <strong style={{ color: 'var(--color-primary)' }}>{formatPrice(subtotalAmt)}</strong></span>
                                                    <span>Shipping Charge: <strong style={{ color: shippingAmt === 0 ? '#2E7D32' : 'var(--color-primary)' }}>{shippingAmt === 0 ? `Free (${formatPrice(0)})` : formatPrice(shippingAmt)}</strong></span>
                                                    <span>Grand Total: <strong style={{ color: '#C8A24F' }}>{formatPrice(order.total)}</strong></span>
                                                </div>
                                            );
                                        })()}

                                        {/* Footer Info & WhatsApp Support */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', paddingTop: '0.25rem' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', color: '#666666' }}>
                                                {order.customer_address && (
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                                        <MapPin size={13} style={{ color: '#C8A24F', flexShrink: 0 }} />
                                                        {order.customer_address}{order.city ? `, ${order.city}, ${order.state} - ${order.pincode}` : ''}
                                                    </span>
                                                )}
                                                {order.customer_email && (
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                                        <Mail size={13} style={{ color: '#C8A24F', flexShrink: 0 }} />
                                                        {order.customer_email} · {order.customer_phone}
                                                    </span>
                                                )}
                                            </div>

                                            <a
                                                href={`https://wa.me/${BRAND.whatsapp}?text=${supportMsg}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '0.4rem',
                                                    padding: '0.55rem 1.1rem',
                                                    borderRadius: '9999px',
                                                    backgroundColor: '#25D366',
                                                    color: 'white',
                                                    fontFamily: 'Poppins, sans-serif',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 600,
                                                    textDecoration: 'none',
                                                }}
                                            >
                                                <MessageCircle size={14} fill="white" />
                                                Track on WhatsApp
                                            </a>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            <AuthModal
                isOpen={isAuthModalOpen}
                onClose={() => setIsAuthModalOpen(false)}
                initialMode={authType === 'phone' ? 'register' : 'login'}
            />
        </>
    );
}
