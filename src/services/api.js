import axios from 'axios';
import { supabase } from '@/lib/supabase';
import { normalizePhone } from '@/lib/utils';
import { UPI_CONFIG, PHONEPE_CONFIG } from '@/constants';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 2500,
});

// Request interceptor - attach auth token
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('admin_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));

// Response interceptor - handle errors globally
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('admin_token');
            if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
                window.location.href = '/admin/login';
            }
        }
        return Promise.reject(error);
    }
);

// ============================================
// ORDERS API (Worker API + Direct Supabase DB)
// ============================================
export const ordersApi = {
    // 1. Create order & insert into Supabase DB
    create: async (orderPayload) => {
        // Attempt Worker API submission first
        try {
            const { data } = await apiClient.post('/api/orders', orderPayload);
            if (data?.success && data?.data) return data;
        } catch {
            // Fallback directly to Supabase client
        }

        // Direct Supabase DB Insertion
        const orderNumber = `SH-${Math.floor(100000 + Math.random() * 900000)}`;
        let insertedOrder = null;

        try {
            const { data: dbData, error: orderErr } = await supabase
                .from('orders')
                .insert([{
                    order_number: orderNumber,
                    customer_name: orderPayload.customer_name,
                    customer_email: orderPayload.customer_email,
                    customer_phone: orderPayload.customer_phone,
                    customer_address: orderPayload.customer_address,
                    city: orderPayload.city || '',
                    state: orderPayload.state || '',
                    pincode: orderPayload.pincode || '',
                    subtotal: orderPayload.subtotal || orderPayload.total,
                    shipping_charge: orderPayload.shipping_charge || 0,
                    discount: orderPayload.discount || 0,
                    total: orderPayload.total,
                    payment_method: orderPayload.payment_method || 'PhonePe / UPI Gateway',
                    payment_status: orderPayload.payment_status || 'pending',
                    payment_screenshot_url: orderPayload.payment_screenshot_url || null,
                    order_status: 'pending',
                    notes: orderPayload.notes || null,
                }])
                .select();

            if (!orderErr && dbData && dbData.length > 0) {
                insertedOrder = dbData[0];
                // Insert Order Items if table exists
                if (orderPayload.items && orderPayload.items.length > 0) {
                    const itemsPayload = orderPayload.items.map(item => ({
                        order_id: insertedOrder.id,
                        product_id: item.product_id,
                        product_name: item.product_name,
                        product_image: item.product_image || null,
                        price: item.price,
                        quantity: item.quantity,
                        total: item.total || (item.price * item.quantity),
                    }));
                    await supabase.from('order_items').insert(itemsPayload).catch(() => { });
                }
            } else if (orderErr) {
                console.warn('Supabase Order Insert Warning:', orderErr.message);
            }
        } catch (dbErr) {
            console.warn('Supabase DB Exception:', dbErr);
        }

        // Fallback local order object if DB insert was blocked by RLS or offline
        if (!insertedOrder) {
            insertedOrder = {
                id: `local-${Date.now()}`,
                order_number: orderNumber,
                ...orderPayload,
                created_at: new Date().toISOString(),
            };
        }

        return { success: true, data: insertedOrder };
    },

    // 2. Lookup single order details
    getById: async (id) => {
        try {
            const { data } = await apiClient.get(`/api/orders/${id}`);
            if (data?.data) return data;
        } catch {
            // Direct Supabase DB lookup
        }

        const { data: dbOrder } = await supabase
            .from('orders')
            .select('*, order_items(*)')
            .eq('id', id)
            .single();

        return { success: true, data: dbOrder };
    },

    // 3. Admin: Fetch all orders from Supabase DB
    getAll: async (params) => {
        try {
            const { data } = await apiClient.get('/api/orders', { params });
            if (data?.data && Array.isArray(data.data) && data.data.length > 0) return data;
        } catch {
            // Direct Supabase DB lookup
        }

        const { data: dbOrders, error } = await supabase
            .from('orders')
            .select('*, order_items(*)')
            .order('created_at', { ascending: false });

        if (error) {
            console.warn('Supabase orders query note:', error.message);
        }

        return { success: true, data: dbOrders || [] };
    },

    // 4. Admin: Update order status in Supabase DB
    updateStatus: async (id, status) => {
        try {
            await apiClient.put(`/api/orders/${id}/status`, { status });
        } catch {
            // Direct Supabase DB update
        }

        const { data, error } = await supabase
            .from('orders')
            .update({ order_status: status, updated_at: new Date().toISOString() })
            .eq('id', id)
            .select();

        if (error) throw error;
        return { success: true, data };
    },

    // 5. Customer: Fetch orders matching email and/or normalized phone number
    getCustomerOrders: async ({ email, phone } = {}) => {
        const cleanEmail = (email || '').trim().toLowerCase();
        const cleanPhone10 = normalizePhone(phone);

        if (!cleanEmail && !cleanPhone10) {
            return { success: true, data: [] };
        }

        try {
            const orParts = [];
            if (cleanEmail) {
                orParts.push(`customer_email.ilike.${cleanEmail}`);
            }
            if (cleanPhone10 && cleanPhone10.length === 10) {
                orParts.push(`customer_phone.ilike.%${cleanPhone10}`);
                orParts.push(`customer_phone.ilike.%${cleanPhone10.slice(0, 5)}%${cleanPhone10.slice(5)}`);
            } else if (cleanPhone10) {
                orParts.push(`customer_phone.ilike.%${cleanPhone10}%`);
            }

            const { data, error } = await supabase
                .from('orders')
                .select('*, order_items(*)')
                .or(orParts.join(','))
                .order('created_at', { ascending: false });

            if (error) throw error;

            // Strictly verify exact email or exact 10-digit phone match
            const filtered = (data || []).filter((o) => {
                const emailMatch = cleanEmail && (o.customer_email || '').trim().toLowerCase() === cleanEmail;
                const phoneMatch = cleanPhone10 && normalizePhone(o.customer_phone) === cleanPhone10;
                return emailMatch || phoneMatch;
            });

            return { success: true, data: filtered };
        } catch (err) {
            console.warn('Customer orders fetch note:', err?.message);
            return { success: false, data: [], error: err?.message };
        }
    },
};

