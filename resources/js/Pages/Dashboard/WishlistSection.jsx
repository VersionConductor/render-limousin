import React from 'react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { useWishlist } from '@/hooks/WishlistContext';
import { useCart } from '@/hooks/CartContext';
import { Head, Link } from '@inertiajs/react';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { toast } from '@/utils/sweetalert';
import { formatPrice } from '@/utils/format';

const WishlistSection = () => {
    const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();
    const { addToCart } = useCart();

    const handleAddToCart = async (product) => {
        try {
            await addToCart(product.id, 1);
            toast.success(`"${product.name}" added to your cart!`);
        } catch (err) {
            console.error('Failed to add to cart:', err);
        }
    };

    return (
        <div className="space-y-6">
            <Head title="Wishlist" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                        Wishlist
                        {wishlist.length > 0 && (
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-pink-500/10 dark:bg-pink-500/20 text-pink-600 dark:text-pink-400 border border-pink-500/30">
                                {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}
                            </span>
                        )}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Products you've saved for later.</p>
                </div>

                {wishlist.length > 0 && (
                    <button
                        onClick={clearWishlist}
                        className="text-xs text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition flex items-center gap-1.5 self-start sm:self-auto"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear All</span>
                    </button>
                )}
            </div>

            {wishlist.length === 0 ? (
                <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl p-12 text-center space-y-4">
                    <Heart className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Your wishlist is empty</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                        Browse products and click the heart icon to save items here.
                    </p>
                    <Link
                        href="/shopall"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-md shadow-indigo-600/20"
                    >
                        <ShoppingBag className="w-4 h-4" /> Explore Products
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {wishlist.map((item) => {
                        const imgSrc = item.image?.startsWith('http')
                            ? item.image
                            : item.image
                            ? `/storage/${item.image}`
                            : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=300&auto=format&fit=crop';
                        const itemPrice = Number(item.price || 0);

                        return (
                            <div
                                key={item.id}
                                className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 shadow-sm transition group"
                            >
                                <div className="space-y-3">
                                    <div className="w-full aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-950 relative border border-slate-200 dark:border-slate-800">
                                        <img
                                            src={imgSrc}
                                            alt={item.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                            onError={(e) => {
                                                e.currentTarget.src =
                                                    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=300&auto=format&fit=crop';
                                            }}
                                        />
                                        <button
                                            onClick={() => removeFromWishlist(item.id)}
                                            className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-white/80 dark:bg-slate-950/70 text-slate-500 dark:text-slate-400 hover:text-pink-600 dark:hover:text-pink-400 backdrop-blur-sm transition"
                                            title="Remove"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <div>
                                        <h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                                            {item.name}
                                        </h4>
                                        <p className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                                            {formatPrice(itemPrice)}
                                        </p>
                                    </div>
                                </div>

                                <div className="pt-4 mt-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
                                    <button
                                        onClick={() => handleAddToCart(item)}
                                        className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm"
                                    >
                                        <ShoppingBag className="w-3.5 h-3.5" />
                                        <span>Add to Cart</span>
                                    </button>
                                    {item.slug && (
                                        <Link
                                            href={`/products/${item.slug}`}
                                            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 transition"
                                            title="View Details"
                                        >
                                            <ArrowRight className="w-4 h-4" />
                                        </Link>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

WishlistSection.layout = (page) => <DashboardLayout>{page}</DashboardLayout>;

export default WishlistSection;
