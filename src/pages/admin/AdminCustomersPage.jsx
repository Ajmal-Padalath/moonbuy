import { useState, useMemo } from 'react';
import {
    Users,
    Search,
    Mail,
    Phone,
    Eye,
    X,
    RefreshCw
} from 'lucide-react';
import { useCustomers } from '@/hooks/useShop';
import { formatPrice } from '@/lib/utils';

export default function AdminCustomersPage() {
    const { data: customers = [], isLoading, refetch } = useCustomers();

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    // Filtered customers
    const filteredCustomers = useMemo(() => {
        if (!searchTerm.trim()) return customers;
        const q = searchTerm.toLowerCase();
        return customers.filter(c =>
            (c.name && c.name.toLowerCase().includes(q)) ||
            (c.email && c.email.toLowerCase().includes(q)) ||
            (c.phone && c.phone.toLowerCase().includes(q))
        );
    }, [customers, searchTerm]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.5rem', fontWeight: 500, color: 'var(--color-primary)' }}>
                        Customer Management
                    </h1>
                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.825rem', color: '#666666' }}>
                        View registered customers synced from Supabase Auth and track order history and total spend.
                    </p>
                </div>

                <button
                    onClick={() => refetch()}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.375rem',
                        padding: '0.65rem 1rem',
                        backgroundColor: 'white',
                        border: '1px solid #E8E4DE',
                        borderRadius: '0.5rem',
                        fontSize: '0.8rem',
                        fontFamily: 'Poppins, sans-serif',
                        cursor: 'pointer',
                        color: '#555555',
                    }}
                >
                    <RefreshCw size={14} /> Refresh
                </button>
            </div>

            {/* Search Bar */}
            <div
                style={{
                    backgroundColor: 'white',
                    borderRadius: '1rem',
                    border: '1px solid #E8E4DE',
                    padding: '1.25rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                }}
            >
                <div style={{ position: 'relative', flex: 1 }}>
                    <Search
                        size={16}
                        style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#888888' }}
                    />
                    <input
                        type="text"
                        placeholder="Search customers by name, email, or phone number..."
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
            </div>

            {/* Customers Table and Detail Split */}
            <div className={selectedCustomer ? "grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-8 items-start" : "grid grid-cols-1 gap-8 items-start"}>
                {/* Customers Table */}
                <div style={{ backgroundColor: 'white', borderRadius: '1rem', border: '1px solid #E8E4DE', overflowX: 'auto' }}>
                    {isLoading ? (
                        <div style={{ padding: '4rem', textAlign: 'center' }}>
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', color: '#888888' }}>
                                Loading customer records from Supabase...
                            </p>
                        </div>
                    ) : filteredCustomers.length === 0 ? (
                        <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                            <Users size={44} style={{ color: '#E8DCCB', margin: '0 auto 1rem' }} />
                            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: 'var(--color-primary)' }}>
                                No Customers Found
                            </h3>
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', color: '#888888', marginTop: '0.5rem' }}>
                                {searchTerm ? 'No customers match your search.' : 'Customer records will populate when users sign up or place orders.'}
                            </p>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid #E8E4DE', backgroundColor: '#FAF9F7' }}>
                                    <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Customer</th>
                                    <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Contact Info</th>
                                    <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Total Orders</th>
                                    <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Total Spent</th>
                                    <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCustomers.map((c) => (
                                    <tr key={c.id} style={{ borderBottom: '1px solid #FAF9F7' }}>
                                        {/* Name & Joined */}
                                        <td style={{ padding: '1.25rem 1.5rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <div
                                                    style={{
                                                        width: '36px',
                                                        height: '36px',
                                                        borderRadius: '50%',
                                                        backgroundColor: '#FAF9F7',
                                                        border: '1px solid #E8E4DE',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontWeight: 600,
                                                        fontSize: '0.85rem',
                                                        color: '#C9A36A',
                                                        fontFamily: 'Cormorant Garamond, serif',
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    {c.name ? c.name.charAt(0).toUpperCase() : 'C'}
                                                </div>
                                                <div>
                                                    <h4 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                                        {c.name || 'Anonymous User'}
                                                    </h4>
                                                    <span style={{ fontSize: '0.7rem', color: '#888888', fontFamily: 'Poppins, sans-serif' }}>
                                                        Joined {c.created_at ? new Date(c.created_at).toLocaleDateString() : 'Recently'}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Contact */}
                                        <td style={{ padding: '1.25rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', color: '#444444' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                                    <Mail size={12} style={{ color: '#888888' }} /> {c.email}
                                                </span>
                                                {c.phone && (
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#888888', fontSize: '0.75rem' }}>
                                                        <Phone size={12} /> {c.phone}
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        {/* Order count */}
                                        <td style={{ padding: '1.25rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                            <span style={{ backgroundColor: '#FAF9F7', padding: '0.25rem 0.6rem', borderRadius: '4px', border: '1px solid #E8E4DE' }}>
                                                {c.orders_count || 0} orders
                                            </span>
                                        </td>

                                        {/* Total Spent */}
                                        <td style={{ padding: '1.25rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', fontWeight: 600, color: '#2E7D32' }}>
                                            {formatPrice(c.total_spent || 0)}
                                        </td>

                                        {/* Action */}
                                        <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                                            <button
                                                onClick={() => setSelectedCustomer(c)}
                                                style={{
                                                    padding: '0.375rem 0.75rem',
                                                    border: '1px solid #E8E4DE',
                                                    borderRadius: '0.5rem',
                                                    fontSize: '0.75rem',
                                                    fontFamily: 'Poppins, sans-serif',
                                                    fontWeight: 550,
                                                    backgroundColor: selectedCustomer?.id === c.id ? '#FAF9F7' : 'white',
                                                    cursor: 'pointer',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '0.375rem',
                                                }}
                                            >
                                                <Eye size={12} style={{ color: '#C8A24F' }} /> History
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Right Column: Customer Order History Sidebar */}
                {selectedCustomer && (
                    <div
                        style={{
                            backgroundColor: 'white',
                            border: '1px solid #E8E4DE',
                            borderRadius: '1rem',
                            padding: '2rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1.5rem',
                            position: 'sticky',
                            top: '100px',
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E8E4DE', paddingBottom: '0.75rem' }}>
                            <div>
                                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.35rem', fontWeight: 650, color: 'var(--color-primary)' }}>
                                    {selectedCustomer.name}
                                </h2>
                                <p style={{ fontSize: '0.75rem', color: '#888888', fontFamily: 'Poppins, sans-serif' }}>
                                    {selectedCustomer.email}
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedCustomer(null)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888888' }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Summary Metrics */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                            <div style={{ padding: '0.85rem', backgroundColor: '#FAF9F7', borderRadius: '0.5rem', border: '1px solid #E8E4DE' }}>
                                <span style={{ fontSize: '0.7rem', color: '#888888', fontFamily: 'Poppins, sans-serif' }}>Total Orders</span>
                                <h4 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-primary)', marginTop: '0.2rem' }}>
                                    {selectedCustomer.orders_count || 0}
                                </h4>
                            </div>
                            <div style={{ padding: '0.85rem', backgroundColor: '#E8F5E9', borderRadius: '0.5rem', border: '1px solid #C8E6C9' }}>
                                <span style={{ fontSize: '0.7rem', color: '#2E7D32', fontFamily: 'Poppins, sans-serif' }}>Total Spent</span>
                                <h4 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#2E7D32', marginTop: '0.2rem' }}>
                                    {formatPrice(selectedCustomer.total_spent || 0)}
                                </h4>
                            </div>
                        </div>

                        {/* Recent Order History */}
                        <div>
                            <h4 style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888', fontFamily: 'Poppins, sans-serif', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                                Customer Order History
                            </h4>

                            {!selectedCustomer.recent_orders || selectedCustomer.recent_orders.length === 0 ? (
                                <p style={{ fontSize: '0.8rem', color: '#888888', fontStyle: 'italic' }}>
                                    No orders placed by this customer yet.
                                </p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    {selectedCustomer.recent_orders.map(ord => (
                                        <div
                                            key={ord.id}
                                            style={{
                                                padding: '0.75rem',
                                                borderRadius: '0.5rem',
                                                border: '1px solid #E8E4DE',
                                                backgroundColor: '#FAF9F7',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                            }}
                                        >
                                            <div>
                                                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                                    #{ord.order_number || ord.id.slice(0, 8)}
                                                </span>
                                                <p style={{ fontSize: '0.675rem', color: '#888888' }}>
                                                    {ord.created_at ? new Date(ord.created_at).toLocaleDateString() : ''}
                                                </p>
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <strong style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>
                                                    {formatPrice(ord.total)}
                                                </strong>
                                                <span style={{
                                                    display: 'block',
                                                    fontSize: '0.65rem',
                                                    fontWeight: 600,
                                                    textTransform: 'uppercase',
                                                    color: ord.order_status === 'confirmed' ? '#2E7D32' : '#C8A24F'
                                                }}>
                                                    {ord.order_status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
