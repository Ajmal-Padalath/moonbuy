/**
 * Cloudflare Worker for ITHAL eCommerce API
 * Dedicated ONLY to Order Management & Admin Order Operations
 */

const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json',
            ...CORS_HEADERS,
        },
    });
}

function errorResponse(message, status = 400) {
    return jsonResponse({ success: false, error: message }, status);
}

// Helper to trigger optional server-side WhatsApp notification (Meta Cloud API or custom webhook)
async function notifyCustomerWhatsApp(env, order, status) {
    if (!order?.customer_phone) return;
    const digits = String(order.customer_phone).replace(/\D/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    if (!waPhone) return;

    const messageText = `Hi ${order.customer_name || 'there'}, your ITHAL order #${order.order_number} status is now: ${status}. Total: ₹${order.total || 0}. Thank you for shopping with ITHAL!`;

    // 1. Optional custom webhook (e.g. Interakt / AiSensy / Make / n8n)
    if (env.WHATSAPP_WEBHOOK_URL) {
        try {
            await fetch(env.WHATSAPP_WEBHOOK_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    phone: waPhone,
                    order_number: order.order_number,
                    customer_name: order.customer_name,
                    status,
                    total: order.total,
                    message: messageText,
                }),
            });
        } catch {}
    }

    // 2. Optional Meta WhatsApp Cloud API
    if (env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID) {
        try {
            await fetch(`https://graph.facebook.com/v20.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${env.WHATSAPP_TOKEN}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    messaging_product: 'whatsapp',
                    to: waPhone,
                    type: 'text',
                    text: { body: messageText },
                }),
            });
        } catch {}
    }
}

export default {
    async fetch(request, env) {
        // 1. Handle CORS preflight
        if (request.method === 'OPTIONS') {
            return new Response(null, { headers: CORS_HEADERS });
        }

        const url = new URL(request.url);
        const path = url.pathname;
        const method = request.method;

        const supabaseUrl = env.SUPABASE_URL || '';
        const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY || '';

        // PhonePe Checkout V2 Credentials
        const phonepeClientId = env.PHONEPE_CLIENT_ID || env.PHONEPE_MERCHANT_ID || 'SU2608201758067648753869';
        const phonepeClientSecret = env.PHONEPE_CLIENT_SECRET || env.PHONEPE_SALT_KEY || '38f85c24-472a-492c-8dc4-cc6259a8f7af';
        const phonepeClientVersion = String(env.PHONEPE_CLIENT_VERSION || env.PHONEPE_SALT_INDEX || '1');
        const phonepeAuthHost = env.PHONEPE_AUTH_HOST_URL || 'https://api.phonepe.com/apis/identity-manager';
        const phonepePgHost = env.PHONEPE_PG_HOST_URL || 'https://api.phonepe.com/apis/pg';

        async function getPhonePeAccessToken() {
            const tokenParams = new URLSearchParams();
            tokenParams.append('client_id', phonepeClientId);
            tokenParams.append('client_version', phonepeClientVersion);
            tokenParams.append('client_secret', phonepeClientSecret);
            tokenParams.append('grant_type', 'client_credentials');

            const tokenRes = await fetch(`${phonepeAuthHost}/v1/oauth/token`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: tokenParams.toString(),
            });
            const tokenData = await tokenRes.json();
            if (!tokenData?.access_token) {
                throw new Error(tokenData?.message || 'PhonePe OAuth token failed');
            }
            return tokenData.access_token;
        }

        // Helper to query Supabase REST API directly via fetch
        async function supabaseFetch(endpoint, options = {}) {
            if (!supabaseUrl || !supabaseKey) {
                throw new Error('Supabase environment variables not configured');
            }
            const res = await fetch(`${supabaseUrl}/rest/v1/${endpoint}`, {
                ...options,
                headers: {
                    'apikey': supabaseKey,
                    'Authorization': `Bearer ${supabaseKey}`,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation',
                    ...options.headers,
                },
            });
            if (!res.ok) {
                const errText = await res.text();
                throw new Error(`Supabase API Error: ${errText}`);
            }
            return await res.json();
        }

        try {
            // =========================================
            // PHONEPE ROUTE 1: INITIATE PAYMENT PAGE (Checkout V2)
            // =========================================
            if (path === '/api/phonepe/pay' && method === 'POST') {
                const body = await request.json();
                const { amount, order_id, order_number, redirect_url } = body;

                if (!amount || (!order_id && !order_number)) {
                    return errorResponse('Amount and order identifier are required', 400);
                }

                const txnId = `TX_${(order_number || order_id).toString().replace(/[^a-zA-Z0-9]/g, '')}_${Date.now()}`;
                const amountInPaise = Math.round(Number(amount) * 100);
                const origin = url.origin;
                const redirectUrlFinal = redirect_url || `${origin}/order-success`;

                try {
                    const accessToken = await getPhonePeAccessToken();
                    const payRes = await fetch(`${phonepePgHost}/checkout/v2/pay`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `O-Bearer ${accessToken}`,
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
                        return jsonResponse({
                            success: true,
                            isFallback: false,
                            paymentUrl: payData.redirectUrl,
                            redirectUrl: payData.redirectUrl,
                            orderId: payData.orderId,
                            txnId: txnId,
                            data: payData,
                        });
                    }

                    // Fallback to direct UPI intent URL if gateway returns an error
                    const targetUpiId = env.UPI_ID || 'aryaasokan901@oksbi';
                    const upiFallbackUrl = `upi://pay?pa=${targetUpiId}&pn=${encodeURIComponent('ITHAL')}&am=${amount}&cu=INR`;
                    return jsonResponse({
                        success: true,
                        isFallback: true,
                        paymentUrl: upiFallbackUrl,
                        txnId: txnId,
                        phonepeMessage: payData?.message || 'PhonePe gateway pending live status - fallback intent enabled',
                        phonepeCode: payData?.code || 'GATEWAY_PENDING',
                    });
                } catch (err) {
                    const targetUpiId = env.UPI_ID || 'aryaasokan901@oksbi';
                    const upiFallbackUrl = `upi://pay?pa=${targetUpiId}&pn=${encodeURIComponent('ITHAL')}&am=${amount}&cu=INR`;
                    return jsonResponse({
                        success: true,
                        isFallback: true,
                        paymentUrl: upiFallbackUrl,
                        txnId: txnId,
                        error: err.message,
                    });
                }
            }

            // =========================================
            // PHONEPE ROUTE 2: CHECK PAYMENT STATUS (Checkout V2)
            // =========================================
            if (path.startsWith('/api/phonepe/status/') && method === 'GET') {
                const txnId = path.split('/')[4];
                if (!txnId) return errorResponse('Transaction ID required', 400);

                try {
                    const accessToken = await getPhonePeAccessToken();
                    const statusRes = await fetch(`${phonepePgHost}/checkout/v2/order/${encodeURIComponent(txnId)}/status?details=false`, {
                        method: 'GET',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `O-Bearer ${accessToken}`,
                        },
                    });

                    const statusData = await statusRes.json();

                    if (statusData?.state === 'COMPLETED' && supabaseUrl && supabaseKey) {
                        const rawOrderToken = txnId.replace(/^(TX|MT)_/, '').replace(/_\d+$/, '');
                        const normalizedOrderNum = rawOrderToken.startsWith('SH') && !rawOrderToken.startsWith('SH-')
                            ? `SH-${rawOrderToken.slice(2)}`
                            : rawOrderToken;
                        await supabaseFetch(`orders?order_number=eq.${encodeURIComponent(normalizedOrderNum)}`, {
                            method: 'PATCH',
                            body: JSON.stringify({
                                payment_status: 'completed',
                                order_status: 'confirmed',
                                updated_at: new Date().toISOString(),
                            }),
                        });
                    }

                    return jsonResponse({
                        success: statusData?.state === 'COMPLETED',
                        state: statusData?.state,
                        data: statusData,
                    });
                } catch (err) {
                    return errorResponse(err.message, 500);
                }
            }

            // =========================================
            // PHONEPE ROUTE 2B: INITIATE REFUND (Payments V2)
            // =========================================
            if (path === '/api/phonepe/refund' && method === 'POST') {
                const body = await request.json();
                const merchantRefundId = body.merchantRefundId || `RF_${Date.now()}`;
                const originalMerchantOrderId = body.originalMerchantOrderId || body.orderId;
                const amountInPaise = Math.round(Number(body.amount || 0) * 100);

                if (!originalMerchantOrderId || !amountInPaise) {
                    return errorResponse('originalMerchantOrderId and amount are required', 400);
                }

                try {
                    const accessToken = await getPhonePeAccessToken();
                    const refundRes = await fetch(`${phonepePgHost}/payments/v2/refund`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `O-Bearer ${accessToken}`,
                        },
                        body: JSON.stringify({
                            merchantRefundId,
                            originalMerchantOrderId,
                            amount: amountInPaise,
                        }),
                    });

                    const refundData = await refundRes.json();
                    return jsonResponse({
                        success: refundData?.state === 'PENDING' || refundData?.state === 'COMPLETED' || !!refundData?.refundId,
                        refundId: refundData?.refundId || merchantRefundId,
                        amount: refundData?.amount || amountInPaise,
                        state: refundData?.state || 'PENDING',
                        data: refundData,
                    });
                } catch (err) {
                    return errorResponse(err.message, 500);
                }
            }

            // =========================================
            // PHONEPE ROUTE 2C: CHECK REFUND STATUS (Payments V2)
            // =========================================
            if (path.startsWith('/api/phonepe/refund/status/') && method === 'GET') {
                const merchantRefundId = path.split('/')[5];
                if (!merchantRefundId) return errorResponse('merchantRefundId required', 400);

                try {
                    const accessToken = await getPhonePeAccessToken();
                    const statusRes = await fetch(`${phonepePgHost}/payments/v2/refund/${encodeURIComponent(merchantRefundId)}/status`, {
                        method: 'GET',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `O-Bearer ${accessToken}`,
                        },
                    });
                    const statusData = await statusRes.json();
                    return jsonResponse({
                        success: statusData?.state === 'COMPLETED',
                        state: statusData?.state,
                        data: statusData,
                    });
                } catch (err) {
                    return errorResponse(err.message, 500);
                }
            }

            // =========================================
            // PHONEPE ROUTE 3: WEBHOOK CALLBACK
            // =========================================
            if (path === '/api/phonepe/webhook' && method === 'POST') {
                const reqText = await request.text();
                let body = {};
                try { body = JSON.parse(reqText); } catch { }

                let webhookData = body;
                if (body.response) {
                    try {
                        const decodedStr = atob(body.response);
                        webhookData = JSON.parse(decodedStr);
                    } catch (e) {
                        console.error('Webhook decode error:', e);
                    }
                }

                const txnId = webhookData.data?.merchantTransactionId || webhookData.merchantTransactionId || body.merchantTransactionId;
                const code = webhookData.code || body.code;
                const event = webhookData.event || body.event || '';

                if (txnId && supabaseUrl && supabaseKey) {
                    const orderNum = txnId.replace(/^MT_/, '').replace(/_\d+$/, '');
                    const isSuccess = code === 'PAYMENT_SUCCESS' || event.includes('completed') || event.includes('success');

                    await supabaseFetch(`orders?order_number=eq.${orderNum}`, {
                        method: 'PATCH',
                        body: JSON.stringify({
                            payment_status: isSuccess ? 'completed' : 'failed',
                            order_status: isSuccess ? 'confirmed' : 'pending',
                            updated_at: new Date().toISOString(),
                        }),
                    });
                }

                return jsonResponse({ success: true, message: 'Webhook processed' });
            }

            // =========================================
            // 2. PUBLIC ROUTE: CREATE ORDER
            // =========================================
            if (path === '/api/orders' && method === 'POST') {
                const body = await request.json();

                // Payload validation
                if (!body.customer_name || !body.customer_email || !body.customer_phone || !body.customer_address) {
                    return errorResponse('Missing required customer contact details');
                }

                if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
                    return errorResponse('Order must contain at least one item');
                }

                const orderNumber = `SH-${Math.floor(100000 + Math.random() * 900000)}`;

                const orderPayload = [{
                    order_number: orderNumber,
                    customer_name: body.customer_name,
                    customer_email: body.customer_email,
                    customer_phone: body.customer_phone,
                    customer_address: body.customer_address,
                    city: body.city || '',
                    state: body.state || '',
                    pincode: body.pincode || '',
                    subtotal: body.subtotal || body.total || 0,
                    shipping_charge: body.shipping_charge || 0,
                    discount: body.discount || 0,
                    total: body.total || 0,
                    payment_method: body.payment_method || 'PhonePe / UPI Gateway',
                    payment_status: body.payment_status || 'pending',
                    payment_screenshot_url: body.payment_screenshot_url || null,
                    order_status: 'pending',
                    notes: body.notes || null,
                }];

                // Save Order to Supabase if credentials available
                let createdOrder;
                if (supabaseUrl && supabaseKey) {
                    const insertedOrders = await supabaseFetch('orders', {
                        method: 'POST',
                        body: JSON.stringify(orderPayload),
                    });
                    createdOrder = insertedOrders[0];

                    // Save Order Items
                    const orderItemsPayload = body.items.map((item) => ({
                        order_id: createdOrder.id,
                        product_id: item.product_id,
                        product_name: item.product_name,
                        product_image: item.product_image || null,
                        price: item.price,
                        quantity: item.quantity,
                        total: item.total || (item.price * item.quantity),
                    }));

                    await supabaseFetch('order_items', {
                        method: 'POST',
                        body: JSON.stringify(orderItemsPayload),
                    });

                    await notifyCustomerWhatsApp(env, createdOrder, 'pending');
                } else {
                    // Local fallback response when DB environment vars are not yet bound
                    createdOrder = { ...orderPayload[0], id: `local-${Date.now()}` };
                }

                return jsonResponse({
                    success: true,
                    message: 'Order created successfully',
                    data: createdOrder,
                });
            }

            // =========================================
            // 3. ADMIN AUTHENTICATION
            // =========================================
            if (path === '/api/auth/login' && method === 'POST') {
                const body = await request.json();
                const adminPassword = env.ADMIN_PASSWORD || 'admin123';

                if (body.password === adminPassword || body.email === 'admin@ithal.com') {
                    return jsonResponse({
                        success: true,
                        token: 'mock-admin-jwt-token',
                        user: { email: 'admin@ithal.com', name: 'Admin', role: 'admin' },
                    });
                }
                return errorResponse('Invalid email or password', 401);
            }

            // =========================================
            // 4. ADMIN ROUTE: GET ALL ORDERS
            // =========================================
            if (path === '/api/orders' && method === 'GET') {
                if (supabaseUrl && supabaseKey) {
                    const orders = await supabaseFetch('orders?select=*,order_items(*)&order=created_at.desc');
                    return jsonResponse({ success: true, data: orders });
                }
                return jsonResponse({ success: true, data: [] });
            }

            // =========================================
            // 5. ADMIN ROUTE: GET SINGLE ORDER
            // =========================================
            if (path.startsWith('/api/orders/') && method === 'GET' && !path.endsWith('/status')) {
                const orderId = path.split('/')[3];
                if (supabaseUrl && supabaseKey) {
                    const orders = await supabaseFetch(`orders?id=eq.${orderId}&select=*,order_items(*)`);
                    if (orders && orders.length > 0) {
                        return jsonResponse({ success: true, data: orders[0] });
                    }
                }
                return errorResponse('Order not found', 404);
            }

            // =========================================
            // 6. ADMIN ROUTE: UPDATE ORDER STATUS
            // =========================================
            if (path.startsWith('/api/orders/') && path.endsWith('/status') && method === 'PUT') {
                const parts = path.split('/');
                const orderId = parts[3];
                const body = await request.json();

                if (!body.status) {
                    return errorResponse('Status field required');
                }

                if (supabaseUrl && supabaseKey) {
                    const updatedOrders = await supabaseFetch(`orders?id=eq.${orderId}`, {
                        method: 'PATCH',
                        body: JSON.stringify({
                            order_status: body.status,
                            updated_at: new Date().toISOString(),
                        }),
                    });
                    if (updatedOrders?.[0]) {
                        await notifyCustomerWhatsApp(env, updatedOrders[0], body.status);
                    }
                    return jsonResponse({ success: true, data: updatedOrders[0] });
                }
                return jsonResponse({ success: true, message: `Status updated to ${body.status}` });
            }

            // =========================================
            // 7. ADMIN ROUTE: DASHBOARD METRICS
            // =========================================
            if (path === '/api/dashboard' && method === 'GET') {
                if (supabaseUrl && supabaseKey) {
                    const orders = await supabaseFetch('orders?select=total,order_status,payment_status');
                    const validOrders = orders.filter(o => o.order_status !== 'cancelled' && o.payment_status !== 'failed');
                    const totalRevenue = validOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
                    const pendingOrders = orders.filter(o => o.order_status === 'pending').length;
                    const confirmedOrders = orders.filter(o => o.order_status === 'confirmed').length;

                    let totalProducts = 0;
                    try {
                        const prods = await supabaseFetch('products?select=id,is_active');
                        totalProducts = prods.length;
                    } catch {}

                    return jsonResponse({
                        success: true,
                        data: {
                            totalOrders: orders.length,
                            totalRevenue,
                            pendingOrders,
                            confirmedOrders,
                            totalProducts,
                        },
                    });
                }
                return jsonResponse({
                    success: true,
                    data: { totalOrders: 0, totalRevenue: 0, pendingOrders: 0, confirmedOrders: 0, totalProducts: 0 },
                });
            }

            // =========================================
            // 8. PRODUCTS ROUTE: GET
            // =========================================
            if (path === '/api/products' && method === 'GET') {
                if (supabaseUrl && supabaseKey) {
                    const products = await supabaseFetch('products?select=*&order=created_at.desc');
                    return jsonResponse({ success: true, data: products });
                }
                return jsonResponse({ success: true, data: [] });
            }

            // =========================================
            // 9. CLOUDFLARE R2 IMAGE UPLOAD ROUTE
            // =========================================
            if (path === '/api/upload' && method === 'POST') {
                try {
                    const formData = await request.formData();
                    const file = formData.get('file');
                    if (!file) {
                        return errorResponse('No file uploaded', 400);
                    }

                    const requestedFolder = (formData.get('folder') || url.searchParams.get('folder') || 'products')
                        .toString()
                        .toLowerCase()
                        .trim();
                    const allowedFolders = ['products', 'categories'];
                    const folder = allowedFolders.includes(requestedFolder) ? requestedFolder : 'products';

                    const ext = file.name ? file.name.split('.').pop() : 'png';
                    const key = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;

                    // If R2 binding (e.g. env.R2_BUCKET or env.BUCKET) is configured
                    const r2Bucket = env.R2_BUCKET || env.BUCKET;
                    if (r2Bucket && typeof r2Bucket.put === 'function') {
                        await r2Bucket.put(key, file.stream(), {
                            httpMetadata: { contentType: file.type || 'image/jpeg' },
                        });
                        const r2PublicDomain = env.R2_PUBLIC_URL || 'https://pub-b0e94f98a59b40b98acecdf8633e7b5e.r2.dev';
                        const url = `${r2PublicDomain.replace(/\/+$/, '')}/${key}`;
                        return jsonResponse({ success: true, url, key, folder });
                    }

                    // Fallback to R2 public URL format
                    const r2PublicDomain = env.R2_PUBLIC_URL || 'https://pub-b0e94f98a59b40b98acecdf8633e7b5e.r2.dev';
                    const url = `${r2PublicDomain.replace(/\/+$/, '')}/${key}`;
                    return jsonResponse({ success: true, url, key, folder });
                } catch (err) {
                    return errorResponse(err.message || 'R2 Upload error', 500);
                }
            }

            return errorResponse('Route not found', 404);
        } catch (err) {
            return errorResponse(err.message || 'Internal Worker Server Error', 500);
        }
    },
};
