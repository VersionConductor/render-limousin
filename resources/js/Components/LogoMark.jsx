import { usePage } from '@inertiajs/react';
import { useEffect, useId, useState } from 'react';

/**
 * Application logo mark:
 * Renders the admin-uploaded custom logo from Inertia shared props (`branding.logo_url`)
 * with graceful fallback to the built-in LUMEN SVG emblem when unset or if loading fails.
 */
export default function LogoMark({ className = 'h-10 w-10', ...props }) {
    const uid = useId().replace(/:/g, '');
    const gradientId = `lumen-gradient-${uid}`;
    const clipId = `lumen-clip-${uid}`;

    const { props: pageProps } = usePage();
    const logoUrl = pageProps?.branding?.logo_light || pageProps?.branding?.logo_url || null;
    const appName = pageProps?.branding?.site_name || pageProps?.branding?.app_name || 'Limousine';

    const [imageError, setImageError] = useState(false);

    useEffect(() => {
        setImageError(false);
    }, [logoUrl]);

    if (logoUrl && !imageError) {
        return (
            <img
                src={logoUrl}
                alt={appName}
                className={`${className} object-contain`}
                onError={() => setImageError(true)}
                {...props}
            />
        );
    }

    return (
        <svg
            viewBox="0 0 48 48"
            role="img"
            aria-label={appName}
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            {...props}
        >
            <defs>
                <linearGradient
                    id={gradientId}
                    x1="4"
                    y1="2"
                    x2="44"
                    y2="46"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0" stopColor="#6366f1" />
                    <stop offset="0.55" stopColor="#a855f7" />
                    <stop offset="1" stopColor="#ec4899" />
                </linearGradient>
                <clipPath id={clipId}>
                    <rect width="48" height="48" rx="14" />
                </clipPath>
            </defs>

            <rect
                width="48"
                height="48"
                rx="14"
                fill={`url(#${gradientId})`}
            />

            {/* Light rings */}
            <g clipPath={`url(#${clipId})`} fill="none" stroke="#fff">
                <circle
                    cx="33"
                    cy="15"
                    r="6.5"
                    strokeWidth="1.5"
                    strokeOpacity="0.5"
                />
                <circle
                    cx="33"
                    cy="15"
                    r="11"
                    strokeWidth="1.5"
                    strokeOpacity="0.22"
                />
            </g>

            {/* The "L" */}
            <path
                d="M17 12v20h16"
                fill="none"
                stroke="#fff"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {/* Light source */}
            <circle cx="33" cy="15" r="3.3" fill="#fff" />

            {/* Soft edge highlight */}
            <rect
                x="0.5"
                y="0.5"
                width="47"
                height="47"
                rx="13.5"
                fill="none"
                stroke="#fff"
                strokeOpacity="0.2"
            />
        </svg>
    );
}
