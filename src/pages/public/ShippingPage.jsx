import SEOHead from '@/components/common/SEOHead';
import { BRAND } from '@/constants';
import { Truck, Clock, PackageCheck, MessageCircle, Mail } from 'lucide-react';

export default function ShippingPage() {
    return (
        <>
            <SEOHead
                title="Shipping Policy – Moonbuy"
                description="All orders will be delivered within 7 days. Learn more about shipping charges, tracking, and delivery timelines."
            />
            <div style={{ backgroundColor: '#FAF9F7', minHeight: '100vh', padding: '4rem 0 6rem' }}>
                <div className="container-luxury" style={{ maxWidth: '850px' }}>
                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                        <p style={{
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.75rem',
                            letterSpacing: '0.2em',
                            textTransform: 'uppercase',
                            color: '#C8A24F',
                            fontWeight: 600,
                            marginBottom: '0.5rem'
                        }}>
                            ✦ Fast & Secure Express Delivery ✦
                        </p>
                        <h1 style={{
                            fontFamily: 'Cormorant Garamond, serif',
                            fontSize: 'clamp(2.2rem, 5vw, 3rem)',
                            fontWeight: 400,
                            color: 'var(--color-primary)',
                            marginBottom: '0.75rem'
                        }}>
                            Shipping Policy
                        </h1>
                        <div className="gold-line-center" style={{ margin: '1.25rem auto 0', width: '80px', height: '2px', backgroundColor: '#C8A24F' }} />
                    </div>

                    {/* Clean Non-Repetitive Policy Content */}
                    <div style={{
                        backgroundColor: 'white',
                        padding: '3rem',
                        borderRadius: '1.25rem',
                        border: '1px solid #E8E4DE',
                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.02)'
                    }}>
                        <div style={{
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.925rem',
                            color: '#444444',
                            lineHeight: 1.8,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2rem'
                        }}>
                            {/* Delivery Timeline */}
                            <section style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                                <div style={{
                                    width: '42px', height: '42px', borderRadius: '50%',
                                    backgroundColor: 'rgba(200, 162, 79, 0.1)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: '#C8A24F', flexShrink: 0, marginTop: '0.25rem'
                                }}>
                                    <Clock size={22} />
                                </div>
                                <div>
                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
                                        Delivery Timeline
                                    </h2>
                                    <p style={{ color: '#555555', margin: 0, fontWeight: 500 }}>
                                        ALL ORDERS WILL BE DELIVERED WITHIN 7 DAYS.
                                    </p>
                                </div>
                            </section>

                            <hr style={{ border: 'none', borderTop: '1px dashed #E8E4DE', margin: 0 }} />

                            {/* Shipping Charges */}
                            <section style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                                <div style={{
                                    width: '42px', height: '42px', borderRadius: '50%',
                                    backgroundColor: 'rgba(200, 162, 79, 0.1)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: '#C8A24F', flexShrink: 0, marginTop: '0.25rem'
                                }}>
                                    <Truck size={22} />
                                </div>
                                <div>
                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
                                        Shipping Charges
                                    </h2>
                                    <ul style={{ paddingLeft: '1.25rem', margin: 0, color: '#555555', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                        <li><strong>Free Shipping:</strong> For all orders subtotals above ₹999.</li>
                                        <li><strong>Flat Charge:</strong> ₹99 shipping fee for orders under ₹999.</li>
                                    </ul>
                                </div>
                            </section>

                            <hr style={{ border: 'none', borderTop: '1px dashed #E8E4DE', margin: 0 }} />

                            {/* Tracking */}
                            <section style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                                <div style={{
                                    width: '42px', height: '42px', borderRadius: '50%',
                                    backgroundColor: 'rgba(200, 162, 79, 0.1)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: '#C8A24F', flexShrink: 0, marginTop: '0.25rem'
                                }}>
                                    <PackageCheck size={22} />
                                </div>
                                <div>
                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
                                        Order Tracking
                                    </h2>
                                    <p style={{ color: '#555555', margin: 0 }}>
                                        Once your order is dispatched, tracking details will be sent to your Email and SMS to track your delivery in real-time.
                                    </p>
                                </div>
                            </section>
                        </div>
                    </div>

                    {/* Support Assistance Box */}
                    <div style={{
                        marginTop: '2.5rem',
                        backgroundColor: 'var(--color-primary)',
                        color: 'white',
                        padding: '2.25rem 2rem',
                        borderRadius: '1.25rem',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        gap: '1rem'
                    }}>
                        <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.75rem', fontWeight: 400, color: '#FAF9F7' }}>
                            Have Questions About Shipping?
                        </h3>
                        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', color: '#B0A8A0', maxWidth: '500px' }}>
                            Reach out to our customer care team on WhatsApp or Email for quick assistance with order status or delivery updates.
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center', marginTop: '0.25rem' }}>
                            <a
                                href={`https://wa.me/${BRAND.whatsapp}?text=Hi%20Shine%20Heaven,%20I%20have%20a%20question%20about%20my%20order%20delivery`}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.75rem 1.5rem',
                                    backgroundColor: '#C8A24F',
                                    color: 'white',
                                    textDecoration: 'none',
                                    borderRadius: '9999px',
                                    fontFamily: 'Poppins, sans-serif',
                                    fontSize: '0.825rem',
                                    fontWeight: 600,
                                    transition: 'transform 0.2s, background-color 0.2s'
                                }}
                            >
                                <MessageCircle size={18} />
                                WhatsApp Support
                            </a>
                            <a
                                href={`mailto:${BRAND.email}?subject=Shipping%20Inquiry`}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.75rem 1.5rem',
                                    border: '1px solid rgba(200, 162, 79, 0.4)',
                                    color: '#FAF9F7',
                                    textDecoration: 'none',
                                    borderRadius: '9999px',
                                    fontFamily: 'Poppins, sans-serif',
                                    fontSize: '0.825rem',
                                    fontWeight: 500,
                                    transition: 'background-color 0.2s'
                                }}
                            >
                                <Mail size={18} />
                                Email Support
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}


