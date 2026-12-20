import { ProductCategory } from './types';

export const CATEGORIES: ProductCategory[] = [
    {
        id: 'necklaces',
        name: 'Necklaces & Chokers',
        slug: 'necklaces',
        description: 'Exquisite bridal & festival necklace sets, handcrafted with micro gold plating and CZ stones.',
    },
    {
        id: 'earrings',
        name: 'Earrings & Jhumkas',
        slug: 'earrings',
        description: 'Stunning drop earrings, chandelier statement pieces, and traditional jhumkas.',
    },
    {
        id: 'bracelets',
        name: 'Bracelets & Bangles',
        slug: 'bracelets',
        description: 'Intricately designed crystal charm bracelets and royal bangle sets.',
    },
    {
        id: 'rings',
        name: 'Rings & Bands',
        slug: 'rings',
        description: 'Statement cocktail rings and solitaire diamond-simulated bands.',
    },
    {
        id: 'anklets',
        name: 'Anklets & Payals',
        slug: 'anklets',
        description: 'Elegant multi-layered gold polish anklets with delicate charm accents.',
    },
    {
        id: 'gift-sets',
        name: 'Gift Sets & Combos',
        slug: 'gift-sets',
        description: 'Thoughtfully curated luxury imitation jewellery gift boxes for special occasions.',
    },
];

export function getCategoryBySlug(slug: string): ProductCategory | undefined {
    return CATEGORIES.find(c => c.slug === slug);
}
