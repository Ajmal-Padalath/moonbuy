import SEOHead from '@/components/common/SEOHead';
import { BRAND } from '@/constants';
import { RefreshCw, PackageX, Clock, CreditCard, MessageCircle, Mail } from 'lucide-react';

export default function RefundPage() {
    return (
        <>
            <Moonbuy
                title="Refund & Return Policy – Moonbuy"
                description="Read our 7-day refund, return, exchange, and damaged order replacement policy at Moonbuy."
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
                            ✦ Transparency & Trust ✦
                        </p>
                        <h1 style={{
                            fontFamily: 'Cormorant Garamond, serif',
                            fontSize: 'clamp(2.2rem, 5vw, 3rem)',
                            fontWeight: 400,
                            color: 'var(--color-primary)',
                            marginBottom: '0.75rem'
                        }}>
                            Refund & Return Policy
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
                            {/* Damage Section */}
                            <section style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                                <div style={{
                                    width: '42px', height: '42px', borderRadius: '50%',
                                    backgroundColor: 'rgba(200, 162, 79, 0.1)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: '#C8A24F', flexShrink: 0, marginTop: '0.25rem'
                                }}>
                                    <PackageX size={22} />
                                </div>
                                <div>
                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
                                        Damage Order Policy
                                    </h2>
                                    <p style={{ color: '#555555', margin: 0 }}>
                                        Once damage order is return and approved then the order will be delivered in 7 days.
                                    </p>
                                </div>
                            </section>

                            <hr style={{ border: 'none', borderTop: '1px dashed #E8E4DE', margin: 0 }} />

                            {/* Return & Exchange Section */}
                            <section style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                                <div style={{
                                    width: '42px', height: '42px', borderRadius: '50%',
                                    backgroundColor: 'rgba(200, 162, 79, 0.1)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: '#C8A24F', flexShrink: 0, marginTop: '0.25rem'
                                }}>
                                    <RefreshCw size={22} />
                                </div>
                                <div>
                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
                                        Return & Exchange
                                    </h2>
                                    <p style={{ color: '#555555', margin: 0 }}>
                                        If return is approved then exchange or replaced product will be delivered in 7 days.
                                    </p>
                                </div>
                            </section>

                            <hr style={{ border: 'none', borderTop: '1px dashed #E8E4DE', margin: 0 }} />

                            {/* Return Window Section */}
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
                                        Return Window
                                    </h2>
                                    <p style={{ color: '#555555', margin: 0 }}>
                                        Return should be made within 7 days after receiving the product.
                                    </p>
                                </div>
                            </section>

                            <hr style={{ border: 'none', borderTop: '1px dashed #E8E4DE', margin: 0 }} />

                            {/* Refund Policy Section */}
                            <section style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                                <div style={{
                                    width: '42px', height: '42px', borderRadius: '50%',
                                    backgroundColor: 'rgba(200, 162, 79, 0.1)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: '#C8A24F', flexShrink: 0, marginTop: '0.25rem'
                                }}>
                                    <CreditCard size={22} />
                                </div>
                                <div>
                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '0.35rem' }}>
                                        Refund Policy
                                    </h2>
                                    <p style={{ color: '#555555', margin: 0 }}>
                                        If approved then refund will be credited to the original payment method within 7 days.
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
                            Need Help With Your Return?
                        </h3>
                        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', color: '#B0A8A0', maxWidth: '500px' }}>
                            Our customer care support team is available to assist you with any damage claims, returns, or exchange queries.
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center', marginTop: '0.25rem' }}>
                            <a
                                href={`https://wa.me/${BRAND.whatsapp}?text=Hi%20Shine%20Heaven,%20I%20would%20like%20to%20request%20a%20return/exchange`}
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
                                Chat on WhatsApp
                            </a>
                            <a
                                href={`mailto:${BRAND.email}?subject=Return%20Request`}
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


