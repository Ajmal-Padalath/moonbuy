import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, Package, Tags, Truck, Users, LogOut, Menu, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

export default function AdminLayout() {
    const { admin, logout } = useAdminAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    const menuItems = [
        { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { label: 'Products', path: '/admin/products', icon: Package },
        { label: 'Categories', path: '/admin/categories', icon: Tags },
        { label: 'Shipping', path: '/admin/shipping', icon: Truck },
        { label: 'Orders', path: '/admin/orders', icon: ClipboardList },
        { label: 'Customers', path: '/admin/customers', icon: Users },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#FAF9F7' }}>
            {/* Sidebar Desktop */}
            <aside
                style={{
                    width: '260px',
                    backgroundColor: 'var(--color-primary)',
                    color: 'white',
                    display: 'flex',
                    flexDirection: 'column',
                    flexShrink: 0,
                    position: 'sticky',
                    top: 0,
                    height: '100vh',
                }}
                className="hidden md:flex"
            >
                {/* Sidebar Header */}
                <div
                    style={{
                        padding: '2rem 1.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        borderBottom: '1px solid rgba(255,255,255,0.08)',
                    }}
                >
                    <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        style={{ color: '#C9A36A', flexShrink: 0 }}
                    >
                        <path d="M12 2L14.7 9.3L22 12L14.7 14.7L12 22L9.3 14.7L2 12L9.3 9.3L12 2Z" fill="currentColor" />
                        <path d="M12 7.5L13 11L16.5 12L13 13L12 16.5L11 13L7.5 12L11 11L12 7.5Z" fill="var(--color-primary)" />
                    </svg>
                    <div>
                        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.25rem', fontWeight: 600, letterSpacing: '0.05em',color: '#C9A36A' }}>
                            Moonbuy.in
                        </h1>
                        <p style={{ fontSize: '0.65rem', fontFamily: 'Poppins, sans-serif', color: '#C9A36A', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                            Orders Admin Console
                        </p>
                    </div>
                </div>

                {/* Sidebar Links */}
                <nav style={{ flex: 1, padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {menuItems.map((item) => {
                        const Active = isActive(item.path);
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.75rem',
                                    padding: '0.75rem 1rem',
                                    borderRadius: '0.5rem',
                                    color: Active ? 'var(--color-primary)' : '#BBBBBB',
                                    textDecoration: 'none',
                                    fontFamily: 'Poppins, sans-serif',
                                    fontSize: '0.85rem',
                                    fontWeight: 550,
                                    backgroundColor: Active ? '#C9A36A' : 'transparent',
                                    transition: 'all 0.25s',
                                }}
                            >
                                <item.icon size={16} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Sidebar Footer */}
                <div style={{ padding: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <button
                        onClick={handleLogout}
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            padding: '0.75rem',
                            borderRadius: '0.5rem',
                            border: '1px solid rgba(255,255,255,0.15)',
                            backgroundColor: 'transparent',
                            color: '#FF7043',
                            cursor: 'pointer',
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            transition: 'all 0.25s',
                        }}
                    >
                        <LogOut size={14} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Workspace Frame */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                {/* Dynamic Header */}
                <header
                    style={{
                        height: '70px',
                        backgroundColor: 'white',
                        borderBottom: '1px solid #E8E4DE',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0 2rem',
                        position: 'sticky',
                        top: 0,
                        zIndex: 100,
                    }}
                >
                    {/* Mobile menu trigger */}
                    <button
                        onClick={() => setIsMobileOpen(true)}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--color-primary)',
                            padding: '0.5rem',
                            display: 'flex',
                        }}
                        className="md:hidden"
                    >
                        <Menu size={22} />
                    </button>

                    <span style={{ fontSize: '0.85rem', fontFamily: 'Poppins, sans-serif', color: '#666666', fontWeight: 500 }} className="hidden md:inline">
                        Order Management Console
                    </span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                {admin?.name || 'Administrator'}
                            </p>
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.65rem', color: '#C9A36A', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {admin?.role || 'Admin'}
                            </p>
                        </div>
                        <div
                            style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                backgroundColor: '#FAF9F7',
                                border: '1px solid #C9A36A',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 600,
                                color: '#C9A36A',
                                fontSize: '0.9rem',
                                fontFamily: 'Cormorant Garamond, serif',
                            }}
                        >
                            {admin?.name ? admin.name.charAt(0).toUpperCase() : 'A'}
                        </div>
                    </div>
                </header>

                {/* Content Outlet */}
                <main className="flex-1 p-4 sm:p-8 overflow-y-auto min-w-0">
                    <Outlet />
                </main>
            </div>

            {/* Mobile Drawer Navigation */}
            {isMobileOpen && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 400, display: 'flex' }}>
                    <div
                        onClick={() => setIsMobileOpen(false)}
                        style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
                    />

                    <motion.aside
                        initial={{ x: '-100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '-100%' }}
                        style={{
                            position: 'relative',
                            width: '260px',
                            height: '100%',
                            backgroundColor: 'var(--color-primary)',
                            color: 'white',
                            display: 'flex',
                            flexDirection: 'column',
                        }}
                    >
                        <div
                            style={{
                                padding: '1.5rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                borderBottom: '1px solid rgba(255,255,255,0.08)',
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', fontWeight: 600 }}>Shine Orders</span>
                            </div>
                            <button onClick={() => setIsMobileOpen(false)} style={{ background: 'none', border: 'none', color: '#BBBBBB', cursor: 'pointer' }}>
                                <X size={20} />
                            </button>
                        </div>

                        <nav style={{ flex: 1, padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                            {menuItems.map((item) => {
                                const Active = isActive(item.path);
                                return (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        onClick={() => setIsMobileOpen(false)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.75rem',
                                            padding: '0.75rem 1rem',
                                            borderRadius: '0.5rem',
                                            color: Active ? 'var(--color-primary)' : '#BBBBBB',
                                            textDecoration: 'none',
                                            fontFamily: 'Poppins, sans-serif',
                                            fontSize: '0.85rem',
                                            fontWeight: 550,
                                            backgroundColor: Active ? '#C9A36A' : 'transparent',
                                        }}
                                    >
                                        <item.icon size={16} />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>

                        <div style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                            <button
                                onClick={handleLogout}
                                style={{
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.5rem',
                                    padding: '0.75rem',
                                    borderRadius: '0.5rem',
                                    border: '1px solid rgba(255,255,255,0.15)',
                                    backgroundColor: 'transparent',
                                    color: '#FF7043',
                                    cursor: 'pointer',
                                    fontFamily: 'Poppins, sans-serif',
                                    fontSize: '0.8rem',
                                    fontWeight: 600,
                                }}
                            >
                                <LogOut size={14} />
                                Logout
                            </button>
                        </div>
                    </motion.aside>
                </div>
            )}
        </div>
    );
}
