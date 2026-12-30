import CartDrawer from '@/Components/Cart/CartDrawer';
import WishlistDrawer from '@/Components/Wishlist/WishlistDrawer';
import GlobalSearchModal from '@/Components/GlobalSearchModal';
import { useCart } from '@/hooks/CartContext';
import { useWishlist } from '@/hooks/WishlistContext';
import Footer from '@/Pages/partials/Footer';
import Header from '@/Pages/partials/Header';
import { toast } from '@/utils/sweetalert';
import { usePage } from '@inertiajs/react';
import React, { useState, useEffect } from 'react';

function AppLayout({
    children,
    wishlist: propWishlist,
}) {
    const { flash } = usePage().props;
    const [localMobileMenuOpen, setLocalMobileMenuOpen] = useState(false);
    const [localSearchOpen, setLocalSearchOpen] = useState(false);
    const [localCartOpen, setLocalCartOpen] = useState(false);
    const [localWishlistOpen, setLocalWishlistOpen] = useState(false);
    const [localCategory, setLocalCategory] = useState('all');
    const { cart } = useCart();
    const { wishlist: contextWishlist } = useWishlist();
    const wishlist = propWishlist ?? contextWishlist;

    // Show SweetAlert toasts on Laravel flash messages
    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
        if (flash?.warning) {
            toast.warning(flash.warning);
        }
        if (flash?.info) {
            toast.info(flash.info);
        }
    }, [flash]);

    // Global keyboard shortcut CMD+K / CTRL+K for opening search
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setLocalSearchOpen(prev => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <div className="min-h-screen bg-[#FFFFFF] text-slate-900 dark:bg-[#0E1427] dark:text-slate-100 font-sans antialiased selection:bg-indigo-500 selection:text-white transition-colors duration-200">
            <Header
                cart={cart}
                wishlist={wishlist}
                isMobileMenuOpen={localMobileMenuOpen}
                selectedCategory={localCategory}
                setIsCartOpen={setLocalCartOpen}
                setIsWishlistOpen={setLocalWishlistOpen}
                setSelectedCategory={setLocalCategory}
                setIsSearchOpen={setLocalSearchOpen}
                setIsMobileMenuOpen={setLocalMobileMenuOpen}
            />

            <main>{children}</main>

            <Footer />

            <CartDrawer
                isOpen={localCartOpen}
                onClose={() => setLocalCartOpen(false)}
            />

            <WishlistDrawer
                isOpen={localWishlistOpen}
                onClose={() => setLocalWishlistOpen(false)}
            />

            <GlobalSearchModal
                isOpen={localSearchOpen}
                onClose={() => setLocalSearchOpen(false)}
            />
        </div>
    );
}

export default AppLayout;