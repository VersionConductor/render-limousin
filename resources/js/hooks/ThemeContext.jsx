import React, { createContext, useContext, useEffect, useState } from 'react';

export const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => {
        try {
            const saved = localStorage.getItem('limousine_theme');
            if (saved === 'light' || saved === 'dark') {
                return saved;
            }
        } catch {
            // fallback
        }
        return 'dark';
    });

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
            root.classList.remove('light');
            root.style.backgroundColor = '#0E1427';
        } else {
            root.classList.remove('dark');
            root.classList.add('light');
            root.style.backgroundColor = '#FFFFFF';
        }

        try {
            localStorage.setItem('limousine_theme', theme);
        } catch (e) {
            console.error('Error saving theme preference:', e);
        }
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, isDark: theme === 'dark' }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        return {
            theme: 'dark',
            toggleTheme: () => {},
            isDark: true,
        };
    }
    return context;
}
