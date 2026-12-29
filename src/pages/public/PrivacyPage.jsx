import SEOHead from '@/components/common/SEOHead';
import { BRAND } from '@/constants';
export default function PrivacyPage() {
    return (<>
      <SEOHead title="Privacy Policy – Moonbuy" description="Privacy policy page detailing how we protect and manage your personal data."/>
      <div style={{ backgroundColor: '#FAF9F7', minHeight: '100vh', padding: '4rem 0' }}>
        <div className="container-luxury" style={{ maxWidth: '800px', backgroundColor: 'white', padding: '3rem', borderRadius: '1rem', border: '1px solid #E8E4DE' }}>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.5rem', fontWeight: 400, marginBottom: '0.5rem' }}>Privacy Policy</h1>
          <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', color: '#888888', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '2rem' }}>Last updated: July 20, 2026</p>
          <div className="gold-line-left" style={{ marginBottom: '2.5rem' }}/>

          <div style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', color: '#555555', lineHeight: 1.8, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <p>
              Welcome to Moonbuy. We value your privacy and are committed to protecting your personal information. This Privacy Policy describes how we collect, use, and process your data when you visit or purchase from our website.
            </p>

            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 500, color: 'var(--color-primary)', marginTop: '1rem' }}>1. Information We Collect</h2>
            <p>
              When you make a purchase or attempt to place an order through the Site, we collect certain information from you, including your name, billing address, shipping address, payment details, email address, and phone number.
            </p>

            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 500, color: 'var(--color-primary)', marginTop: '1rem' }}>2. How We Use Your Information</h2>
            <p>
              We use the order information that we collect generally to fulfill any orders placed through the website (including processing your payment information, arranging for shipping, and providing you with invoices and/or order confirmations). Additionally, we use this information to communicate with you and screen our orders for potential risk or fraud.
            </p>

            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 500, color: 'var(--color-primary)', marginTop: '1rem' }}>3. Data Security</h2>
            <p>
              We take appropriate security measures to safeguard your personal data against unauthorized access, loss, or alteration. Order detail submissions and UPI payment transaction verification details are processed securely.
            </p>

            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 500, color: 'var(--color-primary)', marginTop: '1rem' }}>4. Contact Us</h2>
            <p>
              For more information about our privacy practices, or if you have questions, please contact us by e-mail at{' '}
              <a href={`mailto:${BRAND.email}`} style={{ color: '#C8A24F', textDecoration: 'underline' }}>{BRAND.email}</a>
              {' '}or via WhatsApp.
            </p>
          </div>
        </div>
      </div>
    </>);
}
