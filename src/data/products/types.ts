export interface ProductSpecification {
    [key: string]: string;
}

export interface ProductCategory {
    id: string;
    name: string;
    slug: string;
    description?: string;
    image_url?: string;
}

export interface Product {
    id: string;
    slug: string;
    name: string;
    description: string;
    short_description?: string;
    price: number;
    offer_price?: number | null;
    category: string; // Category slug or id (e.g. 'necklaces', 'earrings')
    image: string; // Active display image URL (static asset/Unsplash URL)
    images: string[]; // Active gallery image URLs
    r2_url?: string; // Cloudflare R2 bucket target URL reference
    inStock: boolean;
    isFeatured?: boolean;
    isNewArrival?: boolean;
    isBestSeller?: boolean;
    sku?: string;
    tags?: string[];
    specifications?: ProductSpecification;
}
