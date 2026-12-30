import DOMPurify from 'dompurify';
import { getCurrency } from '@/utils/store';

export const FALLBACK_IMAGE =
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop';
export const HERO_FALLBACK_IMAGE =
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=800&auto=format&fit=crop';
export const DEFAULT_DESCRIPTION =
    'Engineered for luxury, peak performance, and unmatched ergonomic comfort.';

const NEW_ARRIVAL_DAYS = 30;

// One place for the price format used across the store
export const formatPrice = (value) => {
    const { code, rate } = getCurrency();
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: code }).format(Number(value || 0) * rate);
};

// Works for full URLs, absolute paths (/storage/..) and bare storage paths (products/a.jpg).
// Pass `null` as the fallback when you want "no image" instead of a placeholder.
export const resolveImage = (path, fallback = FALLBACK_IMAGE) => {
    if (!path || typeof path !== 'string') return fallback;
    if (/^(https?:)?\/\//.test(path) || path.startsWith('/') || path.startsWith('data:')) {
        return path;
    }
    return `/storage/${path}`;
};

// Turns rich-text HTML into safe, single-block plain text (optionally truncated)
export const toPlainText = (html, maxChars) => {
    if (!html || typeof html !== 'string') return '';
    const spaced = html.replace(/<\/(p|div|li|h[1-6])>|<br\s*\/?>/gi, ' ');
    const text = DOMPurify.sanitize(spaced, { ALLOWED_TAGS: [], KEEP_CONTENT: true })
        .replace(/&nbsp;/g, ' ')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim();
    if (!maxChars || text.length <= maxChars) return text;
    return text.slice(0, maxChars).trim() + '...';
};

export const isRecent = (date) => {
    if (!date) return false;
    const time = new Date(date).getTime();
    return !Number.isNaN(time) && Date.now() - time <= NEW_ARRIVAL_DAYS * 24 * 60 * 60 * 1000;
};
