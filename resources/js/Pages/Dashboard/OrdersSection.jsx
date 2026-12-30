import OrderActions from "@/Components/Order/OrderActions";
import { formatPrice } from "@/utils/format";
import StatusBadge from "@/Components/StatusBadge";
import { ORDER_STATUS_LABELS, OrderStatus, getEnumValue, getPaymentOptionLabel } from "@/constants/enums";
import DashboardLayout from "@/Layouts/DashboardLayout";
import { Head, Link } from "@inertiajs/react";
import { Eye, Package, X } from "lucide-react";
import { useState } from "react";

const FILTER_OPTIONS = ['all', ...Object.values(OrderStatus)];

const OrdersSection = ({ orders }) => {
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderFilter, setOrderFilter] = useState('all');

    const filteredOrders = orders.filter(
        (o) => orderFilter === 'all' || getEnumValue(o.status) === orderFilter
    );

    return (
        <>
            <Head title="My Orders" />
            <div className="space-y-6">
                <div>
                    <h2 className="text-xl font-black text-slate-900 dark:text-white">My Orders</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track and manage all your purchases.</p>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap gap-2">
                    {FILTER_OPTIONS.map((status) => (
                        <button
                            key={status}
                            onClick={() => setOrderFilter(status)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition ${orderFilter === status
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                : 'bg-white dark:bg-[#131B35] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm'
                                }`}
                        >
                            {status === 'all' ? 'All' : ORDER_STATUS_LABELS[status] ?? status}
                        </button>
                    ))}
                </div>

                {filteredOrders.length > 0 ? (
                    <div className="space-y-4">
                        {filteredOrders.map((order) => (
                            <div
                                key={order.id}
                                className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm rounded-2xl p-5 transition"
                            >
                                {/* Header */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800/80">
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">#{order.uuid}</span>
                                            <StatusBadge status={order.status} />
                                            <span className="text-xs text-slate-400 dark:text-slate-600">•</span>
                                            <StatusBadge status={order.payment_status} />
                                        </div>
                                        <p className="text-[11px] text-slate-500 mt-1">
                                            Placed on {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} at {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Link
                                            href={`/orders/${order.uuid}`}
                                            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs text-white font-semibold transition"
                                        >
                                            Track Order
                                        </Link>
                                        <OrderActions order={order} />
                                        <button
                                            onClick={() => setSelectedOrder(order)}
                                            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#1A2548] hover:bg-slate-200 dark:hover:bg-[#202E5C] text-xs text-slate-700 dark:text-white font-semibold border border-slate-200 dark:border-[#2A3766] transition shrink-0"
                                        >
                                            <Eye className="w-3.5 h-3.5" />
                                            Quick View
                                        </button>
                                    </div>
                                </div>

                                {/* Items + total */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex items-center gap-2 overflow-x-auto py-1">
                                        {order.order_items?.map((item) => {
                                            const src = item.product?.image?.startsWith('http') ? item.product.image : `/storage/${item.product?.image ?? ''}`;
                                            return (
                                                <div key={item.id} className="relative shrink-0" title={`${item.product?.name} (×${item.quantity})`}>
                                                    <img src={src} alt={item.product?.name} className="w-12 h-12 rounded-xl object-cover bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                                                        onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=100'; }} />
                                                    <span className="absolute -top-1 -right-1 bg-indigo-600 text-white font-bold text-[9px] rounded-full w-4 h-4 flex items-center justify-center">
                                                        {item.quantity}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="text-right shrink-0">
                                        <span className="text-xs text-slate-500 dark:text-slate-400 block">Total</span>
                                        <span className="text-lg font-black text-indigo-600 dark:text-indigo-400">{formatPrice(order.total_amount)}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 shadow-sm rounded-2xl p-12 text-center space-y-4">
                        <Package className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto" />
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">No orders found</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">No orders match the selected filter.</p>
                        <Link href="/shopall" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-md shadow-indigo-600/20">
                            Browse Products
                        </Link>
                    </div>
                )}
            </div>

            {selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-md">
                    <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
                        <button onClick={() => setSelectedOrder(null)} className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition">
                            <X className="w-5 h-5" />
                        </button>

                        <div className="space-y-6">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Order Details</span>
                                <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">#{selectedOrder.uuid}</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Placed on {new Date(selectedOrder.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <StatusBadge status={selectedOrder.status} />
                                <StatusBadge status={selectedOrder.payment_status} />
                                <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-slate-200 dark:border-slate-700">
                                    {getPaymentOptionLabel(selectedOrder.payment_method)}
                                </span>
                            </div>

                            {selectedOrder.shipping_address_line && (
                                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1 text-xs">
                                    <p className="text-[10px] font-extrabold uppercase text-slate-500">Shipping Address</p>
                                    <p className="font-bold text-slate-900 dark:text-white">{selectedOrder.shipping_address_line}</p>
                                    <p className="text-slate-600 dark:text-slate-400">{selectedOrder.shipping_city}, {selectedOrder.shipping_state_province} {selectedOrder.shipping_zip_code}</p>
                                    <p className="text-slate-500 font-mono">📞 {selectedOrder.shipping_phone}</p>
                                </div>
                            )}

                            <div className="space-y-2">
                                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Items ({selectedOrder.order_items?.length ?? 0})</p>
                                <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
                                    {selectedOrder.order_items?.map((item) => (
                                        <div key={item.id} className="py-3 flex items-center justify-between text-xs gap-3">
                                            <div className="flex items-center gap-3">
                                                {item.product?.image && (
                                                    <img
                                                        src={item.product.image.startsWith('http') ? item.product.image : `/storage/${item.product.image}`}
                                                        alt={item.product.name}
                                                        className="w-10 h-10 rounded-xl object-cover bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shrink-0"
                                                        onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=80'; }}
                                                    />
                                                )}
                                                <div>
                                                    <p className="font-bold text-slate-900 dark:text-white">{item.product?.name}</p>
                                                    <p className="text-slate-500 dark:text-slate-400">Qty: {item.quantity} × {formatPrice(item.subtotal_amount)}</p>
                                                </div>
                                            </div>
                                            <span className="font-black text-slate-900 dark:text-white shrink-0">${(Number(item.total_amount)).toFixed(2)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                                    <span>Subtotal</span>
                                    <span className="text-slate-900 dark:text-white font-bold">{formatPrice(selectedOrder.subtotal_amount)}</span>
                                </div>
                                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                                    <span>Shipping</span>
                                    <span className="text-slate-900 dark:text-white font-bold">{formatPrice(selectedOrder.shipping_amount)}</span>
                                </div>
                                {Number(selectedOrder.tax_amount || 0) > 0 && (
                                    <div className="flex justify-between text-slate-500 dark:text-slate-400">
                                        <span>Tax</span>
                                        <span className="text-slate-900 dark:text-white font-bold">{formatPrice(selectedOrder.tax_amount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between items-baseline pt-2 border-t border-slate-200 dark:border-slate-800">
                                    <span className="font-extrabold text-slate-900 dark:text-white text-sm">Total</span>
                                    <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">{formatPrice(selectedOrder.total_amount)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </>
    )
};

OrdersSection.layout = (page) => <DashboardLayout>{page}</DashboardLayout>

export default OrdersSection;
