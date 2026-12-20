export async function onRequestGet(context) {
    try {
        const merchantOrderId = context.params.id;

        if (!merchantOrderId) {
            return new Response(
                JSON.stringify({ success: false, error: 'merchantOrderId is required' }),
                { headers: { 'Content-Type': 'application/json' }, status: 400 }
            );
        }

        const clientId = context.env?.PHONEPE_CLIENT_ID || 'SU2608201758067648753869';
        const clientSecret = context.env?.PHONEPE_CLIENT_SECRET || '38f85c24-472a-492c-8dc4-cc6259a8f7af';
        const clientVersion = context.env?.PHONEPE_CLIENT_VERSION || '1';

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
                JSON.stringify({ success: false, error: 'OAuth token failed', tokenData }),
                { headers: { 'Content-Type': 'application/json' }, status: 200 }
            );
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

        return new Response(
            JSON.stringify({
                success: statusData?.state === 'COMPLETED',
                state: statusData?.state,
                data: statusData,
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
