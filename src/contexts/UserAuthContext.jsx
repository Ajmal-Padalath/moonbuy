import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { ordersApi } from '@/services/api';
import { normalizePhone } from '@/lib/utils';
import { toast } from 'sonner';

const UserAuthContext = createContext(undefined);
const PHONE_SESSION_KEY = 'ithal_phone_customer';

function getStoredPhoneSession() {
    try {
        const raw = localStorage.getItem(PHONE_SESSION_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed?.phone) return parsed;
        }
    } catch {}
    return null;
}

async function syncCustomerProfile(userObj, explicitName = '', explicitPhone = '') {
    if (!userObj?.email) return;
    const resolvedName = (
        explicitName ||
        userObj.user_metadata?.full_name ||
        userObj.user_metadata?.name ||
        userObj.email.split('@')[0]
    ).trim();
    const resolvedPhone = normalizePhone(
        explicitPhone ||
        userObj.user_metadata?.phone ||
        userObj.user_metadata?.phone_number ||
        userObj.phone ||
        ''
    );

    try {
        const { data: existing } = await supabase
            .from('customers')
            .select('id, name, phone')
            .eq('email', userObj.email)
            .maybeSingle();

        const payload = {
            id: existing?.id || userObj.id,
            name: resolvedName || existing?.name || 'Customer',
            email: userObj.email,
            phone: resolvedPhone || existing?.phone || null,
            updated_at: new Date().toISOString(),
        };

        await supabase.from('customers').upsert([payload], { onConflict: 'email' });
    } catch (syncErr) {
        console.warn('Customer profile sync note:', syncErr?.message);
    }
}

export function UserAuthProvider({ children }) {
    const [supabaseUser, setSupabaseUser] = useState(null);
    const [phoneUser, setPhoneUser] = useState(() => getStoredPhoneSession());
    const [session, setSession] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
            setSession(currentSession);
            setSupabaseUser(currentSession?.user ?? null);
            setIsLoading(false);
        }).catch((err) => {
            console.warn('Error fetching Supabase auth session:', err);
            setIsLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
            setSession(newSession);
            setSupabaseUser(newSession?.user ?? null);
            if (newSession?.user) {
                localStorage.removeItem(PHONE_SESSION_KEY);
                setPhoneUser(null);
                syncCustomerProfile(newSession.user);
            }
            setIsLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    // Email & Password Sign Up (saves phone in metadata for order linking)
    const signUp = async (email, password, fullName, phone = '') => {
        setIsLoading(true);
        try {
            const cleanPhone = normalizePhone(phone);
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                        ...(cleanPhone ? { phone: cleanPhone } : {}),
                    },
                },
            });
            if (error) throw error;

            if (data?.user) {
                await syncCustomerProfile(data.user, fullName, cleanPhone);
            }

            localStorage.removeItem(PHONE_SESSION_KEY);
            setPhoneUser(null);
            toast.success('Account created successfully!');
            return data;
        } catch (err) {
            toast.error(err.message || 'Failed to sign up');
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    // Email & Password Sign In
    const signIn = async (email, password) => {
        setIsLoading(true);
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });
            if (error) throw error;

            if (data?.user) {
                await syncCustomerProfile(data.user, fullName, cleanPhone);
            }

            localStorage.removeItem(PHONE_SESSION_KEY);
            setPhoneUser(null);
            toast.success('Logged in successfully!');
            return data;
        } catch (err) {
            toast.error(err.message || 'Failed to log in');
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    // Phone Number Sign In (for Guest orders & quick phone access)
    const signInWithPhone = async (phoneInput) => {
        const cleanPhone10 = normalizePhone(phoneInput);
        if (!cleanPhone10 || cleanPhone10.length < 10) {
            const msg = 'Please enter a valid 10-digit phone number.';
            toast.error(msg);
            throw new Error(msg);
        }

        setIsLoading(true);
        try {
            const res = await ordersApi.getCustomerOrders({ phone: cleanPhone10 });
            const orders = res?.data || [];

            let customerRecord = null;
            if (orders.length === 0) {
                const { data: custRows } = await supabase
                    .from('customers')
                    .select('*')
                    .ilike('phone', `%${cleanPhone10}%`)
                    .limit(1);
                customerRecord = custRows?.[0] || null;
            }

            if (orders.length === 0 && !customerRecord) {
                const msg = 'No guest orders or account found for this phone number.';
                toast.error(msg);
                throw new Error(msg);
            }

            const latestOrder = orders[0];
            const profile = {
                name: latestOrder?.customer_name || customerRecord?.name || 'Customer',
                email: latestOrder?.customer_email || customerRecord?.email || '',
                phone: cleanPhone10,
                authType: 'phone',
            };

            localStorage.setItem(PHONE_SESSION_KEY, JSON.stringify(profile));
            setPhoneUser(profile);
            toast.success(
                orders.length > 0
                    ? `Signed in! Found ${orders.length} order${orders.length > 1 ? 's' : ''} for +91 ${cleanPhone10}.`
                    : `Signed in as ${profile.name}!`
            );
            return { user: profile, ordersCount: orders.length };
        } finally {
            setIsLoading(false);
        }
    };

    // Google OAuth Sign In
    const signInWithGoogle = async (customRedirectUrl) => {
        try {
            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: customRedirectUrl || window.location.href,
                },
            });
            if (error) throw error;
            return data;
        } catch (err) {
            toast.error(err.message || 'Failed to log in with Google');
            throw err;
        }
    };

    // Sign Out
    const signOut = async () => {
        setIsLoading(true);
        try {
            if (supabaseUser) {
                const { error } = await supabase.auth.signOut();
                if (error) throw error;
            }
            localStorage.removeItem(PHONE_SESSION_KEY);
            setPhoneUser(null);
            setSupabaseUser(null);
            setSession(null);
            toast.success('Logged out successfully');
        } catch (err) {
            toast.error(err.message || 'Failed to log out');
        } finally {
            setIsLoading(false);
        }
    };

    // Unified user object for seamless compatibility across Navbar, Checkout, and MyOrders
    const user = useMemo(() => {
        if (supabaseUser) return supabaseUser;
        if (phoneUser) {
            return {
                id: `phone-${phoneUser.phone}`,
                email: phoneUser.email || '',
                phone: phoneUser.phone,
                isPhoneSession: true,
                user_metadata: {
                    full_name: phoneUser.name,
                    phone: phoneUser.phone,
                },
            };
        }
        return null;
    }, [supabaseUser, phoneUser]);

    const customerEmail = supabaseUser?.email || '';
    const customerPhone = normalizePhone(
        supabaseUser?.user_metadata?.phone || supabaseUser?.phone || phoneUser?.phone || ''
    );
    const authType = supabaseUser ? 'supabase' : (phoneUser ? 'phone' : null);

    return (
        <UserAuthContext.Provider value={{
            user,
            session,
            isAuthenticated: !!user,
            isLoading,
            authType,
            customerEmail,
            customerPhone,
            signUp,
            signIn,
            signInWithPhone,
            signInWithGoogle,
            signOut,
        }}>
            {children}
        </UserAuthContext.Provider>
    );
}

export function useUserAuth() {
    const context = useContext(UserAuthContext);
    if (!context) {
        throw new Error('useUserAuth must be used within a UserAuthProvider');
    }
    return context;
}
