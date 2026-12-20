import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    ClipboardList,
    CircleDollarSign,
    AlertCircle,
    CheckCircle2,
    ArrowRight,
    Package,
    Users,
    Plus,
    AlertTriangle
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { useOrders, useDashboardStats, useProducts } from '@/hooks/useShop';

export default function AdminDashboardPage() {
    const { data: statsRes } = useDashboardStats();
    const { data: ordersRes } = useOrders();
    const { data: products = [] } = useProducts();

    const dbStats = statsRes?.data;
    const ordersList = ordersRes?.data || [];

    const totalOrdersCount = dbStats?.totalOrders ?? ordersList.length;
    const totalRevenueSum = dbStats?.totalRevenue ?? ordersList.reduce((acc, o) => acc + (Number(o.total) || 0), 0);
    const pendingCount = dbStats?.pendingOrders ?? ordersList.filter(o => o.order_status === 'pending').length;
    const activeProductsCount = dbStats?.activeProducts ?? products.filter(p => p.is_active !== false).length;
    const lowStockCount = dbStats?.lowStockProducts ?? products.filter(p => Number(p.stock_quantity) <= 5 && Number(p.stock_quantity) > 0).length;
    const totalCustomersCount = dbStats?.totalCustomers ?? 0;

    const stats = [
        { label: 'Total Revenue', value: formatPrice(totalRevenueSum), icon: CircleDollarSign, color: '#2E7D32', bg: '#E8F5E9' },
        { label: 'Total Orders', value: String(totalOrdersCount), icon: ClipboardList, color: '#C8A24F', bg: '#FFFDE9' },
        { label: 'Active Products', value: String(activeProductsCount), icon: Package, color: '#0288D1', bg: '#E1F5FE' },
        { label: 'Pending Verification', value: String(pendingCount), icon: AlertCircle, color: '#E64A19', bg: '#FBE9E7' },
    ];

    const recentOrders = ordersList.slice(0, 5);
    const lowStockItems = products.filter(p => Number(p.stock_quantity) <= 5);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Page Title */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.5rem', fontWeight: 500, color: 'var(--color-primary)' }}>
                        Store Dashboard
                    </h1>
                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.825rem', color: '#666666' }}>
                        Live overview of store revenue, product inventory in Supabase, and customer order processing status.
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <Link
                        to="/admin/products"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.65rem 1.25rem',
                            backgroundColor: '#C9A36A',
                            border: 'none',
                            borderRadius: '0.5rem',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            fontFamily: 'Poppins, sans-serif',
                            color: 'var(--color-primary)',
                            textDecoration: 'none',
                            boxShadow: '0 4px 12px rgba(201, 163, 106, 0.25)',
                        }}
                    >
                        <Plus size={16} /> Manage Products
                    </Link>
                </div>
            </div>

            {/* Grid Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((st, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        style={{
                            backgroundColor: 'white',
                            padding: '1.75rem',
                            borderRadius: '1rem',
                            border: '1px solid #E8E4DE',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1.25rem',
                        }}
                    >
                        <div
                            style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '50%',
                                backgroundColor: st.bg,
                                color: st.color,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                            }}
                        >
                            <st.icon size={22} />
                        </div>

                        <div>
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', color: '#888888', fontWeight: 500 }}>{st.label}</p>
                            <h3 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.5rem', fontWeight: 650, color: 'var(--color-primary)', marginTop: '0.25rem' }}>
                                {st.value}
                            </h3>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Layout Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Orders Card */}
                <div style={{ backgroundColor: 'white', border: '1px solid #E8E4DE', borderRadius: '1rem', padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.35rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                            Recent Orders
                        </h2>
                        <Link to="/admin/orders" style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', color: '#C8A24F', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            View All <ArrowRight size={14} />
                        </Link>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {recentOrders.length === 0 ? (
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', color: '#888888', textAlign: 'center', padding: '2rem 0' }}>
                                No customer orders recorded yet.
                            </p>
                        ) : (
                            recentOrders.map((ord) => (
                                <div
                                    key={ord.id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '0.875rem',
                                        border: '1px solid #FAF9F7',
                                        borderRadius: '0.5rem',
                                        backgroundColor: '#FAF9F7',
                                    }}
                                >
                                    <div>
                                        <h4 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                            {ord.customer_name}
                                        </h4>
                                        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.7rem', color: '#888888', marginTop: '0.125rem' }}>
                                            {ord.order_number} · {ord.created_at ? new Date(ord.created_at).toLocaleDateString() : 'Today'}
                                        </p>
                                    </div>

                                    <div style={{ textAlign: 'right' }}>
                                        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                            {formatPrice(ord.total)}
                                        </p>
                                        <span
                                            style={{
                                                display: 'inline-block',
                                                fontSize: '0.625rem',
                                                fontWeight: 600,
                                                textTransform: 'uppercase',
                                                color: ord.order_status === 'confirmed' ? '#2E7D32' : ord.order_status === 'pending' ? '#C8A24F' : '#C62828',
                                                marginTop: '0.125rem',
                                                fontFamily: 'Poppins, sans-serif',
                                            }}
                                        >
                                            {ord.order_status}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Inventory Health & Low Stock Alerts */}
                <div style={{ backgroundColor: 'white', border: '1px solid #E8E4DE', borderRadius: '1rem', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ padding: '0.5rem', backgroundColor: '#FFFDE9', borderRadius: '0.5rem', color: '#C8A24F' }}>
                                <Package size={20} />
                            </div>
                            <div>
                                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.35rem', fontWeight: 650, color: 'var(--color-primary)' }}>
                                    Inventory & Stock Alerts
                                </h2>
                                <p style={{ fontSize: '0.75rem', color: '#888888', fontFamily: 'Poppins, sans-serif' }}>
                                    Live stock tracking synced with Supabase.
                                </p>
                            </div>
                        </div>

                        <Link to="/admin/products" style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', color: '#C8A24F', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            Products <ArrowRight size={14} />
                        </Link>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.8rem', fontFamily: 'Poppins, sans-serif', color: '#444444' }}>
                        {/* Summary Badges */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                            <div style={{ padding: '0.75rem', backgroundColor: '#FAF9F7', borderRadius: '0.5rem', border: '1px solid #E8E4DE', textAlign: 'center' }}>
                                <span style={{ fontSize: '0.7rem', color: '#888888' }}>Total Items</span>
                                <h4 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-primary)', marginTop: '0.2rem' }}>
                                    {products.length}
                                </h4>
                            </div>
                            <div style={{ padding: '0.75rem', backgroundColor: '#E8F5E9', borderRadius: '0.5rem', border: '1px solid #C8E6C9', textAlign: 'center' }}>
                                <span style={{ fontSize: '0.7rem', color: '#2E7D32' }}>Published</span>
                                <h4 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#2E7D32', marginTop: '0.2rem' }}>
                                    {activeProductsCount}
                                </h4>
                            </div>
                            <div style={{ padding: '0.75rem', backgroundColor: lowStockCount > 0 ? '#FFF3E0' : '#FAF9F7', borderRadius: '0.5rem', border: '1px solid #FFE0B2', textAlign: 'center' }}>
                                <span style={{ fontSize: '0.7rem', color: lowStockCount > 0 ? '#E65100' : '#888888' }}>Low Stock</span>
                                <h4 style={{ fontSize: '1.1rem', fontWeight: 600, color: lowStockCount > 0 ? '#E65100' : 'var(--color-primary)', marginTop: '0.2rem' }}>
                                    {lowStockCount}
                                </h4>
                            </div>
                        </div>

                        {/* Low stock list */}
                        <div style={{ marginTop: '0.5rem' }}>
                            <span style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888', letterSpacing: '0.05em' }}>
                                Low Stock Watchlist (≤ 5 Units)
                            </span>
                            {lowStockItems.length === 0 ? (
                                <p style={{ fontSize: '0.75rem', color: '#2E7D32', padding: '0.75rem 0', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                    <CheckCircle2 size={14} /> All products have healthy inventory levels!
                                </p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                                    {lowStockItems.slice(0, 3).map(p => (
                                        <div
                                            key={p.id}
                                            style={{
                                                padding: '0.65rem 0.85rem',
                                                borderRadius: '0.5rem',
                                                backgroundColor: '#FFF8E1',
                                                border: '1px solid #FFE082',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                            }}
                                        >
                                            <span style={{ fontWeight: 600, fontSize: '0.78rem', color: '#5D4037' }}>
                                                {p.name}
                                            </span>
                                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#E65100' }}>
                                                {p.stock_quantity ?? 0} left
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

