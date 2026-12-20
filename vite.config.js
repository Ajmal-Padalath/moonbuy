import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


function phonepeDevPlugin() {
    return {
        name: 'phonepe-dev-plugin',
        configureServer(server) {
            server.middlewares.use('/api/phonepe/pay', async (req, res) => {
                if (req.method !== 'POST') {
                    res.statusCode = 405;
                    res.end('Method Not Allowed');
                    return;
                }

                let bodyStr = '';
                req.on('data', chunk => { bodyStr += chunk; });
                req.on('end', async () => {
                    try {
                        const body = JSON.parse(bodyStr || '{}');
                        const amount = body.amount || 1;
                        const order_id = body.order_id || '1001';
                        const order_number = body.order_number || 'SH-1001';
                        const customer_phone = body.customer_phone || '';
                        const hostHeader = req.headers.host || 'localhost:5173';
                        const protocol = req.headers['x-forwarded-proto'] || 'http';
                        const redirect_url = body.redirect_url || `${protocol}://${hostHeader}/order-success`;

                        const clientId = 'SU2608201758067648753869';
                        const clientSecret = '38f85c24-472a-492c-8dc4-cc6259a8f7af';
                        const clientVersion = '1';

                        const txnId = `TX_${order_number.toString().replace(/[^a-zA-Z0-9]/g, '')}_${Date.now()}`;
                        const amountInPaise = Math.round(Number(amount) * 100);

                        // 1. Generate Authorization Token (V1 OAuth)
                        const tokenParams = new URLSearchParams();
                        tokenParams.append('client_id', clientId);
                        tokenParams.append('client_version', clientVersion);
                        tokenParams.append('client_secret', clientSecret);
                        tokenParams.append('grant_type', 'client_credentials');

                        const tokenRes = await fetch('https://api.phonepe.com/apis/identity-manager/v1/oauth/token', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                            body: tokenParams.toString(),
                        });
                        const tokenData = await tokenRes.json();

                        if (!tokenData || !tokenData.access_token) {
                            res.setHeader('Content-Type', 'application/json');
                            res.end(JSON.stringify({ success: false, isFallback: true, error: 'OAuth failed', tokenData }));
                            return;
                        }

                        // 2. Initiate Payment (Checkout V2 Pay)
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
                                        redirectUrl: redirect_url,
                                    },
                                },
                            }),
                        });

                        const payData = await payRes.json();
                        res.setHeader('Content-Type', 'application/json');

                        if (payData && payData.redirectUrl) {
                            res.end(JSON.stringify({
                                success: true,
                                isFallback: false,
                                paymentUrl: payData.redirectUrl,
                                redirectUrl: payData.redirectUrl,
                                orderId: payData.orderId,
                                txnId: txnId,
                                data: payData,
                            }));
                        } else {
                            res.end(JSON.stringify({
                                success: false,
                                isFallback: true,
                                payData,
                            }));
                        }

                    } catch (err) {
                        res.statusCode = 500;
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ success: false, error: err.message }));
                    }
                });
            });

            // 2. PhonePe Checkout V2 Check Payment Status Handler
            server.middlewares.use('/api/phonepe/status', async (req, res) => {
                const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost:5173'}`);
                const parts = urlObj.pathname.split('/');
                const merchantOrderId = parts[parts.length - 1] || urlObj.searchParams.get('merchantOrderId');

                if (!merchantOrderId || merchantOrderId === 'status') {
                    res.statusCode = 400;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ success: false, error: 'merchantOrderId parameter required' }));
                    return;
                }

                try {
                    const clientId = 'SU2608201758067648753869';
                    const clientSecret = '38f85c24-472a-492c-8dc4-cc6259a8f7af';
                    const clientVersion = '1';

                    // Step 1: OAuth Token
                    const tokenParams = new URLSearchParams();
                    tokenParams.append('client_id', clientId);
                    tokenParams.append('client_version', clientVersion);
                    tokenParams.append('client_secret', clientSecret);
                    tokenParams.append('grant_type', 'client_credentials');

                    const tokenRes = await fetch('https://api.phonepe.com/apis/identity-manager/v1/oauth/token', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                        body: tokenParams.toString(),
                    });
                    const tokenData = await tokenRes.json();

                    if (!tokenData || !tokenData.access_token) {
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ success: false, error: 'OAuth token failed', tokenData }));
                        return;
                    }

                    // Step 2: Checkout V2 Status API
                    const statusRes = await fetch(`https://api.phonepe.com/apis/pg/checkout/v2/order/${merchantOrderId}/status?details=false`, {
                        method: 'GET',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `O-Bearer ${tokenData.access_token}`,
                        },
                    });

                    const statusData = await statusRes.json();
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({
                        success: statusData?.state === 'COMPLETED',
                        state: statusData?.state,
                        data: statusData,
                    }));
                } catch (err) {
                    res.statusCode = 500;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ success: false, error: err.message }));
                }
            });

            // 3. PhonePe Initiate Refund Handler
            server.middlewares.use('/api/phonepe/refund', async (req, res) => {
                if (req.method !== 'POST') {
                    res.statusCode = 405;
                    res.end('Method Not Allowed');
                    return;
                }

                let bodyStr = '';
                req.on('data', chunk => { bodyStr += chunk; });
                req.on('end', async () => {
                    try {
                        const body = JSON.parse(bodyStr || '{}');
                        const merchantRefundId = body.merchantRefundId || `RF_${Date.now()}`;
                        const originalMerchantOrderId = body.originalMerchantOrderId || body.orderId;
                        const amountInPaise = Math.round(Number(body.amount || 0) * 100);

                        const clientId = 'SU2608201758067648753869';
                        const clientSecret = '38f85c24-472a-492c-8dc4-cc6259a8f7af';
                        const clientVersion = '1';

                        // Step 1: OAuth Token
                        const tokenParams = new URLSearchParams();
                        tokenParams.append('client_id', clientId);
                        tokenParams.append('client_version', clientVersion);
                        tokenParams.append('client_secret', clientSecret);
                        tokenParams.append('grant_type', 'client_credentials');

                        const tokenRes = await fetch('https://api.phonepe.com/apis/identity-manager/v1/oauth/token', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                            body: tokenParams.toString(),
                        });
                        const tokenData = await tokenRes.json();

                        if (!tokenData || !tokenData.access_token) {
                            res.setHeader('Content-Type', 'application/json');
                            res.end(JSON.stringify({ success: false, error: 'OAuth token failed', tokenData }));
                            return;
                        }

                        // Step 2: Call PhonePe V2 Refund API
                        const refundRes = await fetch('https://api.phonepe.com/apis/pg/payments/v2/refund', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `O-Bearer ${tokenData.access_token}`,
                            },
                            body: JSON.stringify({
                                merchantRefundId,
                                originalMerchantOrderId,
                                amount: amountInPaise,
                            }),
                        });

                        const refundData = await refundRes.json();
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({
                            success: refundData?.state === 'PENDING' || refundData?.state === 'COMPLETED' || refundData?.refundId ? true : false,
                            refundId: refundData?.refundId || merchantRefundId,
                            amount: refundData?.amount || amountInPaise,
                            state: refundData?.state || 'PENDING',
                            data: refundData,
                        }));
                    } catch (err) {
                        res.statusCode = 500;
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ success: false, error: err.message }));
                    }
                });
            });
        }
    };
}

