import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    CATEGORIES,
    getCategoryBySlug,
} from '@/data/products';
import { ordersApi, dashboardApi, productsApi, categoriesApi, customersApi, shippingApi } from '@/services/api';

function getFallbackCategories(filters = {}) {
    let list = CATEGORIES.map((c, idx) => ({
        ...c,
        image: '',
        display_order: idx + 1,
        is_active: true,
    }));

    if (filters.search) {
        const q = filters.search.toLowerCase();
        list = list.filter(
            c =>
                c.name.toLowerCase().includes(q) ||
                c.slug.toLowerCase().includes(q) ||
                (c.description && c.description.toLowerCase().includes(q))
        );
    }
    return list;
}

// ============================================
// DYNAMIC PRODUCT HOOKS (Supabase Live Only)
// ============================================
export function useProducts(filters) {
    return useQuery({
        queryKey: ['products', filters],
        queryFn: async () => {
            const res = await productsApi.getAll(filters);
            if (res.success && Array.isArray(res.data)) {
                return res.data;
            }
            return [];
        },
        staleTime: 1000 * 30,
    });
}

export function useProduct(slug) {
    return useQuery({
        queryKey: ['product', slug],
        queryFn: async () => {
            if (!slug) return null;
            const res = await productsApi.getBySlug(slug);
            if (res.success) {
                return res.data || null;
            }
            return null;
        },
        enabled: !!slug,
        staleTime: 1000 * 30,
    });
}

export function useFeaturedProducts() {
    return useQuery({
        queryKey: ['products', 'featured'],
        queryFn: async () => {
            const res = await productsApi.getAll({ isFeatured: true, isActive: true });
            if (res.success && Array.isArray(res.data)) {
                return res.data;
            }
            return [];
        },
        staleTime: 1000 * 30,
    });
}

export function useNewArrivals() {
    return useQuery({
        queryKey: ['products', 'new-arrivals'],
        queryFn: async () => {
            const res = await productsApi.getAll({ isNewArrival: true, isActive: true });
            if (res.success && Array.isArray(res.data)) {
                return res.data;
            }
            return [];
        },
        staleTime: 1000 * 30,
    });
}

export function useBestSellers() {
    return useQuery({
        queryKey: ['products', 'best-sellers'],
        queryFn: async () => {
            const res = await productsApi.getAll({ isBestSeller: true, isActive: true });
            if (res.success && Array.isArray(res.data)) {
                return res.data;
            }
            return [];
        },
        staleTime: 1000 * 30,
    });
}

export function useRelatedProducts(productId, category) {
    return useQuery({
        queryKey: ['products', 'related', productId, category],
        queryFn: async () => {
            const res = await productsApi.getAll({ category, isActive: true });
            if (res.success && Array.isArray(res.data)) {
                return res.data.filter(p => p.id !== productId).slice(0, 4);
            }
            return [];
        },
        enabled: !!productId,
        staleTime: 1000 * 30,
    });
}

// ============================================
// ADMIN PRODUCT MUTATION HOOKS
// ============================================
export function useCreateProduct() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: productsApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
        },
    });
}

export function useUpdateProduct() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }) => productsApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            queryClient.invalidateQueries({ queryKey: ['product'] });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
        },
    });
}

export function useDeleteProduct() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: productsApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
        },
    });
}

// ============================================
// DYNAMIC CATEGORY HOOKS (Supabase Live)
// ============================================
export function useCategories(filters = {}) {
    return useQuery({
        queryKey: ['categories', filters],
        queryFn: async () => {
            const res = await categoriesApi.getAll(filters);
            if (res.success && Array.isArray(res.data)) {
                return res.data;
            }
            return getFallbackCategories(filters);
        },
        staleTime: 1000 * 30,
    });
}

export function useAdminCategories(filters = {}) {
    return useQuery({
        queryKey: ['categories', 'admin', filters],
        queryFn: async () => {
            const res = await categoriesApi.getAll(filters);
            if (res.success) {
                return {
                    categories: res.data || [],
                    tableMissing: false,
                    usingFallback: false,
                };
            }
            return {
                categories: getFallbackCategories(filters),
                tableMissing: !!res.tableMissing,
                usingFallback: true,
                error: res.error,
            };
        },
        staleTime: 1000 * 30,
    });
}

export function useCategory(slug) {
    return useQuery({
        queryKey: ['category', slug],
        queryFn: async () => {
            if (!slug) return null;
            const res = await categoriesApi.getBySlug(slug);
            if (res.success) {
                return res.data || null;
            }
            const fallback = getCategoryBySlug(slug);
            return fallback
                ? {
                      ...fallback,
                      image: '',
                      is_active: true,
                  }
                : null;
        },
        enabled: !!slug,
        staleTime: 1000 * 30,
    });
}

export function useCreateCategory() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: categoriesApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            queryClient.invalidateQueries({ queryKey: ['category'] });
        },
    });
}

export function useUpdateCategory() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }) => categoriesApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            queryClient.invalidateQueries({ queryKey: ['category'] });
            queryClient.invalidateQueries({ queryKey: ['products'] });
        },
    });
}

export function useDeleteCategory() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: categoriesApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            queryClient.invalidateQueries({ queryKey: ['category'] });
        },
    });
}

// ============================================
// CUSTOMER HOOKS (Admin)
// ============================================
export function useCustomers() {
    return useQuery({
        queryKey: ['customers'],
        queryFn: () => customersApi.getAll(),
        staleTime: 1000 * 30,
    });
}

// ============================================
// ORDER HOOKS (Cloudflare Worker -> Supabase)
// ============================================
export function useOrders(params) {
    return useQuery({
        queryKey: ['orders', params],
        queryFn: () => ordersApi.getAll(params),
    });
}

export function useOrder(id) {
    return useQuery({
        queryKey: ['order', id],
        queryFn: () => ordersApi.getById(id),
        enabled: !!id,
    });
}

export function useCustomerOrders({ email, phone }) {
    return useQuery({
        queryKey: ['customerOrders', email || '', phone || ''],
        queryFn: () => ordersApi.getCustomerOrders({ email, phone }),
        enabled: !!(email || phone),
        staleTime: 1000 * 20,
    });
}

export function useCreateOrder() {
    return useMutation({
        mutationFn: ordersApi.create,
    });
}

export function useUpdateOrderStatus() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, status }) => ordersApi.updateStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
        },
    });
}

// ============================================
// DASHBOARD HOOK
// ============================================
export function useDashboardStats() {
    return useQuery({
        queryKey: ['dashboardStats'],
        queryFn: () => dashboardApi.getStats(),
    });
}

// ============================================
// SHIPPING SETTINGS HOOKS
// ============================================
export function useShippingSettings() {
    return useQuery({
        queryKey: ['shippingSettings'],
        queryFn: async () => {
            const res = await shippingApi.getSettings();
            const row = res?.data || {};
            const rawCharge = Math.max(0, Number(row.shipping_charge) || 0);
            const isEnabled = row.is_enabled !== false;
            return {
                shippingCharge: isEnabled ? rawCharge : 0,
                rawCharge,
                label: (row.label || 'Shipping Charge').trim() || 'Shipping Charge',
                isEnabled,
                tableMissing: !!res?.tableMissing,
                updatedAt: row.updated_at || null,
                error: res?.error || null,
            };
        },
        staleTime: 1000 * 30,
        refetchOnWindowFocus: true,
    });
}

export function useUpdateShippingSettings() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: shippingApi.updateSettings,
        onSuccess: (res) => {
            if (res?.success) {
                queryClient.invalidateQueries({ queryKey: ['shippingSettings'] });
            }
        },
    });
}
