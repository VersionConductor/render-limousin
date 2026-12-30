import { useTheme } from '@/hooks/ThemeContext';

/** Delegates to ThemeContext so Stripe Elements and checkout always match the global theme. */
export default function useDarkMode() {
  return useTheme().isDark;
}
