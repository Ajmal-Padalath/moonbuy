import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, Mail, User, Phone, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useUserAuth } from '@/contexts/UserAuthContext';
import { normalizePhone } from '@/lib/utils';

export default function AuthModal({ isOpen, onClose, initialMode = 'login' }) {
    const { signIn, signUp, signInWithPhone, signInWithGoogle } = useUserAuth();
    const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'phone'
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setMode(initialMode);
        }
    }, [isOpen, initialMode]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (mode === 'login') {
                await signIn(email, password);
            } else if (mode === 'register') {
                const cleanPhone = normalizePhone(phone);
                if (!cleanPhone || cleanPhone.length < 10) {
                    toast.error('Please enter a valid 10-digit mobile number.');
                    setIsSubmitting(false);
                    return;
                }
                await signUp(email, password, name, cleanPhone);
            } else if (mode === 'phone') {
                await signInWithPhone(phone);
            }
            onClose();
        } catch {
            // error handled in context toasts
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoogleLogin = async () => {
        try {
            await signInWithGoogle();
        } catch {
            // error handled in context
        }
    };

    const subtitleText =
        mode === 'login'
            ? 'Sign in to access your orders & saved wishlist'
            : mode === 'register'
                ? 'Join Moonbuy & link orders to your phone and email'
                : 'Ordered as a guest? Sign in with your checkout phone number';

    return (
        <AnimatePresence>
            <div style={{
                position: 'fixed',
                inset: 0,
                zIndex: 500,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1rem',
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                backdropFilter: 'blur(8px)',
            }} onClick={onClose}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    transition={{ duration: 0.2 }}
                    style={{
                        backgroundColor: 'white',
                        borderRadius: '1.25rem',
                        width: '100%',
                        maxWidth: '460px',
                        padding: '2rem',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                        position: 'relative',
                        border: '1px solid #E8E4DE',
                        maxHeight: '92vh',
                        overflowY: 'auto',
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        style={{
                            position: 'absolute',
                            top: '1.25rem',
                            right: '1.25rem',
                            background: 'none',
                            border: 'none',
                            color: '#888888',
                            cursor: 'pointer',
                            padding: '0.25rem',
                        }}
                    >
                        <X size={20} />
                    </button>

                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                        <span style={{
                            fontFamily: 'Cormorant Garamond, serif',
                            fontSize: '1.75rem',
                            fontWeight: 600,
                            color: 'var(--color-primary)',
                            display: 'block',
                        }}>
                            {mode === 'login' ? 'Welcome Back' : mode === 'register' ? 'Create Account' : 'Phone Order Login'}
                        </span>
                        <p style={{
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.78rem',
                            color: '#888888',
                            marginTop: '0.25rem',
                        }}>
                            {subtitleText}
                        </p>
                    </div>

                    {/* Mode Toggle Tabs */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 1fr',
                        backgroundColor: '#FAF9F7',
                        padding: '0.25rem',
                        borderRadius: '0.625rem',
                        marginBottom: '1.5rem',
                        border: '1px solid #F0EDE8',
                        gap: '0.2rem',
                    }}>
                        {[
                            { id: 'login', label: 'Sign In' },
                            { id: 'register', label: 'Register' },
                            { id: 'phone', label: 'Phone Login' },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setMode(tab.id)}
                                style={{
                                    border: 'none',
                                    padding: '0.5rem 0.35rem',
                                    borderRadius: '0.5rem',
                                    fontFamily: 'Poppins, sans-serif',
                                    fontSize: '0.74rem',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    backgroundColor: mode === tab.id ? 'white' : 'transparent',
                                    color: mode === tab.id ? 'var(--color-primary)' : '#888888',
                                    boxShadow: mode === tab.id ? 'var(--shadow-sm)' : 'none',
                                    transition: 'all 0.2s',
                                }}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {mode === 'register' && (
                            <div>
                                <label style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.7rem', fontWeight: 600, color: '#444444', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.375rem' }}>
                                    Full Name *
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <User size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#C8A24F' }} />
                                    <input
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Your full name"
                                        style={{
                                            width: '100%',
                                            padding: '0.75rem 0.875rem 0.75rem 2.5rem',
                                            borderRadius: '0.625rem',
                                            border: '1px solid #E8E4DE',
                                            fontFamily: 'Poppins, sans-serif',
                                            fontSize: '0.85rem',
                                            outline: 'none',
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        {(mode === 'register' || mode === 'phone') && (
                            <div>
                                <label style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.7rem', fontWeight: 600, color: '#444444', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.375rem' }}>
                                    Phone Number *
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <Phone size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#C8A24F' }} />
                                    <input
                                        type="tel"
                                        required
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="10-digit mobile number"
                                        style={{
                                            width: '100%',
                                            padding: '0.75rem 0.875rem 0.75rem 2.5rem',
                                            borderRadius: '0.625rem',
                                            border: '1px solid #E8E4DE',
                                            fontFamily: 'Poppins, sans-serif',
                                            fontSize: '0.85rem',
                                            outline: 'none',
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        {mode !== 'phone' && (
                            <>
                                <div>
                                    <label style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.7rem', fontWeight: 600, color: '#444444', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.375rem' }}>
                                        Email Address *
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <Mail size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#C8A24F' }} />
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="your@email.com"
                                            style={{
                                                width: '100%',
                                                padding: '0.75rem 0.875rem 0.75rem 2.5rem',
                                                borderRadius: '0.625rem',
                                                border: '1px solid #E8E4DE',
                                                fontFamily: 'Poppins, sans-serif',
                                                fontSize: '0.85rem',
                                                outline: 'none',
                                            }}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.7rem', fontWeight: 600, color: '#444444', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.375rem' }}>
                                        Password *
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <Lock size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#C8A24F' }} />
                                        <input
                                            type="password"
                                            required
                                            minLength={6}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            style={{
                                                width: '100%',
                                                padding: '0.75rem 0.875rem 0.75rem 2.5rem',
                                                borderRadius: '0.625rem',
                                                border: '1px solid #E8E4DE',
                                                fontFamily: 'Poppins, sans-serif',
                                                fontSize: '0.85rem',
                                                outline: 'none',
                                            }}
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn-primary"
                            style={{ width: '100%', padding: '0.8rem', marginTop: '0.5rem' }}
                        >
                            {isSubmitting ? (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Loader2 size={16} className="animate-spin" />
                                    Processing...
                                </span>
                            ) : (
                                mode === 'login'
                                    ? 'Sign In'
                                    : mode === 'register'
                                        ? 'Create Account'
                                        : 'Find & Sign In with Phone'
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        margin: '1.25rem 0',
                    }}>
                        <div style={{ flex: 1, height: '1px', backgroundColor: '#E8E4DE' }} />
                        <span style={{ fontSize: '0.7rem', fontFamily: 'Poppins, sans-serif', color: '#999999', textTransform: 'uppercase', letterSpacing: '0.05em' }}>OR</span>
                        <div style={{ flex: 1, height: '1px', backgroundColor: '#E8E4DE' }} />
                    </div>

                    {/* Google Login Button */}
                    <button
                        type="button"
                        onClick={handleGoogleLogin}
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.625rem',
                            padding: '0.75rem',
                            borderRadius: '0.625rem',
                            border: '1px solid #DADCE0',
                            backgroundColor: '#FFFFFF',
                            color: '#3C4043',
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.85rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                            transition: 'background-color 0.2s',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8F9FA'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF'}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.28v3.15C3.25 21.3 7.31 24 12 24z"/>
                            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.28C.46 8.2.0 10.04.0 12c0 1.96.46 3.8 1.28 5.42l4-3.15z"/>
                            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.94 1.19 15.23 0 12 0 7.31 0 3.25 2.7 1.28 6.58l4 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                        </svg>
                        Continue with Google
                    </button>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
