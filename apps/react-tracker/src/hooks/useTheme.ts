import { useEffect, useState } from 'react';

function resolveTheme(): 'light' | 'dark' {
  const saved = localStorage.getItem('theme');
  const prefersDark = globalThis.matchMedia?.(
    '(prefers-color-scheme: dark)',
  )?.matches;
  return (saved ? saved === 'dark' : prefersDark) ? 'dark' : 'light';
}

export const useTheme = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(resolveTheme);

  const applyTheme = (next: 'light' | 'dark') => {
    const useDark = next === 'dark';
    document.documentElement.classList.toggle('dark', useDark);
  };

  const initTheme = () => {
    const next = resolveTheme();
    applyTheme(next);
    setTheme(next);
  };

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme);
    setTheme(newTheme);
  };

  return { theme, toggleTheme, initTheme };
};
