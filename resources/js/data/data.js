import {
    LogOut,
    ShoppingBag,
    User,
    LayoutDashboard,
    Package,
    MapPin,
    Heart,
    X,
} from 'lucide-react';

export const DASHBOARD_NAV = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        href: `${route('dashboard.index')}`,
    },
    {
        id: 'orders',
        label: 'My Orders',
        icon: Package,
        href: `${route('dashboard.orders')}`,
    },
    {
        id: 'addresses',
        label: 'Addresses',
        icon: MapPin,
        href: `${route('dashboard.address')}`,
    },
    {
        id: 'wishlist',
        label: 'Wishlist',
        icon: Heart,
        href: `${route('dashboard.wishlist')}`,
    },
    {
        id: 'profile',
        label: 'Profile',
        icon: User,
        href: `${route('dashboard.profile.edit')}`,
    },
];

export const QUICK_LINKS = [
    {
        label: 'Browse Products',
        icon: ShoppingBag,
        href: `${route('lument.shop')}`,
        color: 'text-indigo-400',
    },
    {
        label: 'Manage Addresses',
        icon: MapPin,
        href: `${route('dashboard.address')}`,
        color: 'text-amber-400',
    },
    {
        label: 'Edit Profile',
        icon: User,
        href: `${route('dashboard.profile.edit')}`,
        color: 'text-emerald-400',
    },
];

export const ADDRESS_MENU = [
    { label: 'City', key: 'city', placeholder: 'City' },
    { label: 'State / Division', key: 'state_province', placeholder: 'State' },
    { label: 'Postal Code', key: 'zip_code', placeholder: 'Zip / Postal' },
    { label: 'Phone', key: 'phone', placeholder: 'Phone', type: 'tel' },
];