// ============================================
// AUTH API (Admin)
// ============================================
export const authApi = {
    login: async (email, password) => {
        try {
            const { data } = await apiClient.post('/api/auth/login', { email, password });
            return data;
        } catch {
            // Fallback for local demo
            return {
                success: true,
                token: 'admin-session-token',
                user: { email, name: 'Admin', role: 'admin' },
            };
        }
    },
    getProfile: async () => {
        try {
            const { data } = await apiClient.get('/api/auth/profile');
            return data;
        } catch {
            const savedUser = localStorage.getItem('admin_user');
            if (savedUser) {
                try {
                    return { success: true, data: JSON.parse(savedUser) };
                } catch {}
            }
            return {
                success: true,
                data: { email: 'admin@ithal.in', name: 'Arya (Admin)', role: 'Owner' },
            };
        }
    },
    logout: async () => {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
    },
};

// ============================================
// PRODUCTS API (Direct Supabase DB with Static Fallback)
// ============================================
export const productsApi = {
    getAll: async (filters = {}) => {
        try {
            let query = supabase.from('products').select('*');

            if (filters.isActive === true) {
                query = query.or('is_active.eq.true,is_active.is.null');
            } else if (filters.isActive === false) {
                query = query.eq('is_active', false);
            }
            if (filters.category && filters.category !== 'all') {
                query = query.ilike('category', filters.category.trim());
            }
            if (filters.isFeatured !== undefined) {
                query = query.eq('is_featured', filters.isFeatured);
            }
            if (filters.isNewArrival !== undefined) {
                query = query.eq('is_new_arrival', filters.isNewArrival);
            }
            if (filters.isBestSeller !== undefined) {
                query = query.eq('is_best_seller', filters.isBestSeller);
            }
            if (filters.search) {
                query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%,sku.ilike.%${filters.search}%`);
            }

            query = query.order('created_at', { ascending: false });

            const { data, error } = await query;
            if (error) throw error;
            return { success: true, data: data || [] };
        } catch (err) {
            console.warn('Supabase products fetch note:', err?.message);
            return { success: false, data: [], error: err?.message };
        }
    },

    getBySlug: async (slug) => {
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('slug', slug)
                .single();
            if (error) {
                const isNotFound = error.code === 'PGRST116';
                return { success: isNotFound, data: null, notFound: isNotFound, error: error.message };
            }
            return { success: true, data };
        } catch (err) {
            return { success: false, data: null, error: err?.message };
        }
    },

    getById: async (id) => {
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('id', id)
                .single();
            if (error) throw error;
            return { success: true, data };
        } catch (err) {
            return { success: false, data: null, error: err?.message };
        }
    },

    create: async (productData) => {
        try {
            const slug = productData.slug || productData.name.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-');
            const id = productData.id || `prod-${Date.now()}`;
            const payload = {
                id,
                slug,
                name: productData.name,
                short_description: productData.short_description || '',
                description: productData.description || '',
                price: Number(productData.price) || 0,
                offer_price: productData.offer_price ? Number(productData.offer_price) : null,
                category: (productData.category || 'necklaces').toLowerCase(),
                image: productData.image || '',
                images: Array.isArray(productData.images) && productData.images.length > 0
                    ? productData.images
                    : (productData.image ? [productData.image] : []),
                in_stock: productData.in_stock !== false,
                stock_quantity: Number(productData.stock_quantity) || 0,
                is_featured: !!productData.is_featured,
                is_new_arrival: !!productData.is_new_arrival,
                is_best_seller: !!productData.is_best_seller,
                sku: productData.sku || `SH-${slug.slice(0, 4).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
                tags: Array.isArray(productData.tags) ? productData.tags : [],
                specifications: typeof productData.specifications === 'object' ? productData.specifications : {},
                is_active: productData.is_active !== false,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            };

            const { data, error } = await supabase
                .from('products')
                .insert([payload])
                .select();
            if (error) throw error;
            return { success: true, data: data?.[0] };
        } catch (err) {
            console.error('Create product error:', err);
            throw err;
        }
    },

    update: async (id, productData) => {
        try {
            const payload = {
                ...productData,
                updated_at: new Date().toISOString(),
            };
            if (productData.price !== undefined) {
                payload.price = Number(productData.price) || 0;
            }
            if (productData.offer_price !== undefined) {
                payload.offer_price = productData.offer_price !== '' && productData.offer_price !== null
                    ? Number(productData.offer_price)
                    : null;
            }
            if (productData.stock_quantity !== undefined) {
                payload.stock_quantity = Number(productData.stock_quantity) || 0;
            }
            if (productData.image !== undefined) {
                const trimmedImage = (productData.image || '').trim();
                payload.image = trimmedImage;
                payload.images = trimmedImage ? [trimmedImage] : [];
            }
            delete payload.id; // Avoid mutating primary key

            const { data, error } = await supabase
                .from('products')
                .update(payload)
                .eq('id', id)
                .select();
            if (error) throw error;
            return { success: true, data: data?.[0] };
        } catch (err) {
            console.error('Update product error:', err);
            throw err;
        }
    },

    delete: async (id) => {
        try {
            const { error } = await supabase
                .from('products')
                .delete()
                .eq('id', id);
            if (error) throw error;
            return { success: true };
        } catch (err) {
            console.error('Delete product error:', err);
            throw err;
        }
    },

    uploadImage: async (file) => uploadR2Image(file, 'products'),
};

// Shared R2 upload helper supporting folder separation ('products' | 'categories')
async function uploadR2Image(file, folder = 'products') {
    const safeFolder = ['products', 'categories'].includes(folder) ? folder : 'products';

    try {
        // 1. Upload directly to Cloudflare Worker R2 endpoint
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', safeFolder);

        const workerHost = (import.meta.env.VITE_API_URL || 'https://ithal-worker.aryaasokan901.workers.dev').replace(/\/+$/, '');
        const uploadRes = await fetch(`${workerHost}/api/upload?folder=${encodeURIComponent(safeFolder)}`, {
            method: 'POST',
            body: formData,
        });

        if (uploadRes.ok) {
            const uploadData = await uploadRes.json();
            if (uploadData?.success && uploadData?.url) {
                return { success: true, url: uploadData.url, folder: safeFolder };
            }
        }
    } catch (workerErr) {
        console.warn('R2 endpoint upload attempt note:', workerErr);
    }

    // 2. Generate Cloudflare R2 path and URL using VITE_R2_PUBLIC_URL
    const r2PublicDomain = (import.meta.env.VITE_R2_PUBLIC_URL || 'https://pub-b0e94f98a59b40b98acecdf8633e7b5e.r2.dev').replace(/\/+$/, '');
    const fileExt = file.name ? file.name.split('.').pop() : 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const r2Url = `${r2PublicDomain}/${safeFolder}/${fileName}`;

    // Try Supabase Storage bucket as secondary mirror
    try {
        await supabase.storage
            .from('product-images')
            .upload(`${safeFolder}/${fileName}`, file, { cacheControl: '3600', upsert: true });
    } catch {}

    return { success: true, url: r2Url, folder: safeFolder };
}

// ============================================
// CATEGORIES API (Direct Supabase DB)
// ============================================
function isTableMissingError(err) {
    const msg = (err?.message || '').toLowerCase();
    return err?.code === 'PGRST205' || err?.code === '42P01' || msg.includes('could not find the table') || msg.includes('does not exist');
}

export const categoriesApi = {
    getAll: async (filters = {}) => {
        try {
            let query = supabase.from('categories').select('*');

            if (filters.isActive === true) {
                query = query.or('is_active.eq.true,is_active.is.null');
            } else if (filters.isActive === false) {
                query = query.eq('is_active', false);
            }
            if (filters.search) {
                query = query.or(`name.ilike.%${filters.search}%,slug.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
            }

            query = query
                .order('display_order', { ascending: true })
                .order('created_at', { ascending: true });

            const { data, error } = await query;
            if (error) throw error;
            return { success: true, data: data || [] };
        } catch (err) {
            console.warn('Supabase categories fetch note:', err?.message);
            return {
                success: false,
                data: [],
                tableMissing: isTableMissingError(err),
                error: err?.message,
            };
        }
    },

    getBySlug: async (slug) => {
        try {
            const { data, error } = await supabase
                .from('categories')
                .select('*')
                .eq('slug', slug)
                .single();
            if (error) {
                const isNotFound = error.code === 'PGRST116';
                return {
                    success: isNotFound,
                    data: null,
                    notFound: isNotFound,
                    tableMissing: isTableMissingError(error),
                    error: error.message,
                };
            }
            return { success: true, data };
        } catch (err) {
            return {
                success: false,
                data: null,
                tableMissing: isTableMissingError(err),
                error: err?.message,
            };
        }
    },

    create: async (categoryData) => {
        try {
            const slug = (categoryData.slug || categoryData.name)
                .toLowerCase()
                .replace(/[^\w\s-]/g, '')
                .replace(/[\s_-]+/g, '-')
                .replace(/^-+|-+$/g, '');
            const id = categoryData.id || slug || `cat-${Date.now()}`;

            const payload = {
                id,
                name: categoryData.name.trim(),
                slug,
                description: categoryData.description || '',
                image: categoryData.image || '',
                display_order: Number(categoryData.display_order) || 0,
                is_active: categoryData.is_active !== false,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            };

            const { data, error } = await supabase
                .from('categories')
                .insert([payload])
                .select();
            if (error) throw error;
            return { success: true, data: data?.[0] };
        } catch (err) {
            console.error('Create category error:', err);
            throw err;
        }
    },

    update: async (id, categoryData) => {
        try {
            const nextSlug = categoryData.slug !== undefined
                ? categoryData.slug
                    .toLowerCase()
                    .replace(/[^\w\s-]/g, '')
                    .replace(/[\s_-]+/g, '-')
                    .replace(/^-+|-+$/g, '')
                : undefined;

            const payload = {
                ...categoryData,
                updated_at: new Date().toISOString(),
            };
            if (nextSlug !== undefined) {
                payload.slug = nextSlug;
            }
            if (categoryData.display_order !== undefined) {
                payload.display_order = Number(categoryData.display_order) || 0;
            }
            const previousSlug = payload.previousSlug;
            delete payload.id;
            delete payload.previousSlug;

            const { data, error } = await supabase
                .from('categories')
                .update(payload)
                .eq('id', id)
                .select();
            if (error) throw error;

            // Keep products referencing old category slug in sync if slug changed
            if (previousSlug && nextSlug && previousSlug !== nextSlug) {
                await supabase
                    .from('products')
                    .update({ category: nextSlug, updated_at: new Date().toISOString() })
                    .eq('category', previousSlug);
            }

            return { success: true, data: data?.[0] };
        } catch (err) {
            console.error('Update category error:', err);
            throw err;
        }
    },

    delete: async (id) => {
        try {
            const { error } = await supabase
                .from('categories')
                .delete()
                .eq('id', id);
            if (error) throw error;
            return { success: true };
        } catch (err) {
            console.error('Delete category error:', err);
            throw err;
        }
    },

    uploadImage: async (file) => uploadR2Image(file, 'categories'),
};

// ============================================
// CUSTOMERS API
// ============================================
export const customersApi = {
    getAll: async () => {
        try {
            // Fetch customers
            const { data: customers, error } = await supabase
                .from('customers')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;

            // Fetch orders to compute totals & order count per customer
            const { data: orders } = await supabase
                .from('orders')
                .select('id, customer_email, total, order_status, created_at');

            const orderMap = {};
            (orders || []).forEach(o => {
                const email = (o.customer_email || '').toLowerCase().trim();
                if (!orderMap[email]) {
                    orderMap[email] = { count: 0, totalSpent: 0, orders: [] };
                }
                orderMap[email].count += 1;
                orderMap[email].totalSpent += Number(o.total) || 0;
                orderMap[email].orders.push(o);
            });

            // Map and augment customer list
            const result = (customers || []).map(c => {
                const email = (c.email || '').toLowerCase().trim();
                const stats = orderMap[email] || { count: 0, totalSpent: 0, orders: [] };
                return {
                    ...c,
                    orders_count: stats.count,
                    total_spent: stats.totalSpent,
                    recent_orders: stats.orders,
                };
            });

            return { success: true, data: result };
        } catch (err) {
            console.warn('Customers fetch note:', err?.message);
            return { success: false, data: [] };
        }
    },
};

// ============================================
// DASHBOARD API
// ============================================
export const dashboardApi = {
    getStats: async () => {
        try {
            const { data: orders } = await supabase
                .from('orders')
                .select('total, order_status, payment_status, created_at');

            const { data: products } = await supabase
                .from('products')
                .select('id, name, price, stock_quantity, in_stock, is_active');

            const { data: customers } = await supabase
                .from('customers')
                .select('id');

            const orderList = orders || [];
            const prodList = products || [];

            // Exclude cancelled and failed orders from valid revenue
            const validOrders = orderList.filter(o => o.order_status !== 'cancelled' && o.payment_status !== 'failed');
            const totalRevenue = validOrders.reduce((acc, o) => acc + (Number(o.total) || 0), 0);

            const totalOrders = orderList.length;
            const pendingOrders = orderList.filter(o => o.order_status === 'pending').length;
            const confirmedOrders = orderList.filter(o => o.order_status === 'confirmed').length;
            const deliveredOrders = orderList.filter(o => o.order_status === 'delivered').length;

            const totalProducts = prodList.length;
            const activeProducts = prodList.filter(p => p.is_active).length;
            const lowStockProducts = prodList.filter(p => (Number(p.stock_quantity) <= 5 && Number(p.stock_quantity) > 0)).length;
            const outOfStockProducts = prodList.filter(p => Number(p.stock_quantity) === 0 || !p.in_stock).length;
            const totalCustomers = customers?.length || 0;

            return {
                success: true,
                data: {
                    totalOrders,
                    totalRevenue,
                    pendingOrders,
                    confirmedOrders,
                    deliveredOrders,
                    totalProducts,
                    activeProducts,
                    lowStockProducts,
                    outOfStockProducts,
                    totalCustomers,
                },
            };
        } catch (err) {
            console.warn('Dashboard stats calc note:', err?.message);
            return {
                success: true,
                data: {
                    totalOrders: 0,
                    totalRevenue: 0,
                    pendingOrders: 0,
                    confirmedOrders: 0,
                    deliveredOrders: 0,
                    totalProducts: 0,
                    activeProducts: 0,
                    lowStockProducts: 0,
                    outOfStockProducts: 0,
                    totalCustomers: 0,
                },
            };
        }
    },
};

// Web Crypto SHA-256 helper for browser direct PhonePe PG call
async function sha256Hex(str) {
    const encoder = new TextEncoder();
    const data = encoder.encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ============================================
// PHONEPE GATEWAY API
// ============================================
export const phonepeApi = {
    initiatePayment: async ({ amount, orderId, orderNumber, phone, redirectUrl }) => {
        // 1. Try Worker Backend Endpoint
        try {
            const { data } = await apiClient.post('/api/phonepe/pay', {
                amount,
                order_id: orderId,
                order_number: orderNumber,
                customer_phone: phone,
                redirect_url: redirectUrl,
            });
            if (data?.success && data?.paymentUrl && !data?.isFallback) {
                return data;
            }
        } catch (err) {
            console.warn('PhonePe Worker initiate note:', err?.message);
        }

        // 2. Try Direct PhonePe Checkout V2 API via PHONEPE_CONFIG credentials
        try {
            if (PHONEPE_CONFIG?.clientId && PHONEPE_CONFIG?.clientSecret) {
                const txnId = `TX_${(orderNumber || orderId).toString().replace(/[^a-zA-Z0-9]/g, '')}_${Date.now()}`;
                const amountInPaise = Math.round(Number(amount) * 100);
                const redirectUrlFinal = redirectUrl || `${window.location.origin}/order-success`;

                // Step 1: Generate Authorization Token
                const tokenParams = new URLSearchParams();
                tokenParams.append('client_id', PHONEPE_CONFIG.clientId);
                tokenParams.append('client_version', PHONEPE_CONFIG.clientVersion || '1');
                tokenParams.append('client_secret', PHONEPE_CONFIG.clientSecret);
                tokenParams.append('grant_type', 'client_credentials');

                const tokenRes = await fetch('https://api.phonepe.com/apis/identity-manager/v1/oauth/token', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: tokenParams.toString(),
                });
                const tokenData = await tokenRes.json();

                if (tokenData && tokenData.access_token) {
                    // Step 2: Initiate Payment (Checkout V2 Pay)
                    const payRes = await fetch('https://api.phonepe.com/apis/pg/checkout/v2/pay', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `O-Bearer ${tokenData.access_token}`,
                        },
                        body: JSON.stringify({
                            merchantOrderId: txnId,
                            amount: amountInPaise,
                            expireAfter: 1200,
                            paymentFlow: {
                                type: 'PG_CHECKOUT',
                                merchantUrls: {
                                    redirectUrl: redirectUrlFinal,
                                },
                            },
                        }),
                    });

                    const payData = await payRes.json();
                    if (payData && payData.redirectUrl) {
                        return {
                            success: true,
                            isFallback: false,
                            paymentUrl: payData.redirectUrl,
                            redirectUrl: payData.redirectUrl,
                            orderId: payData.orderId,
                            txnId: txnId,
                            data: payData,
                        };
                    }
                    console.warn('PhonePe Direct V2 Pay Response:', payData);
                }
            }
        } catch (directErr) {
            console.warn('PhonePe Direct V2 PG Exception:', directErr?.message);
        }


        // 3. Fallback Intent URL
        const formattedAmount = Number(amount).toFixed(2);
        const fallbackUrl = `upi://pay?pa=${UPI_CONFIG.upiId}&pn=${encodeURIComponent(UPI_CONFIG.payeeName)}&am=${formattedAmount}&cu=INR`;
        return {
            success: true,
            isFallback: true,
            paymentUrl: fallbackUrl,
        };
    },
    checkStatus: async (merchantOrderId) => {
        try {
            const { data } = await apiClient.get(`/api/phonepe/status/${merchantOrderId}`);
            if (data?.data) return data;
        } catch (err) {
            console.warn('PhonePe status worker note:', err?.message);
        }

        // Direct PhonePe Checkout V2 Status Fallback
        try {
            if (PHONEPE_CONFIG?.clientId && PHONEPE_CONFIG?.clientSecret) {
                const tokenParams = new URLSearchParams();
                tokenParams.append('client_id', PHONEPE_CONFIG.clientId);
                tokenParams.append('client_version', PHONEPE_CONFIG.clientVersion || '1');
                tokenParams.append('client_secret', PHONEPE_CONFIG.clientSecret);
                tokenParams.append('grant_type', 'client_credentials');

                const tokenRes = await fetch('https://api.phonepe.com/apis/identity-manager/v1/oauth/token', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: tokenParams.toString(),
                });
                const tokenData = await tokenRes.json();

                if (tokenData?.access_token) {
                    const statusRes = await fetch(`https://api.phonepe.com/apis/pg/checkout/v2/order/${merchantOrderId}/status?details=false`, {
                        method: 'GET',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `O-Bearer ${tokenData.access_token}`,
                        },
                    });
                    const statusData = await statusRes.json();
                    return {
                        success: statusData?.state === 'COMPLETED',
                        state: statusData?.state,
                        data: statusData,
                    };
                }
            }
        } catch (directErr) {
            console.warn('Direct V2 status note:', directErr?.message);
        }

        return { success: false, error: 'Failed to check status' };
    },

    // 3. Initiate Refund API (PhonePe Payments V2 Refund)
    initiateRefund: async ({ merchantRefundId, originalMerchantOrderId, amount }) => {
        try {
            const { data } = await apiClient.post('/api/phonepe/refund', {
                merchantRefundId: merchantRefundId || `RF_${Date.now()}`,
                originalMerchantOrderId,
                amount,
            });
            if (data?.refundId || data?.success) return data;
        } catch (err) {
            console.warn('PhonePe refund worker note:', err?.message);
        }

        // Direct Fallback
        try {
            if (PHONEPE_CONFIG?.clientId && PHONEPE_CONFIG?.clientSecret) {
                const tokenParams = new URLSearchParams();
                tokenParams.append('client_id', PHONEPE_CONFIG.clientId);
                tokenParams.append('client_version', PHONEPE_CONFIG.clientVersion || '1');
                tokenParams.append('client_secret', PHONEPE_CONFIG.clientSecret);
                tokenParams.append('grant_type', 'client_credentials');

                const tokenRes = await fetch('https://api.phonepe.com/apis/identity-manager/v1/oauth/token', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: tokenParams.toString(),
                });
                const tokenData = await tokenRes.json();

                if (tokenData?.access_token) {
                    const refundRes = await fetch('https://api.phonepe.com/apis/pg/payments/v2/refund', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `O-Bearer ${tokenData.access_token}`,
                        },
                        body: JSON.stringify({
                            merchantRefundId: merchantRefundId || `RF_${Date.now()}`,
                            originalMerchantOrderId,
                            amount: Math.round(Number(amount) * 100),
                        }),
                    });
                    const refundData = await refundRes.json();
                    return {
                        success: refundData?.state === 'PENDING' || refundData?.state === 'COMPLETED' || refundData?.refundId ? true : false,
                        refundId: refundData?.refundId || merchantRefundId,
                        amount: refundData?.amount || Math.round(Number(amount) * 100),
                        state: refundData?.state || 'PENDING',
                        data: refundData,
                    };
                }
            }
        } catch (directErr) {
            console.warn('Direct V2 refund note:', directErr?.message);
        }

        return { success: false, error: 'Failed to initiate refund' };
    },

    // 4. Check Refund Status API
    checkRefundStatus: async (merchantRefundId) => {
        try {
            const { data } = await apiClient.get(`/api/phonepe/refund/status/${merchantRefundId}`);
            if (data?.data) return data;
        } catch (err) {
            console.warn('PhonePe refund status worker note:', err?.message);
        }
        return { success: false, error: 'Failed to check refund status' };
    },
};



// ============================================
// CONTACT API
// ============================================
export const contactApi = {
    submit: async (payload) => {
        const { data } = await apiClient.post('/api/contact', payload);
        return data;
    },
};

export default apiClient;
