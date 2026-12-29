import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}
export function formatPrice(price, currency = 'INR') {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(price);
}
export function formatDate(date) {
    return new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(date));
}
export function slugify(text) {
    return text
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}
export function truncate(text, maxLength) {
    if (text.length <= maxLength)
        return text;
    return text.slice(0, maxLength) + '...';
}
export function calculateDiscount(original, offer) {
    return Math.round(((original - offer) / original) * 100);
}
const STATIC_SEED_IMAGES = new Set([
    '/product-necklace.png',
    '/product-ring.png',
    '/product-bracelet.png',
    '/product-earrings.png',
    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1630019852942-f89202989a59?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=600&auto=format&fit=crop&q=80',
]);

export function getImageUrl(path, defaultFolder = '') {
    if (!path || typeof path !== 'string')
        return '';
    const trimmed = path.trim();
    if (!trimmed || STATIC_SEED_IMAGES.has(trimmed))
        return '';
    if (trimmed.startsWith('http') || trimmed.startsWith('/') || trimmed.startsWith('blob:') || trimmed.startsWith('data:'))
        return trimmed;
    const r2Base = (import.meta.env.VITE_R2_PUBLIC_URL || 'https://pub-b0e94f98a59b40b98acecdf8633e7b5e.r2.dev').replace(/\/+$/, '');
    const cleanPath = trimmed.replace(/^\/+/, '');
    if (defaultFolder && !cleanPath.includes('/')) {
        return `${r2Base}/${defaultFolder}/${encodeURI(cleanPath)}`;
    }
    return `${r2Base}/${encodeURI(cleanPath)}`;
}

/**
 * Resolve the primary display image URL for a product object (supports both DB string arrays and legacy image objects).
 */
export function getProductPrimaryImage(product) {
    if (!product) return '';
    const mainImg = typeof product.image === 'string' ? getImageUrl(product.image, 'products') : '';
    if (mainImg) return mainImg;
    const imgs = product.images;
    if (Array.isArray(imgs) && imgs.length > 0) {
        const primaryObj = imgs.find(img => typeof img === 'object' && img !== null && img.is_primary)?.url;
        const first = typeof imgs[0] === 'string' ? imgs[0] : imgs[0]?.url;
        return getImageUrl(primaryObj || first || '', 'products');
    }
    return '';
}

/**
 * Extract digits and return the core 10-digit Indian phone number (when >= 10 digits).
 */
export function normalizePhone(phone) {
    if (!phone) return '';
    const digits = String(phone).replace(/\D/g, '');
    if (digits.length >= 10) {
        return digits.slice(-10);
    }
    return digits;
}

/**
 * Format a phone number for wa.me links (defaults 10-digit numbers to India +91).
 */
export function formatWhatsAppPhone(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.length === 10) return `91${digits}`;
    if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
    return digits;
}

const STATUS_WHATSAPP_MESSAGES = {
    pending: 'has been received and is pending confirmation',
    confirmed: 'has been *confirmed*! Thank you for shopping with Moonbuy',
    packed: 'has been *packed* with care and is ready for dispatch',
    processing: 'is currently being *packed & prepared*',
    dispatched: 'has been *dispatched* and is on its way to you',
    shipped: 'has been *shipped* and is on its way to you',
    delivered: 'has been *delivered*. We hope you love your Moonbuy jewellery!',
    cancelled: 'has been *cancelled*. Please reach out if you have any questions',
};

/**
 * Build a customer-facing WhatsApp notification URL with order details and current status.
 */
export function buildOrderWhatsAppUrl(order, statusOverride) {
    if (!order?.customer_phone) return '';
    const waPhone = formatWhatsAppPhone(order.customer_phone);
    if (!waPhone) return '';

    const status = (statusOverride || order.order_status || 'pending').toLowerCase();
    const statusText = STATUS_WHATSAPP_MESSAGES[status] || `status is now *${status}*`;
    const items = Array.isArray(order.order_items) ? order.order_items : (Array.isArray(order.items) ? order.items : []);
    const itemsList = items.length > 0
        ? `\n\n*Items:*\n${items.map(it => `• ${it.product_name} (x${it.quantity}) - ${formatPrice(it.total || it.price * it.quantity)}`).join('\n')}`
        : '';

    const shippingAmt = Number(order.shipping_charge) || 0;
    const subtotalAmt = order.subtotal != null ? Number(order.subtotal) : Math.max(0, (Number(order.total) || 0) - shippingAmt);

    const message = [
        `Hi ${order.customer_name || 'there'},`,
        `Your Moonbuy order *#${order.order_number}* ${statusText}.`,
        itemsList,
        `\n*Product Subtotal:* ${formatPrice(subtotalAmt)}`,
        `*Shipping Charge:* ${shippingAmt === 0 ? `Free (${formatPrice(0)})` : formatPrice(shippingAmt)}`,
        `*Grand Total:* ${formatPrice(order.total || 0)}`,
        order.customer_address ? `*Delivery Address:* ${order.customer_address}${order.city ? `, ${order.city}` : ''}` : '',
        `\nThank you for choosing *Moonbuy – Everyday Elegance* ✨`,
    ]
        .filter(Boolean)
        .join('\n');

    return `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
}
export function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
export function debounce(fn, delay) {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn(...args), delay);
    };
}
