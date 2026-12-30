import { Head, Link, usePage, router } from '@inertiajs/react';
import {
  Banknote,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  Package,
  X,
} from 'lucide-react';
import React, { lazy, startTransition, useState } from 'react';
const StatCard = lazy(() => import ('@/Components/StatCard'));
const StatusBadge = lazy(() => import ('@/Components/StatusBadge'));
import DashboardLayout from '@/Layouts/DashboardLayout';
import { formatPrice } from '@/utils/format';
import { getPaymentOptionLabel } from '@/constants/enums';
import { QUICK_LINKS } from '@/data/data';

function Dashboard({
  orders,
  stats = {
    total_orders: 0,
    pending_orders: 0,
    delivered_orders: 0,
    total_spent: 0,
  }
}) {
  const { auth } = usePage().props;
  const user = auth?.user;

  // Modals
  const [selectedOrder, setSelectedOrder] = useState(null);
  const handleOrder = (order) => {
    startTransition(() => {
      setSelectedOrder(order)
    })
  }

  return (
    <>
      <Head title="Dashboard" />

      <div className="space-y-8">
        {/* Welcome */}
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            Welcome back{user?.first_name ? `, ${user.first_name}` : ''}! 👋
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Here's what's happening with your account.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Total Orders" value={stats.total_orders} icon={Package} color="text-slate-900 dark:text-white" accent="bg-indigo-500" />
          <StatCard label="Pending" value={stats.pending_orders} icon={Clock} color="text-amber-500 dark:text-amber-400" accent="bg-amber-500" />
          <StatCard label="Delivered" value={stats.delivered_orders} icon={CheckCircle2} color="text-emerald-500 dark:text-emerald-400" accent="bg-emerald-500" />
          <StatCard label="Total Spent" value={formatPrice(stats.total_spent || 0)} icon={Banknote} color="text-indigo-600 dark:text-indigo-400" accent="bg-indigo-500" />
        </div>

        {/* Recent Orders */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Orders</h3>
            <button
              onClick={() => router.visit(`${route('dashboard.orders')}`)}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 font-semibold transition"
            >
              View All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 shadow-sm rounded-2xl p-10 text-center space-y-3">
              <Package className="w-8 h-8 text-slate-400 dark:text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">No orders yet</p>
              <Link
                href={typeof route === 'function' ? route('lument.shop') : '/shopall'}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-md shadow-indigo-600/20"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.slice(0, 3).map((order) => (
                <div
                  key={order.id}
                  className="bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm rounded-2xl p-4 transition flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  {/* Item thumbnails */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {order.order_items?.slice(0, 3).map((item) => {
                      const src = item.product?.image?.startsWith('http') ? item.product.image : `/storage/${item.product?.image ?? ''}`;
                      return (
                        <img
                          key={item.id}
                          src={src}
                          alt={item.product?.name}
                          className="w-10 h-10 rounded-xl object-cover bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                          onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=80&auto=format&fit=crop'; }}
                        />
                      );
                    })}
                    {(order.order_items?.length ?? 0) > 3 && (
                      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">+{order.order_items.length - 3}</span>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">{order.uuid}</span>
                      <StatusBadge status={order.status} />
                      <StatusBadge status={order.payment_status} />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </p>
                  </div>

                  {/* Amount & action */}
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">{formatPrice(order.total_amount)}</span>
                    <button
                      onClick={() => handleOrder(order)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-[#1A2548] hover:bg-slate-200 dark:hover:bg-[#202E5C] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-[#2A3766] transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {QUICK_LINKS.map((action, i) => {
              const Icon = action.icon;
              const Comp = action.href ? Link : 'button';
              const props = action.href ? { href: action.href } : { onClick: action.onClick };
              return (
                <Comp
                  key={i}
                  {...props}
                  className="flex flex-col items-center gap-2.5 p-4 rounded-2xl bg-white dark:bg-[#131B35] border border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm transition text-center group"
                >
                  <div className={`p-2.5 rounded-xl bg-slate-100 dark:bg-[#1A2548] border border-slate-200 dark:border-[#2A3766] ${action.color} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition">{action.label}</span>
                </Comp>
              );
            })}
          </div>
        </div>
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

              {selectedOrder.shipping_address && (
                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1 text-xs">
                  <p className="text-[10px] font-extrabold uppercase text-slate-500">Shipping Address</p>
                  <p className="font-bold text-slate-900 dark:text-white">{selectedOrder.shipping_address.address_line}</p>
                  <p className="text-slate-600 dark:text-slate-400">{selectedOrder.shipping_address.city}, {selectedOrder.shipping_address.state_province} {selectedOrder.shipping_address.zip_code}</p>
                  <p className="text-slate-500 font-mono">📞 {selectedOrder.shipping_address.phone}</p>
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
  );
}

Dashboard.layout = (page) => <DashboardLayout>{page}</DashboardLayout>

export default Dashboard;