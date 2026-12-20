import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    CheckCircle2,
    XCircle,
    UploadCloud,
    X,
    Tags,
    AlertCircle,
    RefreshCw,
    ExternalLink,
    Copy,
    Database,
} from 'lucide-react';
import { toast } from 'sonner';
import {
    useAdminCategories,
    useCreateCategory,
    useUpdateCategory,
    useDeleteCategory,
    useProducts,
} from '@/hooks/useShop';
import { getImageUrl, slugify } from '@/lib/utils';
import { categoriesApi } from '@/services/api';

const CATEGORIES_SETUP_SQL = `CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    image TEXT,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_active ON public.categories(is_active);
CREATE INDEX IF NOT EXISTS idx_categories_order ON public.categories(display_order ASC);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public select on categories" ON public.categories;
CREATE POLICY "Allow public select on categories" ON public.categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert on categories" ON public.categories;
CREATE POLICY "Allow public insert on categories" ON public.categories FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update on categories" ON public.categories;
CREATE POLICY "Allow public update on categories" ON public.categories FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow public delete on categories" ON public.categories;
CREATE POLICY "Allow public delete on categories" ON public.categories FOR DELETE USING (true);

INSERT INTO public.categories (id, name, slug, description, image, display_order, is_active) VALUES
('necklaces', 'Necklaces & Chokers', 'necklaces', 'Exquisite bridal & festival necklace sets, handcrafted with micro gold plating and CZ stones.', NULL, 1, true),
('earrings', 'Earrings & Jhumkas', 'earrings', 'Stunning drop earrings, chandelier statement pieces, and traditional jhumkas.', NULL, 2, true),
('bracelets', 'Bracelets & Bangles', 'bracelets', 'Intricately designed crystal charm bracelets and royal bangle sets.', NULL, 3, true),
('rings', 'Rings & Bands', 'rings', 'Statement cocktail rings and solitaire diamond-simulated bands.', NULL, 4, true),
('anklets', 'Anklets & Payals', 'anklets', 'Elegant multi-layered gold polish anklets with delicate charm accents.', NULL, 5, true),
('gift-sets', 'Gift Sets & Combos', 'gift-sets', 'Thoughtfully curated luxury imitation jewellery gift boxes for special occasions.', NULL, 6, true)
ON CONFLICT (id) DO NOTHING;`;

