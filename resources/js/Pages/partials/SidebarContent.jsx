import {
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  ShoppingBag,
  User,
} from 'lucide-react';
import { Link, usePage } from '@inertiajs/react';
import { DASHBOARD_NAV } from '@/data/data';

// export const DASHBOARD_NAV = [
//   { id: 'overview',   label: 'Overview',    icon: LayoutDashboard, href: '/dashboard' },
//   { id: 'orders',     label: 'My Orders',   icon: Package,         href: '/dashboard?tab=orders' },
//   { id: 'addresses',  label: 'Addresses',   icon: MapPin,          href: '/dashboard?tab=addresses' },
//   { id: 'wishlist',   label: 'Wishlist',    icon: Heart,           href: '/dashboard?tab=wishlist' },
//   { id: 'profile',    label: 'Profile',     icon: User,            href: '/profile' },
// ];

function SidebarContent({ activeNav, user, onClose }) {
    const { url } = usePage();
    const currentPath = (url || '/').split('?')[0].replace(/\/+$/, '') || '/';

  return (
    <div className="flex flex-col h-full">
      {/* User Info */}
      <div className="p-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 dark:bg-indigo-600/20 border border-indigo-500/20 dark:border-indigo-500/30 flex items-center justify-center shrink-0">
            <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {user?.first_name
                ? `${user.first_name} ${user.last_name ?? ''}`.trim()
                : user?.name ?? 'User'}
            </p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {DASHBOARD_NAV.map((item) => {
            const Icon = item.icon;
            let itemPath = item.href;
            try {
              itemPath = new URL(item.href, 'http://local').pathname.replace(/\/+$/, '') || '/';
            } catch {
              // keep raw href
            }
            const isActive = currentPath === itemPath || activeNav === item.id;
            

          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={onClose}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-0.5">
        <Link
          href={typeof route === 'function' ? route('lument.shop') : '/shopall'}
          onClick={onClose}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Shop Catalog</span>
        </Link>

        <Link
          href={typeof route === 'function' ? route('logout') : '/logout'}
          method="post"
          as="button"
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </Link>
      </div>
    </div>
  );
}

export default SidebarContent;