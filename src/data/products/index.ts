import { Product } from './types';
import { PRODUCTS } from './items';

export * from './types';
export * from './categories';
export * from './items';

/**
 * Get all static products, optionally filtered by category or search query.
 */
export function getAllProducts(filters?: {
    category?: string;
    search?: string;
    isFeatured?: boolean;
    isNewArrival?: boolean;
    isBestSeller?: boolean;
}): Product[] {
    let result = [...PRODUCTS];

    if (filters?.category) {
        const target = filters.category.toLowerCase();
        result = result.filter(p => {
            if (!p.category) return false;
            if (typeof p.category === 'string') {
                return p.category.toLowerCase() === target;
            }
            if (typeof p.category === 'object') {
                const cat = p.category as any;
                return (cat.slug && cat.slug.toLowerCase() === target) ||
                       (cat.id && cat.id.toLowerCase() === target);
            }
            return false;
        });
    }

    if (filters?.search) {
        const query = filters.search.toLowerCase();
        result = result.filter(
            p => p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query)
        );
    }

    if (filters?.isFeatured !== undefined) {
        result = result.filter(p => p.isFeatured === filters.isFeatured);
    }

    if (filters?.isNewArrival !== undefined) {
        result = result.filter(p => p.isNewArrival === filters.isNewArrival);
    }

    if (filters?.isBestSeller !== undefined) {
        result = result.filter(p => p.isBestSeller === filters.isBestSeller);
    }

    return result;
}

/**
 * Get a single static product by its slug.
 */
export function getProductBySlug(slug: string): Product | undefined {
    return PRODUCTS.find(p => p.slug === slug);
}

/**
 * Get a single static product by its ID.
 */
export function getProductById(id: string): Product | undefined {
    return PRODUCTS.find(p => p.id === id);
}

/**
 * Get featured static products.
 */
export function getFeaturedProducts(): Product[] {
    return PRODUCTS.filter(p => p.isFeatured);
}

/**
 * Get new arrival static products.
 */
export function getNewArrivals(): Product[] {
    return PRODUCTS.filter(p => p.isNewArrival);
}

/**
 * Get best seller static products.
 */
export function getBestSellers(): Product[] {
    return PRODUCTS.filter(p => p.isBestSeller);
}

/**
 * Get related products based on product ID and category.
 */
export function getRelatedProducts(productId: string, category?: string, limit: number = 4): Product[] {
    return PRODUCTS.filter(p => p.id !== productId && (category ? p.category === category : true)).slice(0, limit);
}