export default function AdminCategoriesPage() {
    const { data: adminCatData, isLoading, refetch } = useAdminCategories();
    const { data: products = [] } = useProducts();
    const createMutation = useCreateCategory();
    const updateMutation = useUpdateCategory();
    const deleteMutation = useDeleteCategory();

    const categories = useMemo(() => adminCatData?.categories || [], [adminCatData]);
    const tableMissing = !!adminCatData?.tableMissing;

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all'); // all, active, inactive

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [deleteConfirmTarget, setDeleteConfirmTarget] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [previewImage, setPreviewImage] = useState('');

    const initialFormState = {
        name: '',
        slug: '',
        description: '',
        image: '',
        display_order: 1,
        is_active: true,
    };
    const [formData, setFormData] = useState(initialFormState);

    // Count products per category slug
    const productCounts = useMemo(() => {
        const counts = {};
        products.forEach((p) => {
            const catKey = (typeof p.category === 'object' && p.category !== null
                ? (p.category.slug || p.category.id || '')
                : (p.category || '')
            ).toLowerCase();
            if (catKey) {
                counts[catKey] = (counts[catKey] || 0) + 1;
            }
        });
        return counts;
    }, [products]);

    const filteredCategories = useMemo(() => {
        return categories.filter((c) => {
            const matchesSearch =
                searchTerm === '' ||
                c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (c.slug && c.slug.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (c.description && c.description.toLowerCase().includes(searchTerm.toLowerCase()));

            let matchesStatus = true;
            if (statusFilter === 'active') matchesStatus = c.is_active !== false;
            else if (statusFilter === 'inactive') matchesStatus = c.is_active === false;

            return matchesSearch && matchesStatus;
        });
    }, [categories, searchTerm, statusFilter]);

    const handleCopySql = async () => {
        try {
            await navigator.clipboard.writeText(CATEGORIES_SETUP_SQL);
            toast.success('SQL migration copied! Paste and run it in Supabase SQL Editor.');
        } catch {
            toast.error('Unable to copy automatically. Check supabase/categories_migration.sql');
        }
    };

    const handleOpenCreate = () => {
        if (tableMissing) {
            toast.error('Please run the categories SQL migration in Supabase first.');
            return;
        }
        setEditingCategory(null);
        setFormData({
            ...initialFormState,
            display_order: categories.length + 1,
        });
        setPreviewImage('');
        setIsModalOpen(true);
    };

    const handleOpenEdit = (cat) => {
        if (tableMissing) {
            toast.error('Please run the categories SQL migration in Supabase first.');
            return;
        }
        setEditingCategory(cat);
        setPreviewImage(cat.image ? getImageUrl(cat.image, 'categories') : '');
        setFormData({
            name: cat.name || '',
            slug: cat.slug || '',
            description: cat.description || '',
            image: cat.image || '',
            display_order: cat.display_order ?? 0,
            is_active: cat.is_active !== false,
        });
        setIsModalOpen(true);
    };

    const handleToggleActive = async (cat) => {
        if (tableMissing) {
            toast.error('Please run the categories SQL migration in Supabase first.');
            return;
        }
        const nextState = cat.is_active === false;
        try {
            await updateMutation.mutateAsync({
                id: cat.id,
                data: { is_active: nextState },
            });
            toast.success(`Category "${cat.name}" marked as ${nextState ? 'Active' : 'Inactive'}`);
        } catch {
            toast.error('Failed to update category status');
        }
    };

    const handleDelete = async (cat) => {
        try {
            await deleteMutation.mutateAsync(cat.id);
            toast.success(`Category "${cat.name}" deleted`);
            setDeleteConfirmTarget(null);
        } catch {
            toast.error('Failed to delete category');
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const localPreviewUrl = URL.createObjectURL(file);
        setPreviewImage(localPreviewUrl);

        const reader = new FileReader();
        reader.onload = (evt) => {
            if (evt.target?.result) setPreviewImage(evt.target.result);
        };
        reader.readAsDataURL(file);

        setIsUploading(true);
        try {
            const res = await categoriesApi.uploadImage(file);
            if (res.success && res.url) {
                setFormData((prev) => ({ ...prev, image: res.url }));
                toast.success('Category image uploaded successfully!');
            }
        } catch {
            toast.error('Failed to upload image. You can also paste an image URL.');
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim()) {
            toast.error('Category Name is required');
            return;
        }

        const computedSlug = formData.slug.trim() ? slugify(formData.slug) : slugify(formData.name);
        if (!computedSlug) {
            toast.error('Valid category name or slug is required');
            return;
        }

        const payload = {
            name: formData.name.trim(),
            slug: computedSlug,
            description: formData.description.trim(),
            image: formData.image.trim(),
            display_order: Number(formData.display_order) || 0,
            is_active: formData.is_active,
        };

        try {
            if (editingCategory) {
                await updateMutation.mutateAsync({
                    id: editingCategory.id,
                    data: {
                        ...payload,
                        previousSlug: editingCategory.slug,
                    },
                });
                toast.success(`Category "${payload.name}" updated!`);
            } else {
                await createMutation.mutateAsync(payload);
                toast.success(`Category "${payload.name}" created!`);
            }
            setIsModalOpen(false);
        } catch (err) {
            toast.error(err?.message || 'Failed to save category');
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.5rem', fontWeight: 500, color: 'var(--color-primary)' }}>
                        Category Management
                    </h1>
                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.825rem', color: '#666666' }}>
                        Create, organize, and publish jewellery categories shown across the storefront and product forms.
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <button
                        onClick={() => refetch()}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.375rem',
                            padding: '0.65rem 1rem',
                            backgroundColor: 'white',
                            border: '1px solid #E8E4DE',
                            borderRadius: '0.5rem',
                            fontSize: '0.8rem',
                            fontFamily: 'Poppins, sans-serif',
                            cursor: 'pointer',
                            color: '#555555',
                        }}
                    >
                        <RefreshCw size={14} /> Refresh
                    </button>

                    <button
                        onClick={handleOpenCreate}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.65rem 1.25rem',
                            backgroundColor: '#C9A36A',
                            border: 'none',
                            borderRadius: '0.5rem',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            fontFamily: 'Poppins, sans-serif',
                            color: 'var(--color-primary)',
                            cursor: 'pointer',
                            boxShadow: '0 4px 12px rgba(201, 163, 106, 0.25)',
                        }}
                    >
                        <Plus size={16} /> Add Category
                    </button>
                </div>
            </div>

            {/* Supabase Table Setup Banner (shown only if public.categories doesn't exist yet) */}
            {tableMissing && (
                <div
                    style={{
                        backgroundColor: '#FFF8E1',
                        border: '1px solid #FFE082',
                        borderRadius: '1rem',
                        padding: '1.25rem 1.5rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '1rem',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem', maxWidth: '720px' }}>
                        <Database size={22} style={{ color: '#E65100', flexShrink: 0, marginTop: '0.15rem' }} />
                        <div>
                            <h3 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.9rem', fontWeight: 600, color: '#5D4037' }}>
                                Supabase `categories` table setup required
                            </h3>
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.78rem', color: '#6D4C41', marginTop: '0.25rem', lineHeight: 1.5 }}>
                                Showing default fallback categories right now. Run <code>supabase/categories_migration.sql</code> in your Supabase SQL Editor to enable creating, editing, and persisting dynamic categories.
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleCopySql}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            padding: '0.6rem 1rem',
                            backgroundColor: 'var(--color-primary)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '0.5rem',
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                        }}
                    >
                        <Copy size={14} /> Copy SQL Migration
                    </button>
                </div>
            )}

            {/* Search & Filter Bar */}
            <div
                style={{
                    backgroundColor: 'white',
                    borderRadius: '1rem',
                    border: '1px solid #E8E4DE',
                    padding: '1.25rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}
            >
                <div style={{ position: 'relative', flex: '1', minWidth: '240px' }}>
                    <Search
                        size={16}
                        style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#888888' }}
                    />
                    <input
                        type="text"
                        placeholder="Search categories by name, slug, or description..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.65rem 1rem 0.65rem 2.5rem',
                            borderRadius: '0.5rem',
                            border: '1px solid #E8E4DE',
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: '0.825rem',
                            outline: 'none',
                        }}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{
                        padding: '0.65rem 1rem',
                        borderRadius: '0.5rem',
                        border: '1px solid #E8E4DE',
                        fontFamily: 'Poppins, sans-serif',
                        fontSize: '0.8rem',
                        backgroundColor: 'white',
                        color: '#333333',
                        outline: 'none',
                        cursor: 'pointer',
                    }}
                >
                    <option value="all">All Visibility</option>
                    <option value="active">Active (Published)</option>
                    <option value="inactive">Hidden / Inactive</option>
                </select>
            </div>

            {/* Categories Table */}
            <div style={{ backgroundColor: 'white', borderRadius: '1rem', border: '1px solid #E8E4DE', overflowX: 'auto' }}>
                {isLoading ? (
                    <div style={{ padding: '4rem', textAlign: 'center' }}>
                        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', color: '#888888' }}>
                            Loading categories from Supabase...
                        </p>
                    </div>
                ) : filteredCategories.length === 0 ? (
                    <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                        <Tags size={44} style={{ color: '#E8DCCB', margin: '0 auto 1rem' }} />
                        <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: 'var(--color-primary)' }}>
                            No Categories Found
                        </h3>
                        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', color: '#888888', marginTop: '0.5rem' }}>
                            {searchTerm || statusFilter !== 'all'
                                ? 'No categories match your current search/filter criteria.'
                                : 'Create your first category to organize products in your store.'}
                        </p>
                    </div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '820px' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #E8E4DE', backgroundColor: '#FAF9F7' }}>
                                <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Category</th>
                                <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Description</th>
                                <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Products</th>
                                <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Order</th>
                                <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Status</th>
                                <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCategories.map((cat) => {
                                const slug = (cat.slug || cat.id || '').toLowerCase();
                                const count = productCounts[slug] || 0;
                                const isActive = cat.is_active !== false;

                                return (
                                    <tr key={cat.id || cat.slug} style={{ borderBottom: '1px solid #FAF9F7' }}>
                                        <td style={{ padding: '1.25rem 1.5rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                {getImageUrl(cat.image, 'categories') ? (
                                                    <img
                                                        src={getImageUrl(cat.image, 'categories')}
                                                        alt={cat.name}
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = 'none';
                                                        }}
                                                        style={{
                                                            width: '48px',
                                                            height: '48px',
                                                            borderRadius: '0.5rem',
                                                            objectFit: 'cover',
                                                            backgroundColor: '#F5F3F0',
                                                            border: '1px solid #E8E4DE',
                                                            flexShrink: 0,
                                                        }}
                                                    />
                                                ) : (
                                                    <div
                                                        style={{
                                                            width: '48px',
                                                            height: '48px',
                                                            borderRadius: '0.5rem',
                                                            backgroundColor: '#FAF9F7',
                                                            border: '1px solid #E8E4DE',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            color: '#C9A36A',
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        <Tags size={18} />
                                                    </div>
                                                )}
                                                <div>
                                                    <h4 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                                        {cat.name}
                                                    </h4>
                                                    <span style={{ fontSize: '0.7rem', color: '#888888', fontFamily: 'Poppins, sans-serif' }}>
                                                        /{cat.slug}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td style={{ padding: '1.25rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.78rem', color: '#666666', maxWidth: '300px' }}>
                                            <p style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                {cat.description || '—'}
                                            </p>
                                        </td>

                                        <td style={{ padding: '1.25rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                            {count} {count === 1 ? 'item' : 'items'}
                                        </td>

                                        <td style={{ padding: '1.25rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', color: '#555555' }}>
                                            {cat.display_order ?? 0}
                                        </td>

                                        <td style={{ padding: '1.25rem 1.5rem' }}>
                                            <button
                                                onClick={() => handleToggleActive(cat)}
                                                title={isActive ? 'Click to hide from store' : 'Click to publish'}
                                                style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '0.375rem',
                                                    padding: '0.25rem 0.65rem',
                                                    borderRadius: '9999px',
                                                    fontSize: '0.7rem',
                                                    fontWeight: 600,
                                                    fontFamily: 'Poppins, sans-serif',
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    backgroundColor: isActive ? '#E8F5E9' : '#FFEBEE',
                                                    color: isActive ? '#2E7D32' : '#C62828',
                                                    transition: 'all 0.2s',
                                                }}
                                            >
                                                {isActive ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                                                {isActive ? 'Active' : 'Inactive'}
                                            </button>
                                        </td>

                                        <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                                            <div style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
                                                <a
                                                    href={`/category/${cat.slug}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    title="View Category on Live Store"
                                                    style={{
                                                        padding: '0.375rem 0.5rem',
                                                        border: '1px solid #E8E4DE',
                                                        borderRadius: '0.375rem',
                                                        backgroundColor: 'white',
                                                        color: '#666666',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                    }}
                                                >
                                                    <ExternalLink size={13} />
                                                </a>

                                                <button
                                                    onClick={() => handleOpenEdit(cat)}
                                                    title="Edit Category"
                                                    style={{
                                                        padding: '0.375rem 0.5rem',
                                                        border: '1px solid #E8E4DE',
                                                        borderRadius: '0.375rem',
                                                        backgroundColor: 'white',
                                                        color: '#C9A36A',
                                                        cursor: 'pointer',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                    }}
                                                >
                                                    <Edit2 size={13} />
                                                </button>

                                                <button
                                                    onClick={() => {
                                                        if (tableMissing) {
                                                            toast.error('Please run the categories SQL migration in Supabase first.');
                                                            return;
                                                        }
                                                        setDeleteConfirmTarget(cat);
                                                    }}
                                                    title="Delete Category"
                                                    style={{
                                                        padding: '0.375rem 0.5rem',
                                                        border: '1px solid #FFCDD2',
                                                        borderRadius: '0.375rem',
                                                        backgroundColor: '#FFEBEE',
                                                        color: '#D32F2F',
                                                        cursor: 'pointer',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                    }}
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* DELETE CONFIRMATION DIALOG */}
            <AnimatePresence>
                {deleteConfirmTarget && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                        <div
                            onClick={() => setDeleteConfirmTarget(null)}
                            style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)' }}
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            style={{
                                position: 'relative',
                                backgroundColor: 'white',
                                borderRadius: '1rem',
                                padding: '2rem',
                                maxWidth: '420px',
                                width: '100%',
                                boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
                                textAlign: 'center',
                            }}
                        >
                            <AlertCircle size={44} style={{ color: '#D32F2F', margin: '0 auto 1rem' }} />
                            <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                Delete Category?
                            </h3>
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', color: '#666666', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
                                Are you sure you want to delete <strong>{deleteConfirmTarget.name}</strong>?
                                {(productCounts[(deleteConfirmTarget.slug || '').toLowerCase()] || 0) > 0 && (
                                    <span> ({productCounts[(deleteConfirmTarget.slug || '').toLowerCase()]} product(s) currently reference this category.)</span>
                                )}
                            </p>
                            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                                <button
                                    onClick={() => setDeleteConfirmTarget(null)}
                                    style={{
                                        padding: '0.65rem 1.25rem',
                                        borderRadius: '0.5rem',
                                        border: '1px solid #E8E4DE',
                                        backgroundColor: 'white',
                                        fontFamily: 'Poppins, sans-serif',
                                        fontSize: '0.8rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleDelete(deleteConfirmTarget)}
                                    style={{
                                        padding: '0.65rem 1.25rem',
                                        borderRadius: '0.5rem',
                                        border: 'none',
                                        backgroundColor: '#D32F2F',
                                        color: 'white',
                                        fontFamily: 'Poppins, sans-serif',
                                        fontSize: '0.8rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                    }}
                                >
                                    Yes, Delete Category
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ADD / EDIT CATEGORY MODAL */}
            <AnimatePresence>
                {isModalOpen && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 450, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                        <div
                            onClick={() => setIsModalOpen(false)}
                            style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)' }}
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 10 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 10 }}
                            style={{
                                position: 'relative',
                                backgroundColor: 'white',
                                borderRadius: '1rem',
                                padding: '2rem',
                                maxWidth: '620px',
                                width: '100%',
                                maxHeight: '90vh',
                                overflowY: 'auto',
                                boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E8E4DE', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                                <div>
                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.75rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                        {editingCategory ? 'Edit Category' : 'Add New Category'}
                                    </h2>
                                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', color: '#888888' }}>
                                        {editingCategory ? `Updating category: ${editingCategory.name}` : 'Create a new jewellery category to display in your store and product editor.'}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888888' }}
                                >
                                    <X size={22} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#444444', marginBottom: '0.35rem' }}>
                                            Category Name *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="e.g. Bridal Maang Tikka"
                                            style={{
                                                width: '100%',
                                                padding: '0.65rem 0.85rem',
                                                borderRadius: '0.5rem',
                                                border: '1px solid #E8E4DE',
                                                fontFamily: 'Poppins, sans-serif',
                                                fontSize: '0.825rem',
                                                outline: 'none',
                                            }}
                                        />
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#444444', marginBottom: '0.35rem' }}>
                                            URL Slug (Auto-generated if blank)
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.slug}
                                            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                            placeholder="e.g. maang-tikka"
                                            style={{
                                                width: '100%',
                                                padding: '0.65rem 0.85rem',
                                                borderRadius: '0.5rem',
                                                border: '1px solid #E8E4DE',
                                                fontFamily: 'Poppins, sans-serif',
                                                fontSize: '0.825rem',
                                                outline: 'none',
                                            }}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#444444', marginBottom: '0.35rem' }}>
                                        Description
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Describe this category for the storefront header..."
                                        style={{
                                            width: '100%',
                                            padding: '0.65rem 0.85rem',
                                            borderRadius: '0.5rem',
                                            border: '1px solid #E8E4DE',
                                            fontFamily: 'Poppins, sans-serif',
                                            fontSize: '0.825rem',
                                            resize: 'vertical',
                                            outline: 'none',
                                        }}
                                    />
                                </div>

                                {/* Category Image */}
                                <div style={{ border: '1px dashed #E8E4DE', borderRadius: '0.75rem', padding: '1rem', backgroundColor: '#FAF9F7' }}>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#444444', marginBottom: '0.5rem' }}>
                                        Category Cover Image
                                    </label>

                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                        <div
                                            style={{
                                                width: '68px',
                                                height: '68px',
                                                borderRadius: '0.5rem',
                                                backgroundColor: 'white',
                                                border: '1px solid #E8E4DE',
                                                overflow: 'hidden',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flexShrink: 0,
                                            }}
                                        >
                                            {(previewImage || (formData.image && getImageUrl(formData.image, 'categories'))) ? (
                                                <img
                                                    src={previewImage || getImageUrl(formData.image, 'categories')}
                                                    alt="Category preview"
                                                    onError={(e) => {
                                                        e.currentTarget.style.display = 'none';
                                                    }}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                />
                                            ) : (
                                                <Tags size={22} style={{ color: '#C9A36A' }} />
                                            )}
                                        </div>

                                        <div style={{ flex: 1, minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                            <input
                                                type="text"
                                                value={formData.image}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setFormData({ ...formData, image: val });
                                                    setPreviewImage(val ? getImageUrl(val, 'categories') : '');
                                                }}
                                                placeholder="Paste URL, filename (from R2 categories/), or upload file..."
                                                style={{
                                                    width: '100%',
                                                    padding: '0.6rem 0.85rem',
                                                    borderRadius: '0.5rem',
                                                    border: '1px solid #E8E4DE',
                                                    fontFamily: 'Poppins, sans-serif',
                                                    fontSize: '0.8rem',
                                                    backgroundColor: 'white',
                                                }}
                                            />

                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                <label
                                                    style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '0.375rem',
                                                        alignSelf: 'flex-start',
                                                        padding: '0.45rem 0.85rem',
                                                        backgroundColor: 'white',
                                                        border: '1px solid #C9A36A',
                                                        color: '#C9A36A',
                                                        borderRadius: '0.375rem',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 600,
                                                        fontFamily: 'Poppins, sans-serif',
                                                        cursor: isUploading ? 'not-allowed' : 'pointer',
                                                    }}
                                                >
                                                    <UploadCloud size={14} />
                                                    {isUploading ? 'Uploading...' : 'Upload Image File'}
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        disabled={isUploading}
                                                        onChange={handleFileUpload}
                                                        style={{ display: 'none' }}
                                                    />
                                                </label>
                                                <span style={{ fontSize: '0.7rem', color: '#888888' }}>
                                                    Uploads directly to Cloudflare R2 <code>categories/</code> folder.
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#444444', marginBottom: '0.35rem' }}>
                                            Display Order
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={formData.display_order}
                                            onChange={(e) => setFormData({ ...formData, display_order: e.target.value })}
                                            style={{
                                                width: '100%',
                                                padding: '0.65rem 0.85rem',
                                                borderRadius: '0.5rem',
                                                border: '1px solid #E8E4DE',
                                                fontFamily: 'Poppins, sans-serif',
                                                fontSize: '0.825rem',
                                                outline: 'none',
                                            }}
                                        />
                                    </div>

                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', fontFamily: 'Poppins, sans-serif', cursor: 'pointer', marginTop: '1.25rem' }}>
                                        <input
                                            type="checkbox"
                                            checked={formData.is_active}
                                            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                        />
                                        Active / Visible on Storefront
                                    </label>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', borderTop: '1px solid #E8E4DE', paddingTop: '1.25rem', marginTop: '0.5rem' }}>
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        style={{
                                            padding: '0.65rem 1.25rem',
                                            borderRadius: '0.5rem',
                                            border: '1px solid #E8E4DE',
                                            backgroundColor: 'white',
                                            fontFamily: 'Poppins, sans-serif',
                                            fontSize: '0.8rem',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={createMutation.isPending || updateMutation.isPending}
                                        style={{
                                            padding: '0.65rem 1.5rem',
                                            borderRadius: '0.5rem',
                                            border: 'none',
                                            backgroundColor: '#C9A36A',
                                            color: 'var(--color-primary)',
                                            fontFamily: 'Poppins, sans-serif',
                                            fontSize: '0.85rem',
                                            fontWeight: 650,
                                            cursor: 'pointer',
                                            boxShadow: '0 4px 12px rgba(201, 163, 106, 0.25)',
                                        }}
                                    >
                                        {createMutation.isPending || updateMutation.isPending
                                            ? 'Saving to Supabase...'
                                            : (editingCategory ? 'Save Changes' : 'Create Category')}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
