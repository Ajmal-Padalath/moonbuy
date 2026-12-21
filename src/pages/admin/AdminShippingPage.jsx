import { useState, useEffect } from 'react';
import { Truck, RefreshCw, Save, Loader2, Database, Copy, Check, Info, Calculator } from 'lucide-react';
import { toast } from 'sonner';
import { useShippingSettings, useUpdateShippingSettings } from '@/hooks/useShop';
import { formatPrice } from '@/lib/utils';

const SHIPPING_MIGRATION_SQL = `CREATE TABLE IF NOT EXISTS public.shipping_settings (
    id TEXT PRIMARY KEY DEFAULT 'default',
    shipping_charge NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    label TEXT NOT NULL DEFAULT 'Shipping Charge',
    is_enabled BOOLEAN NOT NULL DEFAULT true,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

INSERT INTO public.shipping_settings (id, shipping_charge, label, is_enabled)
VALUES ('default', 0.00, 'Shipping Charge', true)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.shipping_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read on shipping_settings" ON public.shipping_settings;
CREATE POLICY "Allow public read on shipping_settings"
    ON public.shipping_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert on shipping_settings" ON public.shipping_settings;
CREATE POLICY "Allow public insert on shipping_settings"
    ON public.shipping_settings FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update on shipping_settings" ON public.shipping_settings;
CREATE POLICY "Allow public update on shipping_settings"
    ON public.shipping_settings FOR UPDATE USING (true);`;

