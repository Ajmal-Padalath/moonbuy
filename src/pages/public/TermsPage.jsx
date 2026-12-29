import SEOHead from '@/components/common/SEOHead';
import { BRAND } from '@/constants';
import { User, MessageCircle, Mail } from 'lucide-react';

export default function TermsPage() {
    return (
        <>
            <SEOHead
                title="Terms & Conditions – Moonbuy"
                description="Terms and conditions governing the use of Moonbuy website and purchases. This website is managed by ARYA N M."
            />
            <div style={{ backgroundColor: '#FAF9F7', minHeight: '100vh', padding: '4rem 0 6rem' }}>
                <div className="container-luxury" style={{ maxWidth: '900px' }}>
                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
                        <p style={{
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.75rem',
                            letterSpacing: '0.2em',
                            textTransform: 'uppercase',
                            color: '#C8A24F',
                            fontWeight: 600,
                            marginBottom: '0.5rem'
                        }}>
                            ✦ Legal & Compliance ✦
                        </p>
                        <h1 style={{
                            fontFamily: 'Cormorant Garamond, serif',
                            fontSize: 'clamp(2.2rem, 5vw, 3rem)',
                            fontWeight: 400,
                            color: 'var(--color-primary)',
                            marginBottom: '0.75rem'
                        }}>
                            Terms & Conditions
                        </h1>
                        <p style={{
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.85rem',
                            color: '#777777',
                            maxWidth: '600px',
                            margin: '0 auto'
                        }}>
                            Please read these terms carefully before accessing or placing an order on Moonbuy.
                        </p>
                        <div className="gold-line-center" style={{ margin: '1.5rem auto 0', width: '80px', height: '2px', backgroundColor: '#C8A24F' }} />
                    </div>



                    {/* Detailed Terms Container */}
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
                            {/* Management Section */}
                            <section>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#C8A24F' }} />
                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                        1. Website Management & Ownership
                                    </h2>
                                </div>
                                <p style={{ paddingLeft: '1.25rem' }}>
                                    <strong>This website is managed by ARYA N M.</strong> By accessing, browsing, or placing an order on this website (Moonbuy), you agree to comply with and be bound by these Terms and Conditions in full.
                                </p>
                            </section>

                            <hr style={{ border: 'none', borderTop: '1px dashed #E8E4DE' }} />

                            {/* E-Commerce Purchases */}
                            <section>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#C8A24F' }} />
                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                        2. E-Commerce Purchases
                                    </h2>
                                </div>
                                <p style={{ paddingLeft: '1.25rem' }}>
                                    We sell premium imitation jewellery online. We make every effort to display the colors, dimensions, and craftsmanship of our products as accurately as possible. Placing an order constitutes an offer to purchase, subject to stock availability and payment validation.
                                </p>
                            </section>

                            <hr style={{ border: 'none', borderTop: '1px dashed #E8E4DE' }} />

                            {/* Payments */}
                            <section>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#C8A24F' }} />
                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                        3. Payments & Order Verification
                                    </h2>
                                </div>
                                <p style={{ paddingLeft: '1.25rem' }}>
                                    Orders require full payment up front via verified payment methods (including UPI / GPay / QR Code or direct bank transfer). Orders are processed and confirmed after payment verification has been reviewed and approved by the admin.
                                </p>
                            </section>

                            <hr style={{ border: 'none', borderTop: '1px dashed #E8E4DE' }} />

                            {/* Limitation of Liability */}
                            <section>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#C8A24F' }} />
                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                        4. Limitation of Liability
                                    </h2>
                                </div>
                                <p style={{ paddingLeft: '1.25rem' }}>
                                    Under no circumstances shall Moonbuy or ARYA N M be liable for direct, indirect, incidental, or consequential damages resulting from your use of the products, delivery delays by third-party courier services, or reliance on information presented within the website.
                                </p>
                            </section>
                        </div>
                    </div>

                    {/* Assistance Box */}
                    <div style={{
                        marginTop: '3rem',
                        backgroundColor: 'var(--color-primary)',
                        color: 'white',
                        padding: '2.5rem',
                        borderRadius: '1.25rem',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        gap: '1.25rem'
                    }}>
                        <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.8rem', fontWeight: 400, color: '#FAF9F7' }}>
                            Questions About Our Terms?
                        </h3>
                        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.875rem', color: '#B0A8A0', maxWidth: '540px' }}>
                            If you have any questions or require clarification regarding our terms and policies, please reach out to us.
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center', marginTop: '0.5rem' }}>
                            <a
                                href={`https://wa.me/${BRAND.whatsapp}?text=Hi%20Shine%20Heaven,%20I%20have%20a%20question%20regarding%20the%20terms%20and%20conditions`}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.85rem 1.75rem',
                                    backgroundColor: '#C8A24F',
                                    color: 'white',
                                    textDecoration: 'none',
                                    borderRadius: '9999px',
                                    fontFamily: 'Poppins, sans-serif',
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    transition: 'transform 0.2s, background-color 0.2s'
                                }}
                            >
                                <MessageCircle size={18} />
                                WhatsApp Support
                            </a>
                            <a
                                href={`mailto:${BRAND.email}?subject=Terms%20Query`}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.85rem 1.75rem',
                                    border: '1px solid rgba(200, 162, 79, 0.4)',
                                    color: '#FAF9F7',
                                    textDecoration: 'none',
                                    borderRadius: '9999px',
                                    fontFamily: 'Poppins, sans-serif',
                                    fontSize: '0.85rem',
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

