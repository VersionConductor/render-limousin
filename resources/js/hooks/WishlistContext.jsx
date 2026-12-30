import { toast } from '@/utils/sweetalert';
import React, { createContext, useContext, useState, useEffect } from 'react';

export const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
    const [wishlist, setWishlist] = useState(() => {
        try {
            const saved = localStorage.getItem('limousine_wishlist');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem('limousine_wishlist', JSON.stringify(wishlist));
        } catch (e) {
            console.error('Error saving wishlist to localStorage:', e);
        }
    }, [wishlist]);

    const toggleWishlist = (product) => {
        if (!product || !product.id) return;
        setWishlist((prev) => {
            const exists = prev.some((item) => item.id === product.id);
            if (exists) {
                toast.info(`"${product.name || 'Item'}" removed from wishlist.`);
                return prev.filter((item) => item.id !== product.id);
            }
            toast.success(`"${product.name || 'Item'}" added to your wishlist!`);
            return [...prev, product];
        });
    };

    const removeFromWishlist = (productId) => {
        setWishlist((prev) => {
            const item = prev.find((p) => p.id === productId);
            if (item) {
                toast.info(`"${item.name || 'Item'}" removed from wishlist.`);
            }
            return prev.filter((p) => p.id !== productId);
        });
    };

    const isWishlisted = (productId) => {
        return wishlist.some((item) => item.id === productId);
    };

    const clearWishlist = () => {
        setWishlist([]);
    };

    return (
        <WishlistContext.Provider
            value={{
                wishlist,
                toggleWishlist,
                removeFromWishlist,
                isWishlisted,
                clearWishlist,
                wishlistCount: wishlist.length,
            }}
        >
            {children}
        </WishlistContext.Provider>
    );
}

export function useWishlist() {
    const context = useContext(WishlistContext);
    if (!context) {
        throw new Error('useWishlist must be used within a WishlistProvider');
    }
    return context;
}
