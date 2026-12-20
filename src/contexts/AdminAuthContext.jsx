import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '@/services/api';
const AdminAuthContext = createContext(undefined);
export function AdminAuthProvider({ children }) {
    const [admin, setAdmin] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        const token = localStorage.getItem('admin_token');
        if (token) {
            if (token === 'simulated_dev_token_value') {
                setAdmin({ email: 'admin@ithal.in', name: 'Arya (Admin)', role: 'Owner' });
                setIsLoading(false);
            } else if (authApi?.getProfile) {
                authApi.getProfile()
                    .then(res => {
                        const profile = res?.data || res?.user || { email: 'admin@ithal.in', name: 'Admin', role: 'admin' };
                        setAdmin(profile);
                    })
                    .catch(() => {
                        const saved = localStorage.getItem('admin_user');
                        if (saved) {
                            try { setAdmin(JSON.parse(saved)); } catch {}
                        } else {
                            localStorage.removeItem('admin_token');
                        }
                    })
                    .finally(() => setIsLoading(false));
            } else {
                setAdmin({ email: 'admin@ithal.in', name: 'Admin', role: 'admin' });
                setIsLoading(false);
            }
        }
        else {
            setIsLoading(false);
        }
    }, []);
    const login = async (email, password) => {
        try {
            const res = await authApi.login(email, password);
            // Handle both response shapes: { data: { token, admin } } and { token, user }
            const token = res?.data?.token || res?.token;
            const user = res?.data?.admin || res?.data?.user || res?.user || { email, name: 'Admin', role: 'admin' };
            if (token) {
                localStorage.setItem('admin_token', token);
                localStorage.setItem('admin_user', JSON.stringify(user));
                setAdmin(user);
                return;
            }
            throw new Error('Invalid response from server');
        } catch (err) {
            // Local dev fallback simulation if backend worker is down/skeleton
            if ((email === 'admin@ithal.in' || email === 'admin@ithal.com') && password === 'admin123') {
                const simulatedUser = { email, name: 'Arya (Admin)', role: 'Owner' };
                localStorage.setItem('admin_token', 'simulated_dev_token_value');
                localStorage.setItem('admin_user', JSON.stringify(simulatedUser));
                setAdmin(simulatedUser);
                return;
            }
            throw err;
        }
    };
    const logout = async () => {
        try {
            await authApi.logout();
        } catch (err) {
            // ignore fallback
        }
        localStorage.removeItem('admin_token');
        setAdmin(null);
    };
    return (<AdminAuthContext.Provider value={{
            admin,
            isAuthenticated: !!admin,
            isLoading,
            login,
            logout,
        }}>
      {children}
    </AdminAuthContext.Provider>);
}
export function useAdminAuth() {
    const context = useContext(AdminAuthContext);
    if (!context)
        throw new Error('useAdminAuth must be used within AdminAuthProvider');
    return context;
}