export default function AdminShippingPage() {
    const {
        data: shippingSettings,
        isLoading,
        isFetching,
        refetch,
    } = useShippingSettings();
    const updateShippingMutation = useUpdateShippingSettings();

    const [chargeInput, setChargeInput] = useState('0');
    const [labelInput, setLabelInput] = useState('Shipping Charge');
    const [isEnabled, setIsEnabled] = useState(true);
    const [sampleSubtotal, setSampleSubtotal] = useState('999');
    const [copiedSql, setCopiedSql] = useState(false);

    useEffect(() => {
        if (!shippingSettings) return;
        setChargeInput(String(shippingSettings.rawCharge ?? 0));
        setLabelInput(shippingSettings.label || 'Shipping Charge');
        setIsEnabled(shippingSettings.isEnabled !== false);
    }, [shippingSettings]);

    const tableMissing = !!shippingSettings?.tableMissing;

    const parsedCharge = (() => {
        const n = Number(chargeInput);
        return Number.isFinite(n) && n >= 0 ? n : 0;
    })();
    const effectiveCharge = isEnabled ? parsedCharge : 0;
    const parsedSubtotal = (() => {
        const n = Number(sampleSubtotal);
        return Number.isFinite(n) && n >= 0 ? n : 0;
    })();
    const previewGrandTotal = parsedSubtotal + effectiveCharge;

    const handleCopySql = async () => {
        try {
            await navigator.clipboard.writeText(SHIPPING_MIGRATION_SQL);
            setCopiedSql(true);
            toast.success('SQL migration copied to clipboard');
            setTimeout(() => setCopiedSql(false), 2500);
        } catch {
            toast.error('Unable to copy SQL. Please copy from supabase/shipping_migration.sql');
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();

        const numericCharge = Number(chargeInput);
        if (!Number.isFinite(numericCharge) || numericCharge < 0) {
            toast.error('Please enter a valid shipping charge (0 or greater)');
            return;
        }

        const res = await updateShippingMutation.mutateAsync({
            shipping_charge: numericCharge,
            label: labelInput.trim() || 'Shipping Charge',
            is_enabled: isEnabled,
        });

        if (res?.success) {
            toast.success('Shipping charge updated and synced to checkout');
        } else if (res?.tableMissing) {
            toast.error('Please run the Shipping SQL migration in Supabase first');
        } else {
            toast.error(res?.error || 'Failed to save shipping settings');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2rem', fontWeight: 600, color: '#2E231C' }}>
                        Shipping Management
                    </h1>
                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', color: '#888888' }}>
                        Configure the checkout shipping charge dynamically stored in Supabase.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => refetch()}
                    disabled={isFetching}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '0.4rem',
                        padding: '0.625rem 1rem', borderRadius: '0.5rem',
                        border: '1px solid #E8E4DE', backgroundColor: 'white',
                        fontSize: '0.78rem', fontWeight: 500, cursor: 'pointer',
                        color: '#2E231C', fontFamily: 'Poppins, sans-serif',
                        width: 'fit-content',
                    }}
                >
                    <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            {/* Database Setup Banner when public.shipping_settings is missing */}
            {tableMissing && (
                <div
                    style={{
                        backgroundColor: '#FFF8EC',
                        border: '1px solid #E6C88A',
                        borderRadius: '0.75rem',
                        padding: '1.25rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem',
                    }}
                >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                            <Database size={20} style={{ color: '#B07D20', flexShrink: 0, marginTop: '2px' }} />
                            <div>
                                <h2 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.88rem', fontWeight: 600, color: '#5A4110' }}>
                                    Supabase Shipping Table Setup Required
                                </h2>
                                <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.76rem', color: '#7D6027', marginTop: '0.2rem' }}>
                                    Create <code>public.shipping_settings</code> in your Supabase SQL Editor so shipping charges save and appear live at checkout.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleCopySql}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '0.4rem',
                                padding: '0.55rem 0.95rem', borderRadius: '0.5rem',
                                backgroundColor: '#2E231C', color: 'white',
                                border: 'none', cursor: 'pointer', fontSize: '0.75rem',
                                fontWeight: 500, fontFamily: 'Poppins, sans-serif', flexShrink: 0,
                            }}
                        >
                            {copiedSql ? <Check size={14} /> : <Copy size={14} />}
                            {copiedSql ? 'SQL Copied' : 'Copy SQL Migration'}
                        </button>
                    </div>
                </div>
            )}

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Configuration Form */}
                <form
                    onSubmit={handleSave}
                    className="lg:col-span-7 bg-white border border-[#E8E4DE] rounded-xl p-6 space-y-5"
                >
                    <div className="flex items-center gap-3 pb-4 border-b border-[#F0EDE8]">
                        <div className="w-10 h-10 rounded-full bg-[#FAF7F2] border border-[#E8E4DE] flex items-center justify-center">
                            <Truck size={18} style={{ color: '#C8A24F' }} />
                        </div>
                        <div>
                            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.35rem', fontWeight: 600, color: '#2E231C' }}>
                                Checkout Shipping Charge
                            </h2>
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.74rem', color: '#888888' }}>
                                Automatically fetched on the checkout page for every order.
                            </p>
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="py-10 flex items-center justify-center text-[#888888] gap-2" style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.82rem' }}>
                            <Loader2 size={18} className="animate-spin" style={{ color: '#C8A24F' }} />
                            Loading shipping settings...
                        </div>
                    ) : (
                        <>
                            {/* Enable / Disable Toggle */}
                            <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-[#FAF9F7] border border-[#E8E4DE]">
                                <div>
                                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.82rem', fontWeight: 600, color: '#2E231C' }}>
                                        Apply Shipping Charge at Checkout
                                    </p>
                                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.72rem', color: '#777777', marginTop: '0.15rem' }}>
                                        When turned off, shipping charge is treated as ₹0 (Free Shipping) while keeping your configured rate saved.
                                    </p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input
                                        type="checkbox"
                                        checked={isEnabled}
                                        onChange={(e) => setIsEnabled(e.target.checked)}
                                        className="sr-only peer"
                                        aria-label="Apply Shipping Charge at Checkout"
                                    />
                                    <div className="w-11 h-6 bg-[#D6D0C7] rounded-full peer peer-checked:bg-[#C8A24F] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
                                </label>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label
                                        htmlFor="shipping-charge-input"
                                        style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.74rem', fontWeight: 600, color: '#555555', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.4rem' }}
                                    >
                                        Shipping Charge (₹ INR) *
                                    </label>
                                    <div className="relative">
                                        <span
                                            style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', fontWeight: 600, color: '#666666' }}
                                        >
                                            ₹
                                        </span>
                                        <input
                                            id="shipping-charge-input"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            required
                                            value={chargeInput}
                                            onChange={(e) => setChargeInput(e.target.value)}
                                            placeholder="e.g. 60"
                                            style={{
                                                width: '100%',
                                                padding: '0.68rem 0.9rem 0.68rem 1.85rem',
                                                borderRadius: '0.5rem',
                                                border: '1px solid #E8E4DE',
                                                fontFamily: 'Poppins, sans-serif',
                                                fontSize: '0.88rem',
                                                color: '#2E231C',
                                                backgroundColor: '#FFFFFF',
                                            }}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="shipping-label-input"
                                        style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.74rem', fontWeight: 600, color: '#555555', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.4rem' }}
                                    >
                                        Checkout Line-Item Label
                                    </label>
                                    <input
                                        id="shipping-label-input"
                                        type="text"
                                        maxLength={60}
                                        value={labelInput}
                                        onChange={(e) => setLabelInput(e.target.value)}
                                        placeholder="Shipping Charge"
                                        style={{
                                            width: '100%',
                                            padding: '0.68rem 0.9rem',
                                            borderRadius: '0.5rem',
                                            border: '1px solid #E8E4DE',
                                            fontFamily: 'Poppins, sans-serif',
                                            fontSize: '0.88rem',
                                            color: '#2E231C',
                                            backgroundColor: '#FFFFFF',
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#F0EDE8]">
                                <div className="flex items-center gap-2 text-[#888888]" style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.72rem' }}>
                                    <Info size={14} style={{ color: '#C8A24F', flexShrink: 0 }} />
                                    <span>
                                        {shippingSettings?.updatedAt
                                            ? `Last updated: ${new Date(shippingSettings.updatedAt).toLocaleString('en-IN')}`
                                            : 'Not saved yet — defaults to ₹0 until saved'}
                                    </span>
                                </div>

                                <button
                                    type="submit"
                                    disabled={updateShippingMutation.isPending}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '0.45rem',
                                        padding: '0.7rem 1.35rem',
                                        borderRadius: '0.5rem',
                                        backgroundColor: '#C8A24F',
                                        color: 'white',
                                        border: 'none',
                                        cursor: updateShippingMutation.isPending ? 'not-allowed' : 'pointer',
                                        fontSize: '0.82rem',
                                        fontWeight: 600,
                                        fontFamily: 'Poppins, sans-serif',
                                        opacity: updateShippingMutation.isPending ? 0.7 : 1,
                                    }}
                                >
                                    {updateShippingMutation.isPending ? (
                                        <Loader2 size={15} className="animate-spin" />
                                    ) : (
                                        <Save size={15} />
                                    )}
                                    {updateShippingMutation.isPending ? 'Saving...' : 'Save Shipping Charge'}
                                </button>
                            </div>
                        </>
                    )}
                </form>

                {/* Live Checkout Formula Preview */}
                <div className="lg:col-span-5 bg-white border border-[#E8E4DE] rounded-xl p-6 space-y-4">
                    <div className="flex items-center gap-2.5 pb-3 border-b border-[#F0EDE8]">
                        <Calculator size={18} style={{ color: '#C8A24F' }} />
                        <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.3rem', fontWeight: 600, color: '#2E231C' }}>
                            Checkout Formula Preview
                        </h2>
                    </div>

                    <div>
                        <label
                            htmlFor="sample-subtotal-input"
                            style={{ display: 'block', fontFamily: 'Poppins, sans-serif', fontSize: '0.72rem', fontWeight: 600, color: '#666666', marginBottom: '0.35rem' }}
                        >
                            Test with Sample Product Subtotal (₹)
                        </label>
                        <input
                            id="sample-subtotal-input"
                            type="number"
                            min="0"
                            step="1"
                            value={sampleSubtotal}
                            onChange={(e) => setSampleSubtotal(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '0.55rem 0.8rem',
                                borderRadius: '0.5rem',
                                border: '1px solid #E8E4DE',
                                fontFamily: 'Poppins, sans-serif',
                                fontSize: '0.82rem',
                                color: '#2E231C',
                            }}
                        />
                    </div>

                    <div className="p-4 rounded-lg bg-[#FAF9F7] border border-[#E8E4DE] space-y-2.5" style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.82rem' }}>
                        <div className="flex justify-between">
                            <span style={{ color: '#777777' }}>Product Subtotal</span>
                            <span style={{ color: '#2E231C', fontWeight: 500 }}>{formatPrice(parsedSubtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span style={{ color: '#777777' }}>{labelInput.trim() || 'Shipping Charge'}</span>
                            <span style={{ color: effectiveCharge === 0 ? '#2E7D32' : '#2E231C', fontWeight: 600 }}>
                                {effectiveCharge === 0 ? `Free (${formatPrice(0)})` : formatPrice(effectiveCharge)}
                            </span>
                        </div>
                        <div className="flex justify-between pt-2.5 border-t border-[#E8E4DE]" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.15rem', fontWeight: 600 }}>
                            <span style={{ color: '#2E231C' }}>Grand Total</span>
                            <span style={{ color: '#C8A24F' }}>{formatPrice(previewGrandTotal)}</span>
                        </div>
                    </div>

                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.72rem', color: '#888888', lineHeight: 1.5 }}>
                        Formula used at checkout: <strong>Product Subtotal + Shipping Charge = Grand Total</strong>. Customers will see this exact breakdown before placing or paying for an order.
                    </p>
                </div>
            </div>
        </div>
    );
}
