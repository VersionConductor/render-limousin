import LogoMark from '@/Components/LogoMark';
import { usePage } from '@inertiajs/react';

/**
 * Full logo: uploaded brand logo (or built-in LogoMark) + dynamic site_name wordmark.
 *  - <ApplicationLogo />                      logo + site name
 *  - <ApplicationLogo iconOnly />             logo/icon only (no text)
 *  - <ApplicationLogo showName={false} />     uploaded logo image only
 */
export default function ApplicationLogo({
    iconOnly = false,
    showName = true,
    className = '',
    markClassName = 'h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10',
    imgClassName = 'h-8 w-auto max-w-28 object-contain sm:h-9 sm:max-w-36 md:h-10 md:max-w-40',
    ...props
}) {
    const { props: pageProps } = usePage();
    const branding = pageProps?.branding ?? {};
    const siteName = branding.site_name || branding.app_name || 'Limousine';
    const logoLight = branding.logo_light || branding.logo_url || null;
    const logoDark = branding.logo_dark || logoLight;

    const shouldShowText = !iconOnly && showName;

    return (
        <span className={`group inline-flex shrink-0 items-center gap-2 sm:gap-2.5 ${className}`} {...props}>
            {logoLight ? (
                <>
                    <img
                        src={logoLight}
                        alt={siteName}
                        className={`${imgClassName} shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                            logoDark && logoDark !== logoLight ? 'dark:hidden' : ''
                        }`}
                    />
                    {logoDark && logoDark !== logoLight && (
                        <img
                            src={logoDark}
                            alt={siteName}
                            className={`${imgClassName} hidden shrink-0 transition-transform duration-300 group-hover:scale-105 dark:block`}
                        />
                    )}
                </>
            ) : (
                <LogoMark
                    aria-hidden="true"
                    className={`${markClassName} shrink-0 transition-transform duration-300 group-hover:scale-105`}
                />
            )}

            {shouldShowText && (
                <span className="hidden min-[360px]:inline text-base font-black leading-none tracking-[0.18em] text-slate-900 uppercase dark:text-white sm:text-lg md:text-xl">
                    {siteName}
                </span>
            )}
        </span>
    );
}
