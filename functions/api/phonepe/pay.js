export async function onRequestPost(context) {
    try {
        const req = context.request;
        const body = await req.json().catch(() => ({}));

        const amount = body.amount || 1;
        const order_id = body.order_id || '1001';
        const order_number = body.order_number || 'SH-1001';
        const customer_phone = body.customer_phone || '';

        const url = new URL(req.url);
        const redirect_url = body.redirect_url || `${url.origin}/order-success`;

        // PhonePe Merchant Credentials (or environment variables context.env.PHONEPE_CLIENT_ID)
        const clientId = context.env?.PHONEPE_CLIENT_ID || 'SU2608201758067648753869';
        const clientSecret = context.env?.PHONEPE_CLIENT_SECRET || '38f85c24-472a-492c-8dc4-cc6259a8f7af';
        const clientVersion = context.env?.PHONEPE_CLIENT_VERSION || '1';

        const txnId = `TX_${order_number.toString().replace(/[^a-zA-Z0-9]/g, '')}_${Date.now()}`;
        const amountInPaise = Math.round(Number(amount) * 100);

        // Step 1: Generate Authorization Token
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
            return new Response(
                JSON.stringify({ success: false, isFallback: true, error: 'OAuth failed', tokenData }),
                { headers: { 'Content-Type': 'application/json' }, status: 200 }
            );
        }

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
                        redirectUrl: redirect_url,
                    },
                },
            }),
        });

        const payData = await payRes.json();

        if (payData && payData.redirectUrl) {
            return new Response(
                JSON.stringify({
                    success: true,
                    isFallback: false,
                    paymentUrl: payData.redirectUrl,
                    redirectUrl: payData.redirectUrl,
                    orderId: payData.orderId,
                    txnId: txnId,
                    data: payData,
                }),
                { headers: { 'Content-Type': 'application/json' }, status: 200 }
            );
        }

        return new Response(
            JSON.stringify({ success: false, isFallback: true, payData }),
            { headers: { 'Content-Type': 'application/json' }, status: 200 }
        );
    } catch (err) {
        return new Response(
            JSON.stringify({ success: false, error: err.message }),
            { headers: { 'Content-Type': 'application/json' }, status: 500 }
        );
    }
}
