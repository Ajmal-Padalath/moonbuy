export async function onRequestPost(context) {
    try {
        const req = context.request;
        const body = await req.json().catch(() => ({}));

        const merchantRefundId = body.merchantRefundId || `RF_${Date.now()}`;
        const originalMerchantOrderId = body.originalMerchantOrderId || body.orderId;
        const amountInPaise = Math.round(Number(body.amount || 0) * 100);

        const clientId = context.env?.PHONEPE_CLIENT_ID || 'SU2608201758067648753869';
        const clientSecret = context.env?.PHONEPE_CLIENT_SECRET || '38f85c24-472a-492c-8dc4-cc6259a8f7af';
        const clientVersion = context.env?.PHONEPE_CLIENT_VERSION || '1';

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
            return new Response(
                JSON.stringify({ success: false, error: 'OAuth token failed', tokenData }),
                { headers: { 'Content-Type': 'application/json' }, status: 200 }
            );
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

        return new Response(
            JSON.stringify({
                success: refundData?.state === 'PENDING' || refundData?.state === 'COMPLETED' || refundData?.refundId ? true : false,
                refundId: refundData?.refundId || merchantRefundId,
                amount: refundData?.amount || amountInPaise,
                state: refundData?.state || 'PENDING',
                data: refundData,
            }),
            { headers: { 'Content-Type': 'application/json' }, status: 200 }
        );
    } catch (err) {
        return new Response(
            JSON.stringify({ success: false, error: err.message }),
            { headers: { 'Content-Type': 'application/json' }, status: 500 }
        );
    }
}
