import '../css/app.css';
import './bootstrap';
import { setStore } from '@/utils/store';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { CartContextProvider } from '@/hooks/CartContext';
import { WishlistProvider } from '@/hooks/WishlistContext';
import { ThemeProvider } from '@/hooks/ThemeContext';
import { ProductContextProvider } from '@/hooks/ProductContext';

let dynamicAppName =
    document.querySelector('title')?.textContent?.trim() ||
    import.meta.env.VITE_APP_NAME ||
    'Limousine';

createInertiaApp({
    title: (title) => (title ? `${title} - ${dynamicAppName}` : dynamicAppName),
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const brandName =
            props?.initialPage?.props?.branding?.site_name ||
            props?.initialPage?.props?.branding?.app_name;

        if (brandName) {
            dynamicAppName = brandName;
        }

        setStore(props?.initialPage?.props?.storeCountries);

        const root = createRoot(el);

        root.render(
            <ThemeProvider>
                <WishlistProvider>
                    <CartContextProvider>
                        <ProductContextProvider>
                            <App {...props} />
                        </ProductContextProvider>
                    </CartContextProvider>
                </WishlistProvider>
            </ThemeProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});
