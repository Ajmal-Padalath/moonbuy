import { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';
const WishlistContext = createContext(undefined);
const WISHLIST_KEY = 'sh_wishlist';
export function WishlistProvider({ children }) {
    const [wishlist, setWishlist] = useState([]);
    useEffect(() => {
        try {
            const saved = localStorage.getItem(WISHLIST_KEY);
            if (saved)
                setWishlist(JSON.parse(saved));
        }
        catch {
            // ignore
        }
    }, []);
    useEffect(() => {
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    }, [wishlist]);
    const addToWishlist = (product) => {
        setWishlist(prev => [...prev, product.id]);
        toast.success('Added to wishlist ♥', {
            description: product.name,
        });
    };
    const removeFromWishlist = (productId) => {
        setWishlist(prev => prev.filter(id => id !== productId));
        toast.info('Removed from wishlist');
    };
    const toggleWishlist = (product) => {
        if (wishlist.includes(product.id)) {
            removeFromWishlist(product.id);
        }
        else {
            addToWishlist(product);
        }
    };
    const isWishlisted = (productId) => wishlist.includes(productId);
    const clearWishlist = () => {
        setWishlist([]);
        toast.info('Wishlist cleared');
    };
    return (<WishlistContext.Provider value={{
            wishlist,
            addToWishlist,
            removeFromWishlist,
            toggleWishlist,
            isWishlisted,
            clearWishlist,
            count: wishlist.length,
        }}>
      {children}
    </WishlistContext.Provider>);
}
export function useWishlist() {
    const context = useContext(WishlistContext);
    if (!context)
        throw new Error('useWishlist must be used within WishlistProvider');
    return context;
}
