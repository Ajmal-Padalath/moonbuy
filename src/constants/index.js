// ============================================
// BRAND CONSTANTS
// ============================================
export const BRAND = {
    name: 'ITHAL',
    tagline: 'Everyday Elegance',
    fullName: 'ITHAL',
    managedBy: 'ARYA N M',
    description: 'Premium Imitation Jewellery & Luxury Fashion Accessories',
    email: 'ithal.shoponline@gmail.com',
    phone: '+91 85476 71278',
    whatsapp: '918547671278',
    instagram: '@the.ithal',
    instagramUrl: 'https://www.instagram.com/the.ithal/',
    address: 'India',
};
// ============================================
// NAVIGATION
// ============================================
export const NAV_LINKS = [
    { label: 'Home', href: '/' },
    { label: 'Collections', href: '/collections' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
];
// ============================================
// PRODUCT CATEGORIES
// ============================================
export const CATEGORIES = [
    { id: 'necklaces', label: 'Necklaces', icon: '✦' },
    { id: 'earrings', label: 'Earrings', icon: '✦' },
    { id: 'bracelets', label: 'Bracelets', icon: '✦' },
    { id: 'rings', label: 'Rings', icon: '✦' },
    { id: 'anklets', label: 'Anklets', icon: '✦' },
    { id: 'gift-sets', label: 'Gift Sets', icon: '✦' },
];
// ============================================
// PAGINATION
// ============================================
export const PAGE_SIZE = 12;
// ============================================
// ORDER STATUS
// ============================================
export const ORDER_STATUS = {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    PROCESSING: 'processing',
    SHIPPED: 'shipped',
    DELIVERED: 'delivered',
    CANCELLED: 'cancelled',
    REFUNDED: 'refunded',
};
// ============================================
// UPI & PHONEPE PAYMENT CONFIGURATION
// ============================================
export const UPI_CONFIG = {
    // 1. Enter your actual GPay / PhonePe / Paytm / BHIM UPI ID here:
    upiId: 'aryaasokan901@oksbi',
    payeeName: 'ITHAL',

    // 2. To show your actual QR Code image:
    // Save your GPay QR image in the "public" folder (e.g. public/gpay-qr.png)
    // and set qrCodeImage: '/gpay-qr.png'
    qrCodeImage: '/gpay-qr.png',
};

export const PHONEPE_CONFIG = {
    clientId: 'SU2608201758067648753869',
    clientVersion: 1,
    clientSecret: '38f85c24-472a-492c-8dc4-cc6259a8f7af',
    index: 1,
    merchantId: 'SU2608201758067648753869',
    saltKey: '38f85c24-472a-492c-8dc4-cc6259a8f7af',
    saltIndex: 1,
    hostUrl: 'https://api.phonepe.com/apis/hermes',
};

export const PAYMENT_METHODS = [
    { id: 'phonepe', label: 'PhonePe Gateway', icon: 'phonepe' },
    { id: 'upi', label: 'UPI / QR Code', icon: 'qr_code' },
    { id: 'googlepay', label: 'Google Pay', icon: 'gpay' },
    { id: 'paytm', label: 'Paytm', icon: 'paytm' },
];
// ============================================
// ROUTES
// ============================================
export const ROUTES = {
    HOME: '/',
    COLLECTIONS: '/collections',
    CATEGORY: '/category/:slug',
    PRODUCT: '/product/:slug',
    ABOUT: '/about',
    CONTACT: '/contact',
    PRIVACY: '/privacy-policy',
    REFUND: '/refund-policy',
    SHIPPING: '/shipping-policy',
    TERMS: '/terms-conditions',
    CHECKOUT: '/checkout',
    ORDER_SUCCESS: '/order-success',
    ADMIN: '/admin',
    ADMIN_LOGIN: '/admin/login',
    ADMIN_DASHBOARD: '/admin/dashboard',
    ADMIN_PRODUCTS: '/admin/products',
    ADMIN_CATEGORIES: '/admin/categories',
    ADMIN_SHIPPING: '/admin/shipping',
    ADMIN_ORDERS: '/admin/orders',
    ADMIN_BANNERS: '/admin/banners',
    ADMIN_SETTINGS: '/admin/settings',
};
// ============================================
// SOCIAL PROOF
// ============================================
export const TESTIMONIALS = [
    {
        id: 1,
        name: 'Priya Sharma',
        location: 'Mumbai',
        rating: 5,
        review: 'Absolutely stunning quality! The necklace set I ordered exceeded all my expectations. It looks exactly like real gold jewellery. Will definitely order again!',
        avatar: null,
        product: 'Pearl Elegance Necklace Set',
    },
    {
        id: 2,
        name: 'Ananya Patel',
        location: 'Ahmedabad',
        rating: 5,
        review: 'The packaging was so luxurious. Perfect gift for my mother\'s birthday. The earrings are breathtaking. ITHAL truly lives up to its name!',
        avatar: null,
        product: 'Golden Drop Earrings',
    },
    {
        id: 3,
        name: 'Kavya Reddy',
        location: 'Hyderabad',
        rating: 5,
        review: 'Premium quality at such an affordable price. I\'ve received so many compliments wearing these bracelets. Worth every rupee!',
        avatar: null,
        product: 'Crystal Charm Bracelet',
    },
];
// ============================================
// WHY CHOOSE US
// ============================================
export const FEATURES = [
    {
        icon: 'diamond',
        title: 'Premium Quality',
        description: 'Crafted with finest materials to mirror the elegance of real jewellery.',
    },
    {
        icon: 'package',
        title: 'Luxury Packaging',
        description: 'Every order arrives in a beautiful gift box, perfect for any occasion.',
    },
    {
        icon: 'shield',
        title: 'Quality Assured',
        description: 'Each piece is carefully inspected before dispatch.',
    },
    {
        icon: 'truck',
        title: 'Fast Delivery',
        description: 'Swift and secure delivery across India within 5-7 business days.',
    },
    {
        icon: 'rotate-ccw',
        title: 'Easy Returns',
        description: '7-day hassle-free return policy for your peace of mind.',
    },
    {
        icon: 'headphones',
        title: '24/7 Support',
        description: 'Dedicated customer support via WhatsApp and email.',
    },
];