function r2DevUploadPlugin() {
    return {
        name: 'r2-dev-upload-plugin',
        configureServer(server) {
            server.middlewares.use('/api/upload', async (req, res) => {
                if (req.method !== 'POST') {
                    res.statusCode = 405;
                    res.end('Method Not Allowed');
                    return;
                }

                try {
                    const queryIndex = req.url?.indexOf('?') ?? -1;
                    const queryString = queryIndex >= 0 ? req.url.slice(queryIndex) : '';
                    const workerUrl = `https://ithal-worker.aryaasokan901.workers.dev/api/upload${queryString}`;
                    const chunks = [];
                    req.on('data', chunk => { chunks.push(chunk); });
                    req.on('end', async () => {
                        try {
                            const buffer = Buffer.concat(chunks);
                            const workerRes = await fetch(workerUrl, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': req.headers['content-type'] || 'multipart/form-data',
                                },
                                body: buffer,
                            });

                            const data = await workerRes.json();
                            res.setHeader('Content-Type', 'application/json');
                            res.statusCode = workerRes.status;
                            res.end(JSON.stringify(data));
                        } catch (forwardErr) {
                            res.statusCode = 500;
                            res.setHeader('Content-Type', 'application/json');
                            res.end(JSON.stringify({ success: false, error: forwardErr.message }));
                        }
                    });
                } catch (err) {
                    res.statusCode = 500;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ success: false, error: err.message }));
                }
            });
        }
    };
}

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        phonepeDevPlugin(),
        r2DevUploadPlugin(),
    ],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes('node_modules')) {
                        if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
                            return 'react-vendor';
                        }
                        if (id.includes('framer-motion') || id.includes('lucide-react')) {
                            return 'ui-vendor';
                        }
                        if (id.includes('@tanstack')) {
                            return 'query-vendor';
                        }
                        if (id.includes('react-hook-form') || id.includes('zod') || id.includes('@hookform')) {
                            return 'form-vendor';
                        }
                        if (id.includes('@supabase')) {
                            return 'supabase-vendor';
                        }
                    }
                },
            },
        },
    },
    optimizeDeps: {
        include: ['react', 'react-dom', 'react-router-dom'],
    },
});
