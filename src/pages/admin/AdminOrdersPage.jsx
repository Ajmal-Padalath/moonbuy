import { useState, useMemo } from 'react';
import {
    Eye,
    ClipboardList,
    CheckCircle2,
    X,
    Search,
    MessageCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { useOrders, useUpdateOrderStatus } from '@/hooks/useShop';
import { formatPrice, buildOrderWhatsAppUrl } from '@/lib/utils';
import { phonepeApi } from '@/services/api';
import { supabase } from '@/lib/supabase';

const FULFILLMENT_STATUSES = [
    { id: 'pending', label: 'Pending', color: '#C8A24F', bg: '#FFFDE7' },
    { id: 'confirmed', label: 'Confirmed', color: '#2E7D32', bg: '#E8F5E9' },
    { id: 'packed', label: 'Packed', color: '#0288D1', bg: '#E1F5FE' },
    { id: 'dispatched', label: 'Dispatched', color: '#7B1FA2', bg: '#F3E5F5' },
    { id: 'delivered', label: 'Delivered', color: '#1B5E20', bg: '#C8E6C9' },
    { id: 'cancelled', label: 'Cancelled', color: '#C62828', bg: '#FFEBEE' },
];

const LEGACY_STATUS_MAP = {
    processing: { label: 'Packed', color: '#0288D1', bg: '#E1F5FE' },
    shipped: { label: 'Dispatched', color: '#7B1FA2', bg: '#F3E5F5' },
};

export default function AdminOrdersPage() {
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [paymentFilter, setPaymentFilter] = useState('all');
    const [autoNotifyWhatsApp, setAutoNotifyWhatsApp] = useState(false);

    // React Query endpoint binding (Fetches directly from Supabase DB)
    const { data: dbOrders, isLoading, refetch } = useOrders();
    const statusMutation = useUpdateOrderStatus();

    const orders = dbOrders?.data || [];

    // Filtered orders
    const filteredOrders = useMemo(() => {
        return orders.filter(o => {
            const q = searchTerm.toLowerCase();
            const matchesSearch = !searchTerm ||
                (o.order_number && o.order_number.toLowerCase().includes(q)) ||
                (o.customer_name && o.customer_name.toLowerCase().includes(q)) ||
                (o.customer_phone && o.customer_phone.toLowerCase().includes(q)) ||
                (o.customer_email && o.customer_email.toLowerCase().includes(q));

            const matchesStatus = statusFilter === 'all' || o.order_status === statusFilter;

            let matchesPayment = true;
            if (paymentFilter === 'paid') matchesPayment = o.payment_status === 'completed' || o.payment_status === 'paid';
            else if (paymentFilter === 'pending') matchesPayment = o.payment_status === 'pending';
            else if (paymentFilter === 'failed') matchesPayment = o.payment_status === 'failed';

            return matchesSearch && matchesStatus && matchesPayment;
        });
    }, [orders, searchTerm, statusFilter, paymentFilter]);

    const handleUpdateStatus = async (orderId, status) => {
        try {
            await statusMutation.mutateAsync({ id: orderId, status });
            const targetOrder = selectedOrder?.id === orderId
                ? { ...selectedOrder, order_status: status }
                : orders.find(o => o.id === orderId);

            if (selectedOrder?.id === orderId) {
                setSelectedOrder(prev => prev ? { ...prev, order_status: status } : null);
            }

            const waUrl = targetOrder ? buildOrderWhatsAppUrl(targetOrder, status) : '';
            if (autoNotifyWhatsApp && waUrl) {
                window.open(waUrl, '_blank', 'noopener,noreferrer');
                toast.success(`Order updated to ${status} & WhatsApp opened!`);
            } else if (waUrl) {
                toast.success(`Order status updated to ${status}!`, {
                    action: {
                        label: 'Notify on WhatsApp',
                        onClick: () => window.open(waUrl, '_blank', 'noopener,noreferrer'),
                    },
                });
            } else {
                toast.success(`Order status updated to ${status}!`);
            }
        } catch {
            toast.error(`Failed to update order status.`);
        }
    };

    const handleUpdatePaymentStatus = async (orderId, newPayStatus) => {
        try {
            const { error } = await supabase
                .from('orders')
                .update({ payment_status: newPayStatus, updated_at: new Date().toISOString() })
                .eq('id', orderId);
            if (error) throw error;
            toast.success(`Payment status marked as ${newPayStatus}!`);
            refetch();
            if (selectedOrder?.id === orderId) {
                setSelectedOrder(prev => prev ? { ...prev, payment_status: newPayStatus } : null);
            }
        } catch {
            toast.error('Failed to update payment status');
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Title */}
            <div>
                <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.5rem', fontWeight: 500 }}>Customer Orders</h1>
                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.825rem', color: '#666666' }}>
                    View live customer orders saved in Supabase database, verify payment receipts, and manage fulfillment workflows.
                </p>
            </div>

            {/* Filter and Search Bar */}
            <div
                style={{
                    backgroundColor: 'white',
                    borderRadius: '1rem',
                    border: '1px solid #E8E4DE',
                    padding: '1.25rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}
            >
                {/* Search */}
                <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
                    <Search
                        size={16}
                        style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#888888' }}
                    />
                    <input
                        type="text"
                        placeholder="Search by order #, customer name, phone, or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.65rem 1rem 0.65rem 2.5rem',
                            borderRadius: '0.5rem',
                            border: '1px solid #E8E4DE',
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.825rem',
                            outline: 'none',
                        }}
                    />
                </div>

                {/* Filters */}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {/* Fulfillment Status Filter */}
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={{
                            padding: '0.65rem 1rem',
                            borderRadius: '0.5rem',
                            border: '1px solid #E8E4DE',
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.8rem',
                            backgroundColor: 'white',
                            color: '#333333',
                            outline: 'none',
                            cursor: 'pointer',
                        }}
                    >
                        <option value="all">All Fulfillment Statuses</option>
                        {FULFILLMENT_STATUSES.map(st => (
                            <option key={st.id} value={st.id}>{st.label}</option>
                        ))}
                    </select>

                    {/* Payment Status Filter */}
                    <select
                        value={paymentFilter}
                        onChange={(e) => setPaymentFilter(e.target.value)}
                        style={{
                            padding: '0.65rem 1rem',
                            borderRadius: '0.5rem',
                            border: '1px solid #E8E4DE',
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.8rem',
                            backgroundColor: 'white',
                            color: '#333333',
                            outline: 'none',
                            cursor: 'pointer',
                        }}
                    >
                        <option value="all">All Payment Statuses</option>
                        <option value="paid">Paid / Completed</option>
                        <option value="pending">Payment Pending</option>
                        <option value="failed">Failed / Cancelled</option>
                    </select>
                </div>
            </div>

            {/* Main Grid */}
            <div className={selectedOrder ? "grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-8 items-start" : "grid grid-cols-1 gap-8 items-start"}>

                {/* Left Column: Orders list table */}
                <div style={{ backgroundColor: 'white', borderRadius: '1rem', border: '1px solid #E8E4DE', overflowX: 'auto' }}>
                    {isLoading ? (
                        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', color: '#888888', textAlign: 'center', padding: '3rem' }}>
                            Loading customer orders from Supabase DB...
                        </p>
                    ) : filteredOrders.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                            <ClipboardList size={40} style={{ color: '#E8DCCB', margin: '0 auto 1rem' }} />
                            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: 'var(--color-primary)' }}>
                                {searchTerm || statusFilter !== 'all' ? 'No Matching Orders' : 'No Orders Placed Yet'}
                            </h3>
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', color: '#888888', marginTop: '0.375rem' }}>
                                {searchTerm || statusFilter !== 'all' ? 'Try adjusting your search query or filters.' : 'Customer orders will automatically appear here as soon as they checkout.'}
                            </p>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid #E8E4DE', backgroundColor: '#FAF9F7' }}>
                                    <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Order Detail</th>
                                    <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Customer Name</th>
                                    <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Total Amount</th>
                                    <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Fulfillment</th>
                                    <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Payment</th>
                                    <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.map(o => {
                                    const stInfo = FULFILLMENT_STATUSES.find(s => s.id === o.order_status) || LEGACY_STATUS_MAP[o.order_status] || { label: o.order_status, color: '#666', bg: '#f5f5f5' };
                                    const isPaid = o.payment_status === 'completed' || o.payment_status === 'paid';

                                    return (
                                        <tr key={o.id} style={{ borderBottom: '1px solid #FAF9F7' }}>
                                            <td style={{ padding: '1.25rem 1.5rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                    <ClipboardList size={16} style={{ color: '#C8A24F' }} />
                                                    <div>
                                                        <h4 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', fontWeight: 650, color: 'var(--color-primary)' }}>{o.order_number}</h4>
                                                        <p style={{ fontSize: '0.7rem', color: '#888888', fontFamily: 'Poppins, sans-serif' }}>
                                                            {o.created_at ? new Date(o.created_at).toLocaleDateString() : 'Today'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td style={{ padding: '1.25rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.825rem', color: '#333333' }}>
                                                <div>
                                                    <strong>{o.customer_name}</strong>
                                                    <p style={{ fontSize: '0.7rem', color: '#888888' }}>{o.customer_phone}</p>
                                                </div>
                                            </td>
                                            <td style={{ padding: '1.25rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.825rem', fontWeight: 650, color: 'var(--color-primary)' }}>
                                                {formatPrice(o.total)}
                                            </td>
                                            <td style={{ padding: '1.25rem 1.5rem' }}>
                                                <span style={{
                                                    display: 'inline-block', padding: '0.25rem 0.75rem', borderRadius: '9999px',
                                                    fontSize: '0.675rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif',
                                                    backgroundColor: stInfo.bg,
                                                    color: stInfo.color,
                                                    textTransform: 'uppercase',
                                                }}>
                                                    {stInfo.label}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1.25rem 1.5rem' }}>
                                                <span style={{
                                                    display: 'inline-block', padding: '0.2rem 0.5rem', borderRadius: '4px',
                                                    fontSize: '0.675rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif',
                                                    backgroundColor: isPaid ? '#E8F5E9' : '#FFFDE7',
                                                    color: isPaid ? '#2E7D32' : '#C8A24F',
                                                    textTransform: 'capitalize',
                                                }}>
                                                    {o.payment_status || 'Pending'}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                                                <button onClick={() => setSelectedOrder(o)} style={{
                                                    padding: '0.375rem 0.75rem', border: '1px solid #E8E4DE', borderRadius: '0.5rem',
                                                    fontSize: '0.75rem', fontFamily: 'Poppins, sans-serif', fontWeight: 550,
                                                    backgroundColor: selectedOrder?.id === o.id ? '#FAF9F7' : 'white', cursor: 'pointer',
                                                    display: 'inline-flex', alignItems: 'center', gap: '0.375rem', transition: 'all 0.2s',
                                                }}>
                                                    <Eye size={12} style={{ color: '#C8A24F' }} /> Details
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Right Column: Order detail sidebar */}
                {selectedOrder && (
                    <div style={{ backgroundColor: 'white', border: '1px solid #E8E4DE', borderRadius: '1rem', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'sticky', top: '100px', maxHeight: '85vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E8E4DE', paddingBottom: '0.75rem' }}>
                            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.35rem', fontWeight: 650, color: 'var(--color-primary)' }}>
                                Order #{selectedOrder.order_number}
                            </h2>
                            <button onClick={() => setSelectedOrder(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888888' }}>
                                <X size={20} />
                            </button>
                        </div>

                        {/* Customer Details */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem', fontFamily: 'Poppins, sans-serif', color: '#333333' }}>
                            <p><strong>Customer:</strong> {selectedOrder.customer_name}</p>
                            <p><strong>Email:</strong> {selectedOrder.customer_email}</p>
                            <p><strong>Phone:</strong> {selectedOrder.customer_phone}</p>
                            <p><strong>Shipping Address:</strong> {selectedOrder.customer_address}{selectedOrder.city ? `, ${selectedOrder.city}, ${selectedOrder.state} - ${selectedOrder.pincode}` : ''}</p>
                            <p><strong>Payment Method:</strong> {selectedOrder.payment_method}</p>
                            <p><strong>Current Payment Status:</strong> <span style={{ textTransform: 'capitalize', fontWeight: 600, color: selectedOrder.payment_status === 'completed' || selectedOrder.payment_status === 'paid' ? '#2E7D32' : '#C8A24F' }}>{selectedOrder.payment_status || 'Pending'}</span></p>
                            {selectedOrder.notes && <p><strong>Notes:</strong> {selectedOrder.notes}</p>}
                        </div>

                        {/* Ordered Items list */}
                        {selectedOrder.order_items && selectedOrder.order_items.length > 0 && (
                            <div style={{ borderTop: '1px solid #F0EDE8', paddingTop: '1rem' }}>
                                <p style={{ fontSize: '0.72rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', fontFamily: 'Poppins, sans-serif', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                                    Ordered Items
                                </p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    {selectedOrder.order_items.map((item, idx) => (
                                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontFamily: 'Poppins, sans-serif', padding: '0.375rem 0', borderBottom: '1px dashed #E8E4DE' }}>
                                            <span>{item.product_name} (x{item.quantity})</span>
                                            <span style={{ fontWeight: 600 }}>{formatPrice(item.total || item.price * item.quantity)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Order Amount Breakdown */}
                        {(() => {
                            const shippingAmt = Number(selectedOrder.shipping_charge) || 0;
                            const subtotalAmt = selectedOrder.subtotal != null ? Number(selectedOrder.subtotal) : Math.max(0, (Number(selectedOrder.total) || 0) - shippingAmt);
                            return (
                                <div style={{ borderTop: '1px solid #F0EDE8', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.78rem', fontFamily: 'Poppins, sans-serif' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666666' }}>
                                        <span>Product Subtotal</span>
                                        <span style={{ fontWeight: 500, color: '#2E231C' }}>{formatPrice(subtotalAmt)}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666666' }}>
                                        <span>Shipping Charge</span>
                                        <span style={{ fontWeight: 500, color: shippingAmt === 0 ? '#2E7D32' : '#2E231C' }}>
                                            {shippingAmt === 0 ? `Free (${formatPrice(0)})` : formatPrice(shippingAmt)}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #E8E4DE', paddingTop: '0.4rem', marginTop: '0.15rem', fontWeight: 650, color: '#2E231C' }}>
                                        <span>Grand Total</span>
                                        <span style={{ color: '#C8A24F' }}>{formatPrice(selectedOrder.total)}</span>
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Screenshot upload proof preview */}
                        <div style={{ borderTop: '1px solid #FAF9F7', paddingTop: '1rem' }}>
                            <p style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', fontFamily: 'Poppins, sans-serif', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                                Payment Receipt Proof
                            </p>
                            <div style={{
                                position: 'relative', width: '100%', minHeight: '120px',
                                borderRadius: '0.5rem', backgroundColor: '#FAF9F7', border: '1px solid #E8E4DE',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: '0.5rem'
                            }}>
                                {selectedOrder.payment_screenshot_url ? (
                                    selectedOrder.payment_screenshot_url.startsWith('data:image') || selectedOrder.payment_screenshot_url.startsWith('http') ? (
                                        <img src={selectedOrder.payment_screenshot_url} alt="Payment Receipt" style={{ width: '100%', maxHeight: '180px', objectFit: 'contain' }} />
                                    ) : (
                                        <div style={{ padding: '1rem', textAlign: 'center' }}>
                                            <CheckCircle2 size={24} style={{ color: '#2E7D32', margin: '0 auto 0.5rem' }} />
                                            <span style={{ fontSize: '0.72rem', fontFamily: 'Poppins, sans-serif', color: '#2E7D32', fontWeight: 600 }}>Payment Receipt Attached</span>
                                        </div>
                                    )
                                ) : (<span style={{ fontSize: '0.75rem', color: '#888888' }}>No proof uploaded</span>)}
                            </div>
                        </div>

                        {/* FULFILLMENT STATUS UPDATE SELECTOR */}
                        <div style={{ borderTop: '1px solid #F0EDE8', paddingTop: '1.25rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#333333' }}>
                                    Update Fulfillment Status:
                                </label>
                                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.68rem', fontFamily: 'Poppins, sans-serif', color: '#666666', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={autoNotifyWhatsApp}
                                        onChange={(e) => setAutoNotifyWhatsApp(e.target.checked)}
                                    />
                                    Auto-open WhatsApp
                                </label>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.375rem' }}>
                                {FULFILLMENT_STATUSES.map(st => (
                                    <button
                                        key={st.id}
                                        type="button"
                                        onClick={() => handleUpdateStatus(selectedOrder.id, st.id)}
                                        style={{
                                            padding: '0.45rem',
                                            borderRadius: '0.375rem',
                                            border: `1px solid ${selectedOrder.order_status === st.id ? st.color : '#E8E4DE'}`,
                                            backgroundColor: selectedOrder.order_status === st.id ? st.bg : 'white',
                                            color: selectedOrder.order_status === st.id ? st.color : '#555',
                                            fontSize: '0.7rem',
                                            fontWeight: 600,
                                            fontFamily: 'Poppins, sans-serif',
                                            cursor: 'pointer',
                                            textTransform: 'capitalize',
                                        }}
                                    >
                                        {st.label}
                                    </button>
                                ))}
                            </div>

                            {selectedOrder.customer_phone && (
                                <a
                                    href={buildOrderWhatsAppUrl(selectedOrder)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        marginTop: '0.75rem',
                                        width: '100%',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '0.45rem',
                                        padding: '0.65rem 1rem',
                                        borderRadius: '0.5rem',
                                        backgroundColor: '#25D366',
                                        color: 'white',
                                        fontFamily: 'Poppins, sans-serif',
                                        fontSize: '0.76rem',
                                        fontWeight: 600,
                                        textDecoration: 'none',
                                    }}
                                >
                                    <MessageCircle size={15} fill="white" />
                                    Send WhatsApp Update to Customer
                                </a>
                            )}
                        </div>

                        {/* SEPARATE PAYMENT STATUS CONTROLS */}
                        <div style={{ borderTop: '1px solid #F0EDE8', paddingTop: '1rem' }}>
                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#333333', marginBottom: '0.5rem' }}>
                                Payment Status Control (Separate from Fulfillment):
                            </label>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                    onClick={() => handleUpdatePaymentStatus(selectedOrder.id, 'paid')}
                                    disabled={selectedOrder.payment_status === 'paid' || selectedOrder.payment_status === 'completed'}
                                    style={{
                                        flex: 1, padding: '0.5rem', borderRadius: '0.375rem',
                                        backgroundColor: '#E8F5E9', border: '1px solid #C8E6C9', color: '#2E7D32',
                                        fontSize: '0.72rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', cursor: 'pointer'
                                    }}
                                >
                                    Mark as Paid
                                </button>
                                <button
                                    onClick={() => handleUpdatePaymentStatus(selectedOrder.id, 'pending')}
                                    disabled={selectedOrder.payment_status === 'pending'}
                                    style={{
                                        flex: 1, padding: '0.5rem', borderRadius: '0.375rem',
                                        backgroundColor: '#FFFDE7', border: '1px solid #FFF59D', color: '#C8A24F',
                                        fontSize: '0.72rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', cursor: 'pointer'
                                    }}
                                >
                                    Mark as Pending
                                </button>
                            </div>
                        </div>

                        {/* PhonePe Gateway Actions */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid #FAF9F7', paddingTop: '1rem' }}>
                            <button
                                onClick={async () => {
                                    toast.info('Checking PhonePe Payment Status...');
                                    const txnRef = selectedOrder.order_number ? `TX_${selectedOrder.order_number.replace(/[^a-zA-Z0-9]/g, '')}` : selectedOrder.id;
                                    const res = await phonepeApi.checkStatus(txnRef);
                                    if (res?.state === 'COMPLETED' || res?.success) {
                                        toast.success('PhonePe Payment Status: COMPLETED');
                                        handleUpdateStatus(selectedOrder.id, 'confirmed');
                                        handleUpdatePaymentStatus(selectedOrder.id, 'paid');
                                    } else {
                                        toast.error(`PhonePe Status: ${res?.state || res?.error || 'PENDING / UNPAID'}`);
                                    }
                                }}
                                style={{
                                    padding: '0.65rem', borderRadius: '0.5rem',
                                    border: '1px solid #5F259F', backgroundColor: '#F9F5FF',
                                    color: '#5F259F', fontWeight: 600, fontSize: '0.75rem',
                                    cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                                }}
                            >
                                🔍 Verify PhonePe Payment
                            </button>
                        </div>

                    </div>
                )}

            </div>
        </div>
    );
}
