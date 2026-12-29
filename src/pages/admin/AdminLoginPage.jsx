import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, KeyRound, Mail, Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import SEOHead from '@/components/common/SEOHead';
export default function AdminLoginPage() {
    const { login } = useAdminAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            toast.error('Please input your credentials');
            return;
        }
        try {
            setIsSubmitting(true);
            await login(email, password);
            toast.success('Welcome back, Administrator!');
            navigate('/admin/dashboard');
        }
        catch (err) {
            const errMsg = err instanceof Error ? err.message : 'Invalid credentials';
            toast.error(errMsg);
        }
        finally {
            setIsSubmitting(false);
        }
    };
    return (<>
      <SEOHead title="Admin Login – Moonbuy" description="Access the management backend controls dashboard."/>

      <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #111111 0%, #1e1e1e 100%)', padding: '2rem',
        }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} style={{
            width: '100%', maxWidth: '420px', backgroundColor: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(16px)', padding: '3rem 2.5rem', borderRadius: '1.5rem',
            border: '1px solid rgba(255, 255, 255, 0.08)',
        }}>
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: '56px', height: '56px', borderRadius: '50%',
            backgroundColor: 'rgba(200, 162, 79, 0.1)', color: '#C8A24F',
            marginBottom: '1rem', border: '1px solid rgba(200, 162, 79, 0.2)',
        }}>
              <Sparkles size={26}/>
            </div>
            <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', color: 'white', fontWeight: 300, letterSpacing: '0.05em' }}>
              Moonbuy
            </h1>
            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.7rem', color: '#C8A24F', textTransform: 'uppercase', letterSpacing: '0.12em', marginTop: '0.25rem' }}>
              Backoffice Platform Portal
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label htmlFor="email" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.72rem', fontWeight: 600, color: '#BBBBBB', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} style={{
            width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem',
            backgroundColor: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem',
            color: 'white', fontSize: '0.85rem', fontFamily: 'Poppins, sans-serif',
            outline: 'none', transition: 'border-color 0.25s',
        }} placeholder="admin@ithal.in" required/>
                <Mail size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#888888' }}/>
              </div>
            </div>

            <div>
              <label htmlFor="password" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.72rem', fontWeight: 600, color: '#BBBBBB', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type="password" id="password" value={password} onChange={e => setPassword(e.target.value)} style={{
            width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem',
            backgroundColor: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem',
            color: 'white', fontSize: '0.85rem', fontFamily: 'Poppins, sans-serif',
            outline: 'none', transition: 'border-color 0.25s',
        }} placeholder="••••••••••••" required/>
                <KeyRound size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#888888' }}/>
              </div>
            </div>

            <button type="submit" disabled={isSubmitting} style={{
            width: '100%', padding: '0.875rem', borderRadius: '0.75rem',
            backgroundColor: '#C8A24F', color: 'var(--color-primary)', border: 'none',
            cursor: 'pointer', fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem',
            fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
            marginTop: '0.75rem', transition: 'all 0.3s ease',
        }} onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#dcb661')} onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#C8A24F')}>
              {isSubmitting ? (<>
                  <Loader2 size={16} className="animate-spin"/>
                  Authenticating...
                </>) : (<>
                  Enter Dashboard
                  <ArrowRight size={16}/>
                </>)}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontFamily: 'Poppins, sans-serif', fontSize: '0.65rem', color: '#777777', marginTop: '2rem' }}>
            🔒 Authenticated session connection. Authorised admins only.
          </p>
        </motion.div>
      </div>
    </>);
}
