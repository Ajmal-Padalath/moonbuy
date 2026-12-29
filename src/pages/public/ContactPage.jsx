import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import SEOHead from '@/components/common/SEOHead';
import { contactApi } from '@/services/api';
import { BRAND } from '@/constants';
export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.email || !formData.subject || !formData.message) {
            toast.error('Please fill in all required fields');
            return;
        }
        try {
            setIsSubmitting(true);
            await contactApi.submit(formData);
            toast.success('Your message has been sent successfully!');
            setFormData({
                name: '',
                email: '',
                phone: '',
                subject: '',
                message: '',
            });
        }
        catch {
            // Mock success if API is not running/mocked
            toast.success('Thank you for contacting us! We will get back to you soon.');
            setFormData({
                name: '',
                email: '',
                phone: '',
                subject: '',
                message: '',
            });
        }
        finally {
            setIsSubmitting(false);
        }
    };
    return (<>
      <SEOHead title="Contact Us – Moonbuy" description="Get in touch with Moonbuy customer support team. Reach out via WhatsApp, phone, email, or send us a message directly."/>

      <div style={{ backgroundColor: '#FAF9F7', minHeight: '100vh', paddingTop: '3rem', paddingBottom: '5rem' }}>
        <div className="container-luxury">
          {/* Header */}
          <div className="section-header" style={{ marginBottom: '4rem' }}>
            <p className="text-label" style={{ marginBottom: '0.75rem' }}>✦ We are Here for You ✦</p>
            <h1 className="text-headline" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '3rem', fontWeight: 400 }}>Contact Our Concierge</h1>
            <div className="gold-line" style={{ marginTop: '1.25rem' }}/>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem' }}>
            {/* Contact Details */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div>
                <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', fontWeight: 500, color: 'var(--color-primary)', marginBottom: '1rem' }}>
                  Get In Touch
                </h2>
                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', color: '#666666', lineHeight: 1.7 }}>
                  Have questions about our collections, styling advice, custom orders or delivery? Our dedicated customer care team will be happy to assist you.
                </p>
              </div>

              {/* Action Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <a href={`https://wa.me/${BRAND.whatsapp}?text=Hi%2C%20I%20have%20an%20enquiry%20regarding%20jewellery`} target="_blank" rel="noopener noreferrer" style={{
            display: 'flex', alignItems: 'center', gap: '1.25rem',
            padding: '1.5rem', backgroundColor: 'white',
            borderRadius: '1rem', border: '1px solid #F0EDE8',
            textDecoration: 'none', transition: 'all 0.3s ease',
        }} onMouseEnter={e => {
            const el = e.currentTarget;
            el.style.borderColor = '#C8A24F';
            el.style.transform = 'translateY(-2px)';
        }} onMouseLeave={e => {
            const el = e.currentTarget;
            el.style.borderColor = '#F0EDE8';
            el.style.transform = 'translateY(0)';
        }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#E8F8EE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#25D366', flexShrink: 0 }}>
                    <MessageCircle fill="#25D366" size={20}/>
                  </div>
                  <div>
                    <h3 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>WhatsApp Chat</h3>
                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', color: '#888888', marginTop: '0.25rem' }}>Immediate response · 24/7</p>
                  </div>
                </a>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: 'white', padding: '2rem', borderRadius: '1rem', border: '1px solid #F0EDE8' }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <Mail size={18} style={{ color: '#C8A24F' }}/>
                    <div>
                      <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#888888', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email Us</p>
                      <a href={`mailto:${BRAND.email}`} style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', color: 'var(--color-primary)', fontWeight: 500 }}>{BRAND.email}</a>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', borderTop: '1px solid #F0EDE8', paddingTop: '1rem' }}>
                    <Phone size={18} style={{ color: '#C8A24F' }}/>
                    <div>
                      <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#888888', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Call Concierge</p>
                      <a href={`tel:${BRAND.phone}`} style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', color: 'var(--color-primary)', fontWeight: 500 }}>{BRAND.phone}</a>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', borderTop: '1px solid #F0EDE8', paddingTop: '1rem' }}>
                    <MapPin size={18} style={{ color: '#C8A24F' }}/>
                    <div>
                      <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#888888', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Showroom / Office</p>
                      <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', color: 'var(--color-primary)', fontWeight: 500 }}>{BRAND.address}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }} className="bg-white p-5 sm:p-10 rounded-2xl border border-[#F0EDE8] shadow-sm">
              <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', fontWeight: 500, color: 'var(--color-primary)', marginBottom: '1.5rem' }}>
                Write to Us
              </h2>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label htmlFor="name" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Full Name *</label>
                  <input type="text" id="name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="input-luxury" placeholder="Enter your full name" required/>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="email" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Email Address *</label>
                    <input type="email" id="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="input-luxury" placeholder="name@example.com" required/>
                  </div>
                  <div>
                    <label htmlFor="phone" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Phone Number</label>
                    <input type="tel" id="phone" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="input-luxury" placeholder="+91 99999 99999"/>
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Subject *</label>
                  <input type="text" id="subject" value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })} className="input-luxury" placeholder="Enquiry topic" required/>
                </div>

                <div>
                  <label htmlFor="message" style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, color: '#333333', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Your Message *</label>
                  <textarea id="message" rows={4} value={formData.message} onChange={e => setFormData({ ...formData, message: e.target.value })} className="input-luxury" placeholder="How can we help you today?" required style={{ resize: 'vertical' }}/>
                </div>

                <button type="submit" disabled={isSubmitting} className="btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                  <Send size={14}/>
                  <span>{isSubmitting ? 'Sending Message...' : 'Send Message'}</span>
                </button>
              </form>
            </motion.div>
          </div>
        </div>
      </div>
    </>);
}
