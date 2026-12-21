import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from '@/components/layout/PublicLayout';
import AdminLayout from '@/components/layout/AdminLayout';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import PageLoader from '@/components/common/PageLoader';

// Lazy-loaded public pages
const HomePage = lazy(() => import('@/pages/public/HomePage'));
const CollectionsPage = lazy(() => import('@/pages/public/CollectionsPage'));
const CategoryPage = lazy(() => import('@/pages/public/CategoryPage'));
const ProductPage = lazy(() => import('@/pages/public/ProductPage'));
const AboutPage = lazy(() => import('@/pages/public/AboutPage'));
const ContactPage = lazy(() => import('@/pages/public/ContactPage'));
const PrivacyPage = lazy(() => import('@/pages/public/PrivacyPage'));
const RefundPage = lazy(() => import('@/pages/public/RefundPage'));
const ShippingPage = lazy(() => import('@/pages/public/ShippingPage'));
const TermsPage = lazy(() => import('@/pages/public/TermsPage'));
const CheckoutPage = lazy(() => import('@/pages/public/CheckoutPage'));
const OrderSuccessPage = lazy(() => import('@/pages/public/OrderSuccessPage'));
const WishlistPage = lazy(() => import('@/pages/public/WishlistPage'));
const MyOrdersPage = lazy(() => import('@/pages/public/MyOrdersPage'));
const PhonePeGatewayPage = lazy(() => import('@/pages/public/PhonePeGatewayPage'));


// Lazy-loaded admin pages
const AdminLoginPage = lazy(() => import('@/pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const AdminProductsPage = lazy(() => import('@/pages/admin/AdminProductsPage'));
const AdminCategoriesPage = lazy(() => import('@/pages/admin/AdminCategoriesPage'));
const AdminShippingPage = lazy(() => import('@/pages/admin/AdminShippingPage'));
const AdminOrdersPage = lazy(() => import('@/pages/admin/AdminOrdersPage'));
const AdminCustomersPage = lazy(() => import('@/pages/admin/AdminCustomersPage'));

function AdminGuard({ children }) {
    const { isAuthenticated, isLoading } = useAdminAuth();
    if (isLoading) return <PageLoader />;
    if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
    return <>{children}</>;
}

function PublicGuard({ children }) {
    const { isAuthenticated } = useAdminAuth();
    if (isAuthenticated) return <Navigate to="/admin/dashboard" replace />;
    return <>{children}</>;
}

export default function AppRouter() {
    return (
        <Suspense fallback={<PageLoader />}>
            <Routes>
                {/* Public Routes */}
                <Route element={<PublicLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/collections" element={<CollectionsPage />} />
                    <Route path="/category/:slug" element={<CategoryPage />} />
                    <Route path="/product/:slug" element={<ProductPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/privacy-policy" element={<PrivacyPage />} />
                    <Route path="/refund-policy" element={<RefundPage />} />
                    <Route path="/shipping-policy" element={<ShippingPage />} />
                    <Route path="/terms-conditions" element={<TermsPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/order-success" element={<OrderSuccessPage />} />
                    <Route path="/wishlist" element={<WishlistPage />} />
                    <Route path="/my-orders" element={<MyOrdersPage />} />
                </Route>

                {/* Standalone Gateway Route */}
                <Route path="/payment/phonepe" element={<PhonePeGatewayPage />} />

                {/* Admin Routes */}
                <Route
                    path="/admin/login"
                    element={
                        <PublicGuard>
                            <Suspense fallback={<PageLoader />}>
                                <AdminLoginPage />
                            </Suspense>
                        </PublicGuard>
                    }
                />

                <Route
                    path="/admin"
                    element={
                        <AdminGuard>
                            <AdminLayout />
                        </AdminGuard>
                    }
                >
                    <Route index element={<Navigate to="/admin/dashboard" replace />} />
                    <Route path="dashboard" element={<AdminDashboardPage />} />
                    <Route path="products" element={<AdminProductsPage />} />
                    <Route path="categories" element={<AdminCategoriesPage />} />
                    <Route path="shipping" element={<AdminShippingPage />} />
                    <Route path="orders" element={<AdminOrdersPage />} />
                    <Route path="customers" element={<AdminCustomersPage />} />
                </Route>

                {/* 404 Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Suspense>
    );
}
