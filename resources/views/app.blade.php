<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        @php
            $logoService = app(\App\Services\LogoService::class);
            $siteName = $logoService->getSiteName();
            $faviconUrl = $logoService->getUrl(\App\Services\LogoService::FAVICON_KEY);
        @endphp

        <title inertia>{{ $siteName }}</title>

        @if ($faviconUrl)
            <link rel="icon" href="{{ $faviconUrl }}">
        @endif

        <script>
            (function() {
                try {
                    var saved = localStorage.getItem('limousine_theme') || 'dark';
                    if (saved === 'dark') {
                        document.documentElement.classList.add('dark');
                        document.documentElement.classList.remove('light');
                        document.documentElement.style.backgroundColor = '#0E1427';
                    } else {
                        document.documentElement.classList.remove('dark');
                        document.documentElement.classList.add('light');
                        document.documentElement.style.backgroundColor = '#FFFFFF';
                    }
                } catch (e) {}
            })();
        </script>

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased bg-[#FFFFFF] dark:bg-[#0E1427] text-slate-900 dark:text-slate-100 transition-colors duration-200">
        @inertia
    </body>
</html>
