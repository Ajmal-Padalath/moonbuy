import { createContext, useContext, useReducer, useEffect } from 'react';
import { toast } from 'sonner';
const CartContext = createContext(undefined);
function calculateTotals(items) {
    const total = items.reduce((sum, item) => {
        const price = item.product.offer_price ?? item.product.price;
        return sum + price * item.quantity;
    }, 0);
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    return { total, itemCount };
}
function cartReducer(state, action) {
    switch (action.type) {
        case 'ADD_ITEM': {
            const existing = state.items.find(item => item.product.id === action.payload.id);
            let newItems;
            if (existing) {
                newItems = state.items.map(item => item.product.id === action.payload.id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item);
            }
            else {
                newItems = [...state.items, { product: action.payload, quantity: 1 }];
            }
            return { items: newItems, ...calculateTotals(newItems) };
        }
        case 'REMOVE_ITEM': {
            const newItems = state.items.filter(item => item.product.id !== action.payload);
            return { items: newItems, ...calculateTotals(newItems) };
        }
        case 'UPDATE_QUANTITY': {
            const newItems = action.payload.quantity <= 0
                ? state.items.filter(item => item.product.id !== action.payload.productId)
                : state.items.map(item => item.product.id === action.payload.productId
                    ? { ...item, quantity: action.payload.quantity }
                    : item);
            return { items: newItems, ...calculateTotals(newItems) };
        }
        case 'CLEAR_CART':
            return { items: [], total: 0, itemCount: 0 };
        case 'HYDRATE': {
            return { items: action.payload, ...calculateTotals(action.payload) };
        }
        default:
            return state;
    }
}
const CART_STORAGE_KEY = 'sh_cart';

function getInitialCartState() {
    try {
        const saved = localStorage.getItem(CART_STORAGE_KEY);
        if (saved) {
            const items = JSON.parse(saved);
            if (Array.isArray(items) && items.length > 0) {
                return { items, ...calculateTotals(items) };
            }
        }
    } catch {
        // Ignore parse errors
    }
    return { items: [], total: 0, itemCount: 0 };
}

export function CartProvider({ children }) {
    const [state, dispatch] = useReducer(cartReducer, null, getInitialCartState);

    // Persist to localStorage
    useEffect(() => {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items));
    }, [state.items]);
    const addItem = (product) => {
        dispatch({ type: 'ADD_ITEM', payload: product });
    };
    const removeItem = (productId) => {
        dispatch({ type: 'REMOVE_ITEM', payload: productId });
        toast.info('Item removed from cart');
    };
    const updateQuantity = (productId, quantity) => {
        dispatch({ type: 'UPDATE_QUANTITY', payload: { productId, quantity } });
    };
    const clearCart = () => {
        dispatch({ type: 'CLEAR_CART' });
    };
    const isInCart = (productId) => state.items.some(item => item.product.id === productId);
    return (<CartContext.Provider value={{
            ...state,
            addItem,
            removeItem,
            updateQuantity,
            clearCart,
            isInCart,
        }}>
      {children}
    </CartContext.Provider>);
}
export function useCart() {
    const context = useContext(CartContext);
    if (!context)
        throw new Error('useCart must be used within CartProvider');
    return context;
}
