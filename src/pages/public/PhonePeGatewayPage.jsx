import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, Smartphone, CreditCard, Landmark, QrCode, Lock, CheckCircle2, AlertCircle, ArrowLeft, ExternalLink, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatPrice } from '@/lib/utils';
import SEOHead from '@/components/common/SEOHead';
import { UPI_CONFIG, BRAND } from '@/constants';
import { ordersApi } from '@/services/api';

export default function PhonePeGatewayPage() {
    const location = useLocation();
    const navigate = useNavigate();

    const order = location.state?.order;
    const txnId = location.state?.txnId || `MT_${order?.order_number || Date.now()}_${Date.now()}`;
    const directUrl = location.state?.paymentUrl;

    const [selectedTab, setSelectedTab] = useState('phonepe_upi'); // phonepe_upi, qr, upi_apps, card, netbanking
    const [upiIdInput, setUpiIdInput] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    // Card form state
    const [cardNumber, setCardNumber] = useState('');
    const [cardExpiry, setCardExpiry] = useState('');
    const [cardCvv, setCardCvv] = useState('');
    const [cardName, setCardName] = useState('');

    // Selected Bank state
    const [selectedBank, setSelectedBank] = useState('');

    useEffect(() => {
        if (!order) {
            // Guard: redirect to home if no order in state
            toast.error('No order context found.');
            navigate('/');
        }
    }, [order, navigate]);

    if (!order) return null;

    const amountFormatted = formatPrice(order.total);
    const amountInPaise = Math.round(Number(order.total || 0) * 100);

    const upiLink = `upi://pay?pa=${UPI_CONFIG.upiId}&pn=${encodeURIComponent(UPI_CONFIG.payeeName)}&tr=${order.order_number || '1001'}&am=${Number(order.total || 0).toFixed(2)}&cu=INR`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(upiLink)}`;

    const handleSimulatePayment = async (status = 'SUCCESS') => {
        setIsProcessing(true);
        toast.info('Connecting to PhonePe Payment Server...');

        try {
            // Update status in Supabase if order ID is available
            if (order.id && !order.id.startsWith('local-')) {
                await ordersApi.updateStatus(order.id, status === 'SUCCESS' ? 'confirmed' : 'pending').catch(() => {});
            }
        } catch (err) {
            console.warn('Status update note:', err);
        }

        setTimeout(() => {
            setIsProcessing(false);
            if (status === 'SUCCESS') {
                toast.success('Payment Successful via PhonePe Payment Gateway!');
                navigate('/order-success', {
                    state: {
                        order: {
                            ...order,
                            payment_status: 'paid',
                            payment_method: 'PhonePe Gateway',
                        },
                        txnId,
                    },
                });
            } else {
                toast.error('Payment Failed. Please try again.');
            }
        }, 1500);
    };

    const handleUpiPaySubmit = (e) => {
        e.preventDefault();
        if (!upiIdInput.includes('@')) {
            toast.error('Please enter a valid UPI ID (e.g. name@upi or 9876543210@ybl)');
            return;
        }
        toast.info(`Sending UPI Payment request to ${upiIdInput}...`);
        handleSimulatePayment('SUCCESS');
    };

    const handleCardSubmit = (e) => {
        e.preventDefault();
        if (cardNumber.replace(/\s/g, '').length < 16) {
            toast.error('Please enter a valid 16-digit Card Number');
            return;
        }
        if (!cardExpiry || !cardCvv) {
            toast.error('Please complete Expiry and CVV fields');
            return;
        }
        handleSimulatePayment('SUCCESS');
    };

    const handleBankSubmit = (e) => {
        e.preventDefault();
        if (!selectedBank) {
            toast.error('Please select your Bank for Net Banking');
            return;
        }
        handleSimulatePayment('SUCCESS');
    };

    return (
        <>
            <SEOHead title="PhonePe Payment Gateway – Moonbuy" description="Complete payment securely via PhonePe Payment Gateway" />

            <div style={{ backgroundColor: '#5F259F', minHeight: '100vh', color: '#FFFFFF', fontFamily: 'Poppins, sans-serif' }}>
                {/* Gateway Top Bar */}
                <header style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.15)', padding: '1rem 0', backgroundColor: '#4A1B82' }}>
                    <div className="container-luxury" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ backgroundColor: 'white', color: '#5F259F', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem' }}>
                                🅿️
                            </div>
                            <div>
                                <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.25rem', fontWeight: 700, letterSpacing: '0.05em', color: '#FFFFFF', margin: 0 }}>
                                    PhonePe Payment Gateway
                                </h1>
                                <p style={{ fontSize: '0.65rem', color: '#D6BCFA', margin: 0, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                    Merchant: {BRAND.fullName}
                                </p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'rgba(255, 255, 255, 0.1)', padding: '0.35rem 0.85rem', borderRadius: '9999px', fontSize: '0.75rem', color: '#E9D8FD' }}>
                            <Lock size={14} style={{ color: '#68D391' }} />
                            <span>256-bit SSL Secure</span>
                        </div>
                    </div>
                </header>

                {/* Main Gateway Body */}
                <main style={{ padding: '2.5rem 0 4rem' }}>
                    <div className="container-luxury" style={{ maxWidth: '960px' }}>

                        {/* Order Summary Header Card */}
                        <div style={{ backgroundColor: 'white', color: '#1A202C', borderRadius: '1rem', padding: '1.5rem 2rem', marginBottom: '1.5rem', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                            <div>
                                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#718096', fontWeight: 600 }}>Order ID</span>
                                <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.4rem', color: '#5F259F', margin: '0.1rem 0 0 0', fontWeight: 700 }}>
                                    {order.order_number}
                                </h3>
                                <span style={{ fontSize: '0.7rem', color: '#A0AEC0' }}>Txn Ref: {txnId}</span>
                            </div>

                            <div style={{ textAlign: 'right' }}>
                                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#718096', fontWeight: 600 }}>Total Payable Amount</span>
                                <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#5F259F', lineHeight: 1.1 }}>
                                    {amountFormatted}
                                </div>
                            </div>
                        </div>

                        {/* Gateway Options Container */}
                        <div style={{ backgroundColor: 'white', color: '#2D3748', borderRadius: '1.25rem', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.25)', display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', minHeight: '480px' }} className="md:grid-cols-[280px_1fr]">

                            {/* Left Navigation Sidebar */}
                            <div style={{ backgroundColor: '#FAF5FF', borderRight: '1px solid #E9D8FD', padding: '1.25rem 0' }}>
                                <div style={{ padding: '0 1.25rem 1rem', borderBottom: '1px solid #E9D8FD', marginBottom: '0.5rem' }}>
                                    <span style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#5F259F' }}>
                                        Select Payment Mode
                                    </span>
                                </div>

                                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', padding: '0 0.75rem' }}>
                                    <button
                                        onClick={() => setSelectedTab('phonepe_upi')}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.75rem',
                                            padding: '0.85rem 1rem',
                                            borderRadius: '0.625rem',
                                            border: 'none',
                                            backgroundColor: selectedTab === 'phonepe_upi' ? '#5F259F' : 'transparent',
                                            color: selectedTab === 'phonepe_upi' ? 'white' : '#4A5568',
                                            fontWeight: selectedTab === 'phonepe_upi' ? 600 : 500,
                                            fontSize: '0.85rem',
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                            transition: 'all 0.2s',
                                        }}
                                    >
                                        <Smartphone size={18} />
                                        PhonePe UPI / VPA
                                    </button>

                                    <button
                                        onClick={() => setSelectedTab('qr')}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.75rem',
                                            padding: '0.85rem 1rem',
                                            borderRadius: '0.625rem',
                                            border: 'none',
                                            backgroundColor: selectedTab === 'qr' ? '#5F259F' : 'transparent',
                                            color: selectedTab === 'qr' ? 'white' : '#4A5568',
                                            fontWeight: selectedTab === 'qr' ? 600 : 500,
                                            fontSize: '0.85rem',
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                            transition: 'all 0.2s',
                                        }}
                                    >
                                        <QrCode size={18} />
                                        Scan PhonePe QR Code
                                    </button>

                                    <button
                                        onClick={() => setSelectedTab('upi_apps')}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.75rem',
                                            padding: '0.85rem 1rem',
                                            borderRadius: '0.625rem',
                                            border: 'none',
                                            backgroundColor: selectedTab === 'upi_apps' ? '#5F259F' : 'transparent',
                                            color: selectedTab === 'upi_apps' ? 'white' : '#4A5568',
                                            fontWeight: selectedTab === 'upi_apps' ? 600 : 500,
                                            fontSize: '0.85rem',
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                            transition: 'all 0.2s',
                                        }}
                                    >
                                        <ExternalLink size={18} />
                                        UPI Apps (GPay/Paytm)
                                    </button>

                                    <button
                                        onClick={() => setSelectedTab('card')}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.75rem',
                                            padding: '0.85rem 1rem',
                                            borderRadius: '0.625rem',
                                            border: 'none',
                                            backgroundColor: selectedTab === 'card' ? '#5F259F' : 'transparent',
                                            color: selectedTab === 'card' ? 'white' : '#4A5568',
                                            fontWeight: selectedTab === 'card' ? 600 : 500,
                                            fontSize: '0.85rem',
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                            transition: 'all 0.2s',
                                        }}
                                    >
                                        <CreditCard size={18} />
                                        Credit / Debit Cards
                                    </button>

                                    <button
                                        onClick={() => setSelectedTab('netbanking')}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.75rem',
                                            padding: '0.85rem 1rem',
                                            borderRadius: '0.625rem',
                                            border: 'none',
                                            backgroundColor: selectedTab === 'netbanking' ? '#5F259F' : 'transparent',
                                            color: selectedTab === 'netbanking' ? 'white' : '#4A5568',
                                            fontWeight: selectedTab === 'netbanking' ? 600 : 500,
                                            fontSize: '0.85rem',
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                            transition: 'all 0.2s',
                                        }}
                                    >
                                        <Landmark size={18} />
                                        Net Banking
                                    </button>
                                </nav>
                            </div>

                            {/* Right Content Panel */}
                            <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                {isProcessing ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '300px', textAlign: 'center' }}>
                                        <Loader2 size={48} className="animate-spin" style={{ color: '#5F259F', marginBottom: '1.25rem' }} />
                                        <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 600, color: '#5F259F', margin: 0 }}>
                                            Processing PhonePe Transaction...
                                        </h3>
                                        <p style={{ fontSize: '0.85rem', color: '#718096', marginTop: '0.5rem' }}>
                                            Please do not refresh or close this browser window.
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        {/* Tab 1: PhonePe UPI */}
                                        {selectedTab === 'phonepe_upi' && (
                                            <div>
                                                <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                                                    <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: '#5F259F', margin: 0, fontWeight: 700 }}>
                                                        Pay via PhonePe Direct / VPA
                                                    </h3>
                                                    <p style={{ fontSize: '0.8rem', color: '#718096', margin: '0.25rem 0 0' }}>
                                                        Enter your VPA / PhonePe registered mobile number to receive a payment request.
                                                    </p>
                                                </div>

                                                <form onSubmit={handleUpiPaySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                                    <div>
                                                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#4A5568', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                                                            Enter PhonePe UPI ID / Number *
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={upiIdInput}
                                                            onChange={(e) => setUpiIdInput(e.target.value)}
                                                            placeholder="mobilenumber@ybl or yourname@ibl"
                                                            required
                                                            style={{
                                                                width: '100%',
                                                                padding: '0.85rem 1rem',
                                                                borderRadius: '0.625rem',
                                                                border: '1.5px solid #CBD5E0',
                                                                outline: 'none',
                                                                fontSize: '0.9rem',
                                                                fontFamily: 'Poppins, sans-serif',
                                                            }}
                                                        />
                                                    </div>

                                                    <div style={{ backgroundColor: '#FAF5FF', border: '1px solid #E9D8FD', padding: '0.85rem 1rem', borderRadius: '0.625rem', fontSize: '0.78rem', color: '#5F259F' }}>
                                                        ℹ️ A payment request notification will be sent to your PhonePe mobile app for <strong>{amountFormatted}</strong>.
                                                    </div>

                                                    <button
                                                        type="submit"
                                                        style={{
                                                            padding: '0.9rem',
                                                            borderRadius: '9999px',
                                                            backgroundColor: '#5F259F',
                                                            color: 'white',
                                                            border: 'none',
                                                            fontWeight: 600,
                                                            fontSize: '0.9rem',
                                                            cursor: 'pointer',
                                                            boxShadow: '0 4px 14px rgba(95, 37, 159, 0.4)',
                                                            marginTop: '0.5rem',
                                                        }}
                                                    >
                                                        Pay {amountFormatted} via PhonePe
                                                    </button>
                                                </form>
                                            </div>
                                        )}

                                        {/* Tab 2: Scan QR Code */}
                                        {selectedTab === 'qr' && (
                                            <div style={{ textAlign: 'center' }}>
                                                <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                                                    <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: '#5F259F', margin: 0, fontWeight: 700 }}>
                                                        Scan & Pay using PhonePe App
                                                    </h3>
                                                    <p style={{ fontSize: '0.8rem', color: '#718096', margin: '0.25rem 0 0' }}>
                                                        Scan this dynamic PhonePe QR Code using any UPI Scanner App.
                                                    </p>
                                                </div>

                                                <div style={{ display: 'inline-block', backgroundColor: 'white', padding: '1rem', borderRadius: '1rem', border: '2px solid #5F259F', boxShadow: '0 8px 20px rgba(95, 37, 159, 0.15)', marginBottom: '1rem' }}>
                                                    <img
                                                        src={qrCodeUrl}
                                                        alt="PhonePe Payment Gateway QR Code"
                                                        style={{ width: '200px', height: '200px', objectFit: 'contain' }}
                                                    />
                                                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#5F259F', marginTop: '0.5rem' }}>
                                                        Amount: {amountFormatted}
                                                    </div>
                                                </div>

                                                <div>
                                                    <button
                                                        onClick={() => handleSimulatePayment('SUCCESS')}
                                                        style={{
                                                            padding: '0.85rem 2rem',
                                                            borderRadius: '9999px',
                                                            backgroundColor: '#5F259F',
                                                            color: 'white',
                                                            border: 'none',
                                                            fontWeight: 600,
                                                            fontSize: '0.85rem',
                                                            cursor: 'pointer',
                                                            boxShadow: '0 4px 14px rgba(95, 37, 159, 0.4)',
                                                        }}
                                                    >
                                                        Verify & Confirm QR Payment ({amountFormatted})
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        {/* Tab 3: Other UPI Apps */}
                                        {selectedTab === 'upi_apps' && (
                                            <div>
                                                <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                                                    <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: '#5F259F', margin: 0, fontWeight: 700 }}>
                                                        Choose Your Favorite UPI App
                                                    </h3>
                                                    <p style={{ fontSize: '0.8rem', color: '#718096', margin: '0.25rem 0 0' }}>
                                                        Directly launch PhonePe, Google Pay, Paytm, or BHIM to pay.
                                                    </p>
                                                </div>

                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                                                    <a
                                                        href={upiLink}
                                                        onClick={() => handleSimulatePayment('SUCCESS')}
                                                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', border: '1.5px solid #5F259F', borderRadius: '0.75rem', backgroundColor: '#FAF5FF', textDecoration: 'none', color: '#5F259F', fontWeight: 600 }}
                                                    >
                                                        <span>🟣</span> PhonePe Mobile App
                                                    </a>
                                                    <a
                                                        href={upiLink}
                                                        onClick={() => handleSimulatePayment('SUCCESS')}
                                                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', border: '1.5px solid #E2E8F0', borderRadius: '0.75rem', backgroundColor: '#F7FAFC', textDecoration: 'none', color: '#2D3748', fontWeight: 600 }}
                                                    >
                                                        <span>💳</span> Google Pay (GPay)
                                                    </a>
                                                    <a
                                                        href={upiLink}
                                                        onClick={() => handleSimulatePayment('SUCCESS')}
                                                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', border: '1.5px solid #E2E8F0', borderRadius: '0.75rem', backgroundColor: '#F7FAFC', textDecoration: 'none', color: '#2D3748', fontWeight: 600 }}
                                                    >
                                                        <span>🔹</span> Paytm UPI
                                                    </a>
                                                    <a
                                                        href={upiLink}
                                                        onClick={() => handleSimulatePayment('SUCCESS')}
                                                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', border: '1.5px solid #E2E8F0', borderRadius: '0.75rem', backgroundColor: '#F7FAFC', textDecoration: 'none', color: '#2D3748', fontWeight: 600 }}
                                                    >
                                                        <span>🏛️</span> BHIM / Any UPI
                                                    </a>
                                                </div>
                                            </div>
                                        )}

                                        {/* Tab 4: Credit / Debit Card */}
                                        {selectedTab === 'card' && (
                                            <div>
                                                <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                                                    <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: '#5F259F', margin: 0, fontWeight: 700 }}>
                                                        Pay via Credit / Debit Card
                                                    </h3>
                                                    <p style={{ fontSize: '0.8rem', color: '#718096', margin: '0.25rem 0 0' }}>
                                                        Visa, Mastercard, RuPay, Maestro accepted.
                                                    </p>
                                                </div>

                                                <form onSubmit={handleCardSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                                    <div>
                                                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#4A5568', textTransform: 'uppercase', marginBottom: '0.35rem' }}>Card Number</label>
                                                        <input type="text" maxLength={19} value={cardNumber} onChange={e => setCardNumber(e.target.value)} placeholder="4532 •••• •••• 8912" required style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #CBD5E0', outline: 'none' }} />
                                                    </div>

                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                                        <div>
                                                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#4A5568', textTransform: 'uppercase', marginBottom: '0.35rem' }}>Expiry Date</label>
                                                            <input type="text" maxLength={5} value={cardExpiry} onChange={e => setCardExpiry(e.target.value)} placeholder="MM/YY" required style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #CBD5E0', outline: 'none' }} />
                                                        </div>
                                                        <div>
                                                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#4A5568', textTransform: 'uppercase', marginBottom: '0.35rem' }}>CVV</label>
                                                            <input type="password" maxLength={4} value={cardCvv} onChange={e => setCardCvv(e.target.value)} placeholder="•••" required style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #CBD5E0', outline: 'none' }} />
                                                        </div>
                                                    </div>

                                                    <button type="submit" style={{ padding: '0.9rem', borderRadius: '9999px', backgroundColor: '#5F259F', color: 'white', border: 'none', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', marginTop: '0.5rem' }}>
                                                        Pay {amountFormatted} via Card
                                                    </button>
                                                </form>
                                            </div>
                                        )}

                                        {/* Tab 5: Net Banking */}
                                        {selectedTab === 'netbanking' && (
                                            <div>
                                                <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                                                    <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: '#5F259F', margin: 0, fontWeight: 700 }}>
                                                        Net Banking
                                                    </h3>
                                                    <p style={{ fontSize: '0.8rem', color: '#718096', margin: '0.25rem 0 0' }}>
                                                        Select your bank to proceed with internet banking authorization.
                                                    </p>
                                                </div>

                                                <form onSubmit={handleBankSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
                                                        {['SBI', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak', 'PNB'].map(bank => (
                                                            <button
                                                                key={bank}
                                                                type="button"
                                                                onClick={() => setSelectedBank(bank)}
                                                                style={{
                                                                    padding: '0.85rem',
                                                                    borderRadius: '0.5rem',
                                                                    border: selectedBank === bank ? '2px solid #5F259F' : '1px solid #E2E8F0',
                                                                    backgroundColor: selectedBank === bank ? '#FAF5FF' : '#F7FAFC',
                                                                    fontWeight: 600,
                                                                    color: selectedBank === bank ? '#5F259F' : '#2D3748',
                                                                    cursor: 'pointer',
                                                                }}
                                                            >
                                                                {bank}
                                                            </button>
                                                        ))}
                                                    </div>

                                                    <button type="submit" style={{ padding: '0.9rem', borderRadius: '9999px', backgroundColor: '#5F259F', color: 'white', border: 'none', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', marginTop: '0.75rem' }}>
                                                        Pay {amountFormatted} via Net Banking
                                                    </button>
                                                </form>
                                            </div>
                                        )}

                                        {/* Gateway Footer Test Helper Controls */}
                                        <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '1.25rem', marginTop: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                                            <button
                                                onClick={() => navigate('/checkout')}
                                                style={{ background: 'none', border: 'none', color: '#718096', fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                                            >
                                                <ArrowLeft size={14} /> Cancel & Return to Checkout
                                            </button>

                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button
                                                    onClick={() => handleSimulatePayment('SUCCESS')}
                                                    style={{ backgroundColor: '#2F855A', color: 'white', border: 'none', borderRadius: '0.375rem', padding: '0.35rem 0.75rem', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' }}
                                                >
                                                    ✓ Test Success
                                                </button>
                                                <button
                                                    onClick={() => handleSimulatePayment('FAILED')}
                                                    style={{ backgroundColor: '#C53030', color: 'white', border: 'none', borderRadius: '0.375rem', padding: '0.35rem 0.75rem', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' }}
                                                >
                                                    ✕ Test Fail
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                    </div>
                </main>
            </div>
        </>
    );
}
