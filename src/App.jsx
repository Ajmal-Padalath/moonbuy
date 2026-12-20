import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { HelmetProvider } from 'react-helmet-async';
import { CartProvider } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { UserAuthProvider } from '@/contexts/UserAuthContext';
import { AdminAuthProvider } from '@/contexts/AdminAuthContext';
import RouteTransitionLoader from '@/components/common/RouteTransitionLoader';
import AppRouter from '@/routes/AppRouter';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 5 * 60 * 1000,
            retry: 2,
            refetchOnWindowFocus: false,
        },
    },
});

export default function App() {
    return (
        <HelmetProvider>
            <QueryClientProvider client={queryClient}>
                <BrowserRouter>
                    <RouteTransitionLoader />
                    <UserAuthProvider>
                        <AdminAuthProvider>
                            <CartProvider>
                                <WishlistProvider>
                                    <AppRouter />
                                    <Toaster
                                        position="top-right"
                                        expand={false}
                                        richColors
                                        closeButton={true}
                                        duration={1000}
                                        toastOptions={{
                                            style: {
                                                fontFamily: 'Poppins, sans-serif',
                                                fontSize: '0.85rem',
                                                borderRadius: '0.75rem',
                                            },
                                            duration: 1000,
                                        }}
                                    />
                                </WishlistProvider>
                            </CartProvider>
                        </AdminAuthProvider>
                    </UserAuthProvider>
                </BrowserRouter>
            </QueryClientProvider>
        </HelmetProvider>
    );
}
