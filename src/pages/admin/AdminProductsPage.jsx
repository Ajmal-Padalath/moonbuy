import { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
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
    Package,
    Tags,
    AlertCircle,
    RefreshCw,
    ExternalLink,
    ZoomIn,
    ZoomOut,
    RotateCcw
} from 'lucide-react';
import { toast } from 'sonner';
import { useProducts, useCreateProduct, useUpdateProduct, useDeleteProduct, useCategories } from '@/hooks/useShop';
import { formatPrice, getImageUrl, slugify } from '@/lib/utils';
import { productsApi } from '@/services/api';

const DEFAULT_CATEGORIES = [
    { id: 'necklaces', label: 'Necklaces' },
    { id: 'earrings', label: 'Earrings' },
    { id: 'bracelets', label: 'Bracelets' },
    { id: 'rings', label: 'Rings' },
    { id: 'anklets', label: 'Anklets' },
    { id: 'gift-sets', label: 'Gift Sets' },
];

export default function AdminProductsPage() {
    // Queries & Mutations
    const { data: rawProducts = [], isLoading, refetch } = useProducts();
    const { data: fetchedCategories = [] } = useCategories();
    const createMutation = useCreateProduct();
    const updateMutation = useUpdateProduct();
    const deleteMutation = useDeleteProduct();

    const categoriesList = useMemo(() => {
        if (fetchedCategories && fetchedCategories.length > 0) return fetchedCategories;
        return DEFAULT_CATEGORIES;
    }, [fetchedCategories]);

    const categoryNameMap = useMemo(() => {
        const map = {};
        categoriesList.forEach(cat => {
            const key = (cat.slug || cat.id || '').toLowerCase();
            if (key) map[key] = cat.name || cat.label || key;
        });
        return map;
    }, [categoriesList]);

    // UI state
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [stockFilter, setStockFilter] = useState('all'); // all, instock, lowstock, outofstock
    const [statusFilter, setStatusFilter] = useState('all'); // all, active, inactive
    
    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [previewImage, setPreviewImage] = useState('');

    // Image Zoom Lightbox state
    const [zoomImageData, setZoomImageData] = useState(null);
    const [zoomScale, setZoomScale] = useState(1);
    const [zoomOffset, setZoomOffset] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const panOriginRef = useRef({ x: 0, y: 0, offsetX: 0, offsetY: 0, moved: false });
    const zoomViewportRef = useRef(null);

    const openImageZoom = (url, title) => {
        if (!url) return;
        setZoomImageData({ url, title: title || 'Product Image' });
        setZoomScale(1);
        setZoomOffset({ x: 0, y: 0 });
        setIsPanning(false);
    };

    const closeImageZoom = () => {
        setZoomImageData(null);
        setZoomScale(1);
        setZoomOffset({ x: 0, y: 0 });
        setIsPanning(false);
    };

    const adjustZoom = (delta) => {
        setZoomScale((prev) => {
            const next = Math.min(4, Math.max(1, Number((prev + delta).toFixed(2))));
            if (next === 1) setZoomOffset({ x: 0, y: 0 });
            return next;
        });
    };

    const resetZoom = () => {
        setZoomScale(1);
        setZoomOffset({ x: 0, y: 0 });
    };

    useEffect(() => {
        if (!zoomImageData) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') closeImageZoom();
            else if (e.key === '+' || e.key === '=') adjustZoom(0.5);
            else if (e.key === '-') adjustZoom(-0.5);
            else if (e.key === '0') resetZoom();
        };
        window.addEventListener('keydown', handleKeyDown);

        const viewport = zoomViewportRef.current;
        const handleWheel = (e) => {
            e.preventDefault();
            adjustZoom(e.deltaY < 0 ? 0.25 : -0.25);
        };
        viewport?.addEventListener('wheel', handleWheel, { passive: false });

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            viewport?.removeEventListener('wheel', handleWheel);
        };
    }, [zoomImageData]);

    // Product Form State
    const initialFormState = {
        name: '',
        slug: '',
        sku: '',
        category: 'necklaces',
        price: '',
        offer_price: '',
        stock_quantity: 10,
        in_stock: true,
        is_active: true,
        is_featured: false,
        is_new_arrival: false,
        is_best_seller: false,
        short_description: '',
        description: '',
        image: '',
        images: [],
        specifications: {
            'Material': 'Skin-friendly Alloy',
            'Plating': '22K Micro Gold Plating',
        },
    };
    const [formData, setFormData] = useState(initialFormState);
    const [newSpecKey, setNewSpecKey] = useState('');
    const [newSpecVal, setNewSpecVal] = useState('');

    // Filtered products list
    const filteredProducts = useMemo(() => {
        return rawProducts.filter(p => {
            const matchesSearch = searchTerm === '' ||
                p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (p.sku && p.sku.toLowerCase().includes(searchTerm.toLowerCase())) ||
                p.category.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesCategory = selectedCategory === 'all' || p.category.toLowerCase() === selectedCategory.toLowerCase();

            let matchesStock = true;
            const qty = Number(p.stock_quantity) || 0;
            if (stockFilter === 'instock') matchesStock = p.in_stock && qty > 0;
            else if (stockFilter === 'lowstock') matchesStock = qty > 0 && qty <= 5;
            else if (stockFilter === 'outofstock') matchesStock = qty === 0 || !p.in_stock;

            let matchesStatus = true;
            if (statusFilter === 'active') matchesStatus = p.is_active !== false;
            else if (statusFilter === 'inactive') matchesStatus = p.is_active === false;

            return matchesSearch && matchesCategory && matchesStock && matchesStatus;
        });
    }, [rawProducts, searchTerm, selectedCategory, stockFilter, statusFilter]);

    // Handle Open Create Modal
    const handleOpenCreate = () => {
        setEditingProduct(null);
        const defaultCat = categoriesList[0]?.slug || categoriesList[0]?.id || 'necklaces';
        setFormData({
            ...initialFormState,
            category: defaultCat,
        });
        setPreviewImage('');
        setIsModalOpen(true);
    };

    // Handle Open Edit Modal
    const handleOpenEdit = (product) => {
        setEditingProduct(product);
        const initialImg = product.image || '';
        setPreviewImage(initialImg ? getImageUrl(initialImg, 'products') : '');
        setFormData({
            name: product.name || '',
            slug: product.slug || '',
            sku: product.sku || '',
            category: product.category || 'necklaces',
            price: product.price ?? '',
            offer_price: product.offer_price ?? '',
            stock_quantity: product.stock_quantity ?? 10,
            in_stock: product.in_stock !== false,
            is_active: product.is_active !== false,
            is_featured: !!product.is_featured,
            is_new_arrival: !!product.is_new_arrival,
            is_best_seller: !!product.is_best_seller,
            short_description: product.short_description || '',
            description: product.description || '',
            image: initialImg,
            images: initialImg ? [initialImg] : [],
            specifications: product.specifications && typeof product.specifications === 'object' ? { ...product.specifications } : {},
        });
        setIsModalOpen(true);
    };

    // Handle Toggle Active/Inactive directly from row
    const handleToggleActive = async (product) => {
        const nextState = !product.is_active;
        try {
            await updateMutation.mutateAsync({
                id: product.id,
                data: { is_active: nextState }
            });
            toast.success(`Product "${product.name}" marked as ${nextState ? 'Active' : 'Deactivated'}`);
        } catch {
            toast.error('Failed to update product status');
        }
    };

    // Handle Delete
    const handleDelete = async (id) => {
        try {
            await deleteMutation.mutateAsync(id);
            toast.success('Product deleted successfully');
            setDeleteConfirmId(null);
        } catch {
            toast.error('Failed to delete product');
        }
    };

    // Handle Image Upload with Persistent Preview
    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;

        // Instant local preview via Blob URL
        const localPreviewUrl = URL.createObjectURL(file);
        setPreviewImage(localPreviewUrl);

        // Also read as persistent Base64 Data URL so it stays in memory indefinitely
        const reader = new FileReader();
        reader.onload = (uploadEvt) => {
            const dataUrl = uploadEvt.target?.result;
            if (dataUrl) {
                setPreviewImage(dataUrl);
            }
        };
        reader.readAsDataURL(file);

        setIsUploading(true);
        try {
            const res = await productsApi.uploadImage(file);
            if (res.success && res.url) {
                setFormData(prev => ({
                    ...prev,
                    image: res.url,
                    images: [res.url],
                }));
                // Keep the verified local preview active in memory so UI never reverts to old image
                toast.success('Product image uploaded successfully!');
            }
        } catch {
            toast.error('Failed to upload image. Please try again or paste image URL.');
        } finally {
            setIsUploading(false);
        }
    };

    // Handle Specification Key/Value Add
    const handleAddSpec = () => {
        if (!newSpecKey.trim() || !newSpecVal.trim()) return;
        setFormData(prev => ({
            ...prev,
            specifications: {
                ...prev.specifications,
                [newSpecKey.trim()]: newSpecVal.trim(),
            }
        }));
        setNewSpecKey('');
        setNewSpecVal('');
    };

    // Handle Specification Remove
    const handleRemoveSpec = (keyToRemove) => {
        setFormData(prev => {
            const nextSpecs = { ...prev.specifications };
            delete nextSpecs[keyToRemove];
            return { ...prev, specifications: nextSpecs };
        });
    };

    // Handle Form Submit
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (isUploading) {
            toast.error('Please wait until the image upload finishes.');
            return;
        }

        if (!formData.name.trim()) {
            toast.error('Product Name is required');
            return;
        }
        if (!formData.price || Number(formData.price) <= 0) {
            toast.error('Valid Product Price is required');
            return;
        }

        const computedSlug = formData.slug.trim() ? slugify(formData.slug) : slugify(formData.name);
        const trimmedImage = (formData.image || '').trim();

        const payload = {
            ...formData,
            slug: computedSlug,
            image: trimmedImage,
            images: trimmedImage ? [trimmedImage] : [],
            price: Number(formData.price),
            offer_price: formData.offer_price !== '' && formData.offer_price !== null ? Number(formData.offer_price) : null,
            stock_quantity: Number(formData.stock_quantity) || 0,
            in_stock: formData.in_stock && Number(formData.stock_quantity) > 0,
        };

        try {
            if (editingProduct) {
                await updateMutation.mutateAsync({
                    id: editingProduct.id,
                    data: payload,
                });
                toast.success(`Product "${payload.name}" updated successfully!`);
            } else {
                await createMutation.mutateAsync(payload);
                toast.success(`Product "${payload.name}" created and added!`);
            }
            setIsModalOpen(false);
        } catch (err) {
            toast.error(err?.message || 'Failed to save product');
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.5rem', fontWeight: 500, color: 'var(--color-primary)' }}>
                        Product Management
                    </h1>
                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.825rem', color: '#666666' }}>
                        Manage inventory, prices, images, discounts, and real-time product availability stored in Supabase.
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <Link
                        to="/admin/categories"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            padding: '0.65rem 1rem',
                            backgroundColor: 'white',
                            border: '1px solid #C9A36A',
                            borderRadius: '0.5rem',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            fontFamily: 'Poppins, sans-serif',
                            textDecoration: 'none',
                            color: '#C9A36A',
                        }}
                    >
                        <Tags size={14} /> Manage Categories
                    </Link>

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
                        <Plus size={16} /> Add Product
                    </button>
                </div>
            </div>

            {/* Filter and Search Bar */}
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
                {/* Search */}
                <div style={{ position: 'relative', flex: '1', minWidth: '240px' }}>
                    <Search
                        size={16}
                        style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#888888' }}
                    />
                    <input
                        type="text"
                        placeholder="Search products by name, SKU, or category..."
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

                {/* Filters */}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    {/* Category Filter */}
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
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
                        <option value="all">All Categories</option>
                        {categoriesList.map(cat => (
                            <option key={cat.id || cat.slug} value={cat.slug || cat.id}>
                                {cat.name || cat.label}
                            </option>
                        ))}
                    </select>

                    {/* Stock Filter */}
                    <select
                        value={stockFilter}
                        onChange={(e) => setStockFilter(e.target.value)}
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
                        <option value="all">All Stock Statuses</option>
                        <option value="instock">In Stock</option>
                        <option value="lowstock">Low Stock (≤ 5)</option>
                        <option value="outofstock">Out of Stock</option>
                    </select>

                    {/* Status Filter */}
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
                        <option value="inactive">Deactivated</option>
                    </select>
                </div>
            </div>

            {/* Products Table */}
            <div style={{ backgroundColor: 'white', borderRadius: '1rem', border: '1px solid #E8E4DE', overflowX: 'auto' }}>
                {isLoading ? (
                    <div style={{ padding: '4rem', textAlign: 'center' }}>
                        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.85rem', color: '#888888' }}>
                            Loading live products from Supabase...
                        </p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                        <Package size={44} style={{ color: '#E8DCCB', margin: '0 auto 1rem' }} />
                        <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.5rem', color: 'var(--color-primary)' }}>
                            No Products Found
                        </h3>
                        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', color: '#888888', marginTop: '0.5rem' }}>
                            {searchTerm || selectedCategory !== 'all' || stockFilter !== 'all'
                                ? 'No products match your current search/filter criteria.'
                                : 'Start by adding your first product to Supabase.'}
                        </p>
                    </div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '850px' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #E8E4DE', backgroundColor: '#FAF9F7' }}>
                                <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Product</th>
                                <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Category</th>
                                <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Price & Offer</th>
                                <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Inventory</th>
                                <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888' }}>Status</th>
                                <th style={{ padding: '1rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: '#888888', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.map((p) => {
                                const hasOffer = p.offer_price && Number(p.offer_price) < Number(p.price);
                                const qty = Number(p.stock_quantity) || 0;
                                const isLowStock = qty > 0 && qty <= 5;
                                const isOutOfStock = qty === 0 || !p.in_stock;

                                return (
                                    <tr key={p.id} style={{ borderBottom: '1px solid #FAF9F7' }}>
                                        {/* Product Info with Thumbnail */}
                                        <td style={{ padding: '1.25rem 1.5rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                {getImageUrl(p.image, 'products') ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => openImageZoom(getImageUrl(p.image, 'products'), p.name)}
                                                        title="Click to zoom image"
                                                        aria-label={`Zoom image for ${p.name}`}
                                                        className="group relative"
                                                        style={{
                                                            width: '48px',
                                                            height: '48px',
                                                            padding: 0,
                                                            borderRadius: '0.5rem',
                                                            overflow: 'hidden',
                                                            backgroundColor: '#F5F3F0',
                                                            border: '1px solid #E8E4DE',
                                                            flexShrink: 0,
                                                            cursor: 'zoom-in',
                                                        }}
                                                    >
                                                        <img
                                                            src={getImageUrl(p.image, 'products')}
                                                            alt={p.name}
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = 'none';
                                                            }}
                                                            style={{
                                                                width: '100%',
                                                                height: '100%',
                                                                objectFit: 'cover',
                                                                display: 'block',
                                                            }}
                                                        />
                                                        <span
                                                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                                                            style={{
                                                                position: 'absolute',
                                                                inset: 0,
                                                                backgroundColor: 'rgba(46, 35, 28, 0.42)',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                color: 'white',
                                                            }}
                                                        >
                                                            <ZoomIn size={16} />
                                                        </span>
                                                    </button>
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
                                                        <Package size={18} />
                                                    </div>
                                                )}
                                                <div>
                                                    <h4 style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                                        {p.name}
                                                    </h4>
                                                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.2rem' }}>
                                                        <span style={{ fontSize: '0.7rem', color: '#888888', fontFamily: 'Poppins, sans-serif' }}>
                                                            SKU: {p.sku || p.id}
                                                        </span>
                                                        {p.is_best_seller && (
                                                            <span style={{ fontSize: '0.625rem', backgroundColor: '#FFFDE7', color: '#F57F17', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: 600 }}>
                                                                Best Seller
                                                            </span>
                                                        )}
                                                        {p.is_featured && (
                                                            <span style={{ fontSize: '0.625rem', backgroundColor: '#E8F5E9', color: '#2E7D32', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: 600 }}>
                                                                Featured
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Category */}
                                        <td style={{ padding: '1.25rem 1.5rem', fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', color: '#555555', textTransform: 'capitalize' }}>
                                            {categoryNameMap[(p.category || '').toLowerCase()] || p.category}
                                        </td>

                                        {/* Price */}
                                        <td style={{ padding: '1.25rem 1.5rem', fontFamily: 'Poppins, sans-serif' }}>
                                            <div>
                                                <strong style={{ fontSize: '0.875rem', color: 'var(--color-primary)' }}>
                                                    {formatPrice(hasOffer ? p.offer_price : p.price)}
                                                </strong>
                                                {hasOffer && (
                                                    <span style={{ fontSize: '0.75rem', color: '#888888', textDecoration: 'line-through', marginLeft: '0.5rem' }}>
                                                        {formatPrice(p.price)}
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        {/* Inventory */}
                                        <td style={{ padding: '1.25rem 1.5rem', fontFamily: 'Poppins, sans-serif' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <span
                                                    style={{
                                                        width: '8px',
                                                        height: '8px',
                                                        borderRadius: '50%',
                                                        backgroundColor: isOutOfStock ? '#E53935' : (isLowStock ? '#FB8C00' : '#43A047'),
                                                    }}
                                                />
                                                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: isOutOfStock ? '#E53935' : (isLowStock ? '#FB8C00' : '#333333') }}>
                                                    {qty} units
                                                </span>
                                            </div>
                                        </td>

                                        {/* Active / Inactive Status */}
                                        <td style={{ padding: '1.25rem 1.5rem' }}>
                                            <button
                                                onClick={() => handleToggleActive(p)}
                                                title={p.is_active !== false ? 'Click to deactivate' : 'Click to publish'}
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
                                                    backgroundColor: p.is_active !== false ? '#E8F5E9' : '#FFEBEE',
                                                    color: p.is_active !== false ? '#2E7D32' : '#C62828',
                                                    transition: 'all 0.2s',
                                                }}
                                            >
                                                {p.is_active !== false ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                                                {p.is_active !== false ? 'Active' : 'Inactive'}
                                            </button>
                                        </td>

                                        {/* Actions */}
                                        <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                                            <div style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
                                                <a
                                                    href={`/product/${p.slug}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    title="View on Live Store"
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
                                                    onClick={() => handleOpenEdit(p)}
                                                    title="Edit Product"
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
                                                    onClick={() => setDeleteConfirmId(p.id)}
                                                    title="Delete Product"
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
                {deleteConfirmId && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                        <div
                            onClick={() => setDeleteConfirmId(null)}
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
                                Confirm Delete
                            </h3>
                            <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.8rem', color: '#666666', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
                                Are you sure you want to permanently delete this product from Supabase? This action cannot be undone.
                            </p>
                            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                                <button
                                    onClick={() => setDeleteConfirmId(null)}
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
                                    onClick={() => handleDelete(deleteConfirmId)}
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
                                    Yes, Delete Product
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ADD / EDIT PRODUCT MODAL */}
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
                                maxWidth: '750px',
                                width: '100%',
                                maxHeight: '90vh',
                                overflowY: 'auto',
                                boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
                            }}
                        >
                            {/* Modal Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E8E4DE', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                                <div>
                                    <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.75rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                                        {editingProduct ? 'Edit Product' : 'Add New Product'}
                                    </h2>
                                    <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '0.75rem', color: '#888888' }}>
                                        {editingProduct ? `Updating product ID: ${editingProduct.id}` : 'Fill in jewellery item details to publish into Supabase database.'}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888888' }}
                                >
                                    <X size={22} />
                                </button>
                            </div>

                            {/* Form */}
                            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                {/* Basic Info Row */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#444444', marginBottom: '0.35rem' }}>
                                            Product Name *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="e.g. Handcrafted Kundan Choker Set"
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
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#444444' }}>
                                                Category *
                                            </label>
                                            <Link
                                                to="/admin/categories"
                                                onClick={() => setIsModalOpen(false)}
                                                style={{ fontSize: '0.7rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#C9A36A', textDecoration: 'none' }}
                                            >
                                                + Add / Manage Categories
                                            </Link>
                                        </div>
                                        <select
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            style={{
                                                width: '100%',
                                                padding: '0.65rem 0.85rem',
                                                borderRadius: '0.5rem',
                                                border: '1px solid #E8E4DE',
                                                fontFamily: 'Poppins, sans-serif',
                                                fontSize: '0.825rem',
                                                backgroundColor: 'white',
                                                outline: 'none',
                                            }}
                                        >
                                            {categoriesList.map(cat => (
                                                <option key={cat.id || cat.slug} value={cat.slug || cat.id}>
                                                    {cat.name || cat.label}
                                                </option>
                                            ))}
                                            {formData.category && !categoriesList.some(c => (c.slug || c.id || '').toLowerCase() === formData.category.toLowerCase()) && (
                                                <option value={formData.category}>{formData.category}</option>
                                            )}
                                        </select>
                                    </div>
                                </div>

                                {/* Slug and SKU */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#444444', marginBottom: '0.35rem' }}>
                                            URL Slug (Auto-generated if blank)
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.slug}
                                            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                            placeholder="e.g. kundan-choker-set"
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
                                            SKU Code
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.sku}
                                            onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                            placeholder="e.g. SH-NECK-102"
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

                                {/* Pricing and Stock */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#444444', marginBottom: '0.35rem' }}>
                                            Regular Price (₹) *
                                        </label>
                                        <input
                                            type="number"
                                            required
                                            min="0"
                                            step="0.01"
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                            placeholder="1299"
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
                                            Discount / Offer Price (₹)
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={formData.offer_price}
                                            onChange={(e) => setFormData({ ...formData, offer_price: e.target.value })}
                                            placeholder="999 (Optional)"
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
                                            Stock Quantity
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={formData.stock_quantity}
                                            onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                                            placeholder="15"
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

                                {/* Images Section */}
                                <div style={{ border: '1px dashed #E8E4DE', borderRadius: '0.75rem', padding: '1rem', backgroundColor: '#FAF9F7' }}>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#444444', marginBottom: '0.5rem' }}>
                                        Product Image
                                    </label>

                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                        {/* Image Preview with Fallback & Zoom */}
                                        {(() => {
                                            const activeFormImg = previewImage || (formData.image && getImageUrl(formData.image, 'products')) || '';
                                            return (
                                                <>
                                                    <div
                                                        onClick={() => activeFormImg && openImageZoom(activeFormImg, formData.name || 'Product Preview')}
                                                        title={activeFormImg ? 'Click to zoom image' : undefined}
                                                        className={activeFormImg ? 'group relative' : ''}
                                                        style={{
                                                            width: '72px',
                                                            height: '72px',
                                                            borderRadius: '0.5rem',
                                                            backgroundColor: 'white',
                                                            border: '1px solid #E8E4DE',
                                                            overflow: 'hidden',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            flexShrink: 0,
                                                            cursor: activeFormImg ? 'zoom-in' : 'default',
                                                        }}
                                                    >
                                                        {activeFormImg ? (
                                                            <>
                                                                <img
                                                                    src={activeFormImg}
                                                                    alt="Preview"
                                                                    onError={(e) => {
                                                                        e.currentTarget.style.display = 'none';
                                                                    }}
                                                                    style={{
                                                                        width: '100%',
                                                                        height: '100%',
                                                                        objectFit: 'cover',
                                                                    }}
                                                                />
                                                                <span
                                                                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                                                                    style={{
                                                                        position: 'absolute',
                                                                        inset: 0,
                                                                        backgroundColor: 'rgba(46, 35, 28, 0.42)',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        color: 'white',
                                                                    }}
                                                                >
                                                                    <ZoomIn size={18} />
                                                                </span>
                                                            </>
                                                        ) : (
                                                            <Package size={24} style={{ color: '#C9A36A' }} />
                                                        )}
                                                    </div>

                                                    <div style={{ flex: 1, minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                        <input
                                                            type="text"
                                                            value={formData.image}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                const trimmed = val.trim();
                                                                setFormData({
                                                                    ...formData,
                                                                    image: val,
                                                                    images: trimmed ? [trimmed] : [],
                                                                });
                                                                setPreviewImage(val ? getImageUrl(val, 'products') : '');
                                                            }}
                                                            placeholder="Paste Cloudflare R2 link or upload image file..."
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

                                                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                                                            <label
                                                                style={{
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '0.375rem',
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

                                                            {activeFormImg && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openImageZoom(activeFormImg, formData.name || 'Product Preview')}
                                                                    style={{
                                                                        display: 'inline-flex',
                                                                        alignItems: 'center',
                                                                        gap: '0.35rem',
                                                                        padding: '0.45rem 0.8rem',
                                                                        backgroundColor: 'white',
                                                                        border: '1px solid #E8E4DE',
                                                                        color: '#2E231C',
                                                                        borderRadius: '0.375rem',
                                                                        fontSize: '0.75rem',
                                                                        fontWeight: 600,
                                                                        fontFamily: 'Poppins, sans-serif',
                                                                        cursor: 'pointer',
                                                                    }}
                                                                >
                                                                    <ZoomIn size={14} style={{ color: '#C9A36A' }} />
                                                                    Zoom Image
                                                                </button>
                                                            )}

                                                            <span style={{ fontSize: '0.7rem', color: '#888888' }}>
                                                                Uploads directly to Cloudflare R2 <code>products/</code> folder.
                                                            </span>
                                                        </div>
                                                    </div>
                                                </>
                                            );
                                        })()}
                                    </div>
                                </div>

                                {/* Descriptions */}
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#444444', marginBottom: '0.35rem' }}>
                                        Short Description
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.short_description}
                                        onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                                        placeholder="One-line summary for product card..."
                                        style={{
                                            width: '100%',
                                            padding: '0.65rem 0.85rem',
                                            borderRadius: '0.5rem',
                                            border: '1px solid #E8E4DE',
                                            fontFamily: 'Poppins, sans-serif',
                                            fontSize: '0.825rem',
                                        }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#444444', marginBottom: '0.35rem' }}>
                                        Full Detailed Description
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Full details on craftsmanship, plating, occasions..."
                                        style={{
                                            width: '100%',
                                            padding: '0.65rem 0.85rem',
                                            borderRadius: '0.5rem',
                                            border: '1px solid #E8E4DE',
                                            fontFamily: 'Poppins, sans-serif',
                                            fontSize: '0.825rem',
                                            resize: 'vertical',
                                        }}
                                    />
                                </div>

                                {/* Specifications Editor */}
                                <div style={{ border: '1px solid #E8E4DE', borderRadius: '0.5rem', padding: '1rem' }}>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'Poppins, sans-serif', color: '#444444', marginBottom: '0.5rem' }}>
                                        Product Specifications (Attributes)
                                    </label>

                                    {/* Existing specs */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', marginBottom: '0.75rem' }}>
                                        {Object.entries(formData.specifications).map(([key, val]) => (
                                            <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FAF9F7', padding: '0.375rem 0.75rem', borderRadius: '0.375rem', fontSize: '0.75rem' }}>
                                                <span><strong>{key}:</strong> {val}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveSpec(key)}
                                                    style={{ background: 'none', border: 'none', color: '#E53935', cursor: 'pointer' }}
                                                >
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Add new spec */}
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <input
                                            type="text"
                                            placeholder="Spec Name (e.g. Material)"
                                            value={newSpecKey}
                                            onChange={(e) => setNewSpecKey(e.target.value)}
                                            style={{ flex: 1, padding: '0.45rem 0.65rem', borderRadius: '0.375rem', border: '1px solid #E8E4DE', fontSize: '0.75rem' }}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Spec Value (e.g. Copper Alloy)"
                                            value={newSpecVal}
                                            onChange={(e) => setNewSpecVal(e.target.value)}
                                            style={{ flex: 1, padding: '0.45rem 0.65rem', borderRadius: '0.375rem', border: '1px solid #E8E4DE', fontSize: '0.75rem' }}
                                        />
                                        <button
                                            type="button"
                                            onClick={handleAddSpec}
                                            style={{
                                                padding: '0.45rem 0.85rem',
                                                backgroundColor: '#F0EDE8',
                                                border: '1px solid #E8E4DE',
                                                borderRadius: '0.375rem',
                                                fontSize: '0.75rem',
                                                cursor: 'pointer',
                                                fontFamily: 'Poppins, sans-serif',
                                                fontWeight: 600,
                                            }}
                                        >
                                            Add
                                        </button>
                                    </div>
                                </div>

                                {/* Checkboxes for Flags */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem', paddingTop: '0.5rem' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontFamily: 'Poppins, sans-serif', cursor: 'pointer' }}>
                                        <input
                                            type="checkbox"
                                            checked={formData.is_active}
                                            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                        />
                                        Active / Published
                                    </label>

                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontFamily: 'Poppins, sans-serif', cursor: 'pointer' }}>
                                        <input
                                            type="checkbox"
                                            checked={formData.in_stock}
                                            onChange={(e) => setFormData({ ...formData, in_stock: e.target.checked })}
                                        />
                                        In Stock
                                    </label>

                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontFamily: 'Poppins, sans-serif', cursor: 'pointer' }}>
                                        <input
                                            type="checkbox"
                                            checked={formData.is_featured}
                                            onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                                        />
                                        Featured
                                    </label>

                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontFamily: 'Poppins, sans-serif', cursor: 'pointer' }}>
                                        <input
                                            type="checkbox"
                                            checked={formData.is_best_seller}
                                            onChange={(e) => setFormData({ ...formData, is_best_seller: e.target.checked })}
                                        />
                                        Best Seller
                                    </label>

                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontFamily: 'Poppins, sans-serif', cursor: 'pointer' }}>
                                        <input
                                            type="checkbox"
                                            checked={formData.is_new_arrival}
                                            onChange={(e) => setFormData({ ...formData, is_new_arrival: e.target.checked })}
                                        />
                                        New Arrival
                                    </label>
                                </div>

                                {/* Form Actions */}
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
                                        disabled={isUploading || createMutation.isPending || updateMutation.isPending}
                                        style={{
                                            padding: '0.65rem 1.5rem',
                                            borderRadius: '0.5rem',
                                            border: 'none',
                                            backgroundColor: '#C9A36A',
                                            color: 'var(--color-primary)',
                                            fontFamily: 'Poppins, sans-serif',
                                            fontSize: '0.85rem',
                                            fontWeight: 650,
                                            cursor: isUploading ? 'not-allowed' : 'pointer',
                                            opacity: isUploading ? 0.65 : 1,
                                            boxShadow: '0 4px 12px rgba(201, 163, 106, 0.25)',
                                        }}
                                    >
                                        {isUploading
                                            ? 'Uploading Image...'
                                            : createMutation.isPending || updateMutation.isPending
                                                ? 'Saving to Supabase...'
                                                : (editingProduct ? 'Save Changes' : 'Create Product')}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Interactive Product Image Zoom Modal */}
            <AnimatePresence>
                {zoomImageData && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={`Zoomed view for ${zoomImageData.title}`}
                        onClick={closeImageZoom}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            backgroundColor: 'rgba(20, 15, 11, 0.84)',
                            backdropFilter: 'blur(4px)',
                            zIndex: 80,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '1rem',
                        }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                width: '100%',
                                maxWidth: '820px',
                                backgroundColor: '#FFFFFF',
                                borderRadius: '1rem',
                                border: '1px solid #E8E4DE',
                                overflow: 'hidden',
                                boxShadow: '0 25px 60px rgba(0, 0, 0, 0.35)',
                                display: 'flex',
                                flexDirection: 'column',
                            }}
                        >
                            {/* Top Controls Bar */}
                            <div
                                style={{
                                    padding: '0.85rem 1.25rem',
                                    borderBottom: '1px solid #E8E4DE',
                                    backgroundColor: '#FAF9F7',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '1rem',
                                    flexWrap: 'wrap',
                                }}
                            >
                                <div style={{ minWidth: 0 }}>
                                    <h3
                                        style={{
                                            fontFamily: 'Cormorant Garamond, serif',
                                            fontSize: '1.25rem',
                                            fontWeight: 600,
                                            color: '#2E231C',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                        }}
                                    >
                                        {zoomImageData.title}
                                    </h3>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <button
                                        type="button"
                                        onClick={() => adjustZoom(-0.5)}
                                        disabled={zoomScale <= 1}
                                        title="Zoom Out (-)"
                                        aria-label="Zoom Out"
                                        style={{
                                            padding: '0.4rem 0.55rem',
                                            borderRadius: '0.45rem',
                                            border: '1px solid #E8E4DE',
                                            backgroundColor: 'white',
                                            color: '#2E231C',
                                            cursor: zoomScale <= 1 ? 'not-allowed' : 'pointer',
                                            opacity: zoomScale <= 1 ? 0.45 : 1,
                                            display: 'flex',
                                            alignItems: 'center',
                                        }}
                                    >
                                        <ZoomOut size={16} />
                                    </button>

                                    <span
                                        style={{
                                            minWidth: '52px',
                                            textAlign: 'center',
                                            fontFamily: 'Poppins, sans-serif',
                                            fontSize: '0.78rem',
                                            fontWeight: 600,
                                            color: '#2E231C',
                                        }}
                                    >
                                        {Math.round(zoomScale * 100)}%
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() => adjustZoom(0.5)}
                                        disabled={zoomScale >= 4}
                                        title="Zoom In (+)"
                                        aria-label="Zoom In"
                                        style={{
                                            padding: '0.4rem 0.55rem',
                                            borderRadius: '0.45rem',
                                            border: '1px solid #E8E4DE',
                                            backgroundColor: 'white',
                                            color: '#2E231C',
                                            cursor: zoomScale >= 4 ? 'not-allowed' : 'pointer',
                                            opacity: zoomScale >= 4 ? 0.45 : 1,
                                            display: 'flex',
                                            alignItems: 'center',
                                        }}
                                    >
                                        <ZoomIn size={16} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={resetZoom}
                                        disabled={zoomScale === 1 && zoomOffset.x === 0 && zoomOffset.y === 0}
                                        title="Reset Zoom (0)"
                                        aria-label="Reset Zoom"
                                        style={{
                                            padding: '0.4rem 0.65rem',
                                            borderRadius: '0.45rem',
                                            border: '1px solid #E8E4DE',
                                            backgroundColor: 'white',
                                            color: '#2E231C',
                                            fontFamily: 'Poppins, sans-serif',
                                            fontSize: '0.72rem',
                                            fontWeight: 500,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.3rem',
                                            cursor: zoomScale === 1 ? 'default' : 'pointer',
                                            opacity: zoomScale === 1 ? 0.5 : 1,
                                        }}
                                    >
                                        <RotateCcw size={13} />
                                        Reset
                                    </button>

                                    <button
                                        type="button"
                                        onClick={closeImageZoom}
                                        title="Close (Esc)"
                                        aria-label="Close Zoom Preview"
                                        style={{
                                            marginLeft: '0.25rem',
                                            padding: '0.4rem',
                                            borderRadius: '0.45rem',
                                            border: 'none',
                                            backgroundColor: 'transparent',
                                            color: '#666666',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                        }}
                                    >
                                        <X size={20} />
                                    </button>
                                </div>
                            </div>

                            {/* Interactive Zoomable Viewport */}
                            <div
                                ref={zoomViewportRef}
                                onMouseDown={(e) => {
                                    panOriginRef.current = {
                                        x: e.clientX,
                                        y: e.clientY,
                                        offsetX: zoomOffset.x,
                                        offsetY: zoomOffset.y,
                                        moved: false,
                                    };
                                    if (zoomScale > 1) setIsPanning(true);
                                }}
                                onMouseMove={(e) => {
                                    if (!isPanning || zoomScale <= 1) return;
                                    const dx = e.clientX - panOriginRef.current.x;
                                    const dy = e.clientY - panOriginRef.current.y;
                                    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
                                        panOriginRef.current.moved = true;
                                    }
                                    setZoomOffset({
                                        x: panOriginRef.current.offsetX + dx,
                                        y: panOriginRef.current.offsetY + dy,
                                    });
                                }}
                                onMouseUp={() => setIsPanning(false)}
                                onMouseLeave={() => setIsPanning(false)}
                                onClick={() => {
                                    if (panOriginRef.current.moved) return;
                                    if (zoomScale > 1) {
                                        resetZoom();
                                    } else {
                                        setZoomScale(2);
                                    }
                                }}
                                style={{
                                    height: 'min(68vh, 540px)',
                                    backgroundColor: '#F5F3F0',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    overflow: 'hidden',
                                    userSelect: 'none',
                                    cursor: zoomScale > 1 ? (isPanning ? 'grabbing' : 'grab') : 'zoom-in',
                                }}
                            >
                                <img
                                    src={zoomImageData.url}
                                    alt={zoomImageData.title}
                                    draggable={false}
                                    style={{
                                        maxWidth: '100%',
                                        maxHeight: '100%',
                                        objectFit: 'contain',
                                        transform: `translate(${zoomOffset.x}px, ${zoomOffset.y}px) scale(${zoomScale})`,
                                        transition: isPanning ? 'none' : 'transform 0.18s ease-out',
                                        pointerEvents: 'none',
                                    }}
                                />
                            </div>

                            {/* Bottom Helper Bar */}
                            <div
                                style={{
                                    padding: '0.55rem 1.25rem',
                                    backgroundColor: '#FAF9F7',
                                    borderTop: '1px solid #E8E4DE',
                                    textAlign: 'center',
                                    fontFamily: 'Poppins, sans-serif',
                                    fontSize: '0.72rem',
                                    color: '#888888',
                                }}
                            >
                                Click image or scroll mouse wheel to zoom · Drag when zoomed to inspect details · Press Esc to close
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
