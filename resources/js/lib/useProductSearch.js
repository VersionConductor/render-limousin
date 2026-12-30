import { useState, useEffect, useRef } from 'react';

export function useProductSearch(initialUrl, delay = 300, extraParams = {}) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const abortControllerRef = useRef(null);

    const extraParamsString = JSON.stringify(extraParams);

    useEffect(() => {
        const trimmed = query.trim();

        if (trimmed.length < 2) {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            setIsLoading(false);
            setResults([]);
            return;
        }

        setIsLoading(true);

        const timer = setTimeout(async () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            const controller = new AbortController();
            abortControllerRef.current = controller;

            setError(null);

            try {
                const separator = initialUrl.includes('?') ? '&' : '?';
                const searchParams = new URLSearchParams();
                searchParams.set('query', trimmed);
                searchParams.set('search', trimmed);

                const parsedExtras = JSON.parse(extraParamsString || '{}');
                Object.entries(parsedExtras).forEach(([key, val]) => {
                    if (val !== undefined && val !== null && val !== '' && val !== 'all') {
                        searchParams.set(key, val);
                    }
                });

                const response = await fetch(`${initialUrl}${separator}${searchParams.toString()}`, {
                    signal: controller.signal,
                    headers: {
                        'Accept': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest'
                    }
                });

                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }

                const data = await response.json();
                setResults(Array.isArray(data.products) ? data.products : []);
            } catch (err) {
                if (err.name !== 'AbortError') {
                    setError(err.message || 'Something went wrong');
                    setResults([]);
                }
            } finally {
                setIsLoading(false);
            }
        }, delay);

        return () => {
            clearTimeout(timer);
        };
    }, [query, initialUrl, delay, extraParamsString]);

    return {
        query,
        setQuery,
        results,
        isLoading,
        error,
        clear: () => {
            setQuery('');
            setResults([]);
            setIsLoading(false);
        }
    };
}
