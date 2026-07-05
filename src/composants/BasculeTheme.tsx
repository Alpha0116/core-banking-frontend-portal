"use client";

import { useEffect, useState } from 'react';

export default function BasculeTheme() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    // Check local storage or system preference on mount
    const savedTheme = localStorage.getItem('theme') as 'dark' | 'light' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
      const isLightMode = window.matchMedia('(prefers-color-scheme: light)').matches;
      if (isLightMode) {
        setTheme('light');
        document.documentElement.setAttribute('data-theme', 'light');
      }
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  };

  return (
    <button
      onClick={toggleTheme}
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-color)',
        color: 'var(--text-primary)',
        fontSize: '1rem',
        padding: '0.85rem 1.5rem',
        borderRadius: 'var(--radius-full)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        backdropFilter: 'blur(10px)',
        transition: 'var(--transition-normal)'
      }}
      aria-label="Basculer le thème"
    >
      {theme === 'dark' ? '☀️ Mode Clair' : '🌙 Mode Sombre'}
    </button>
  );
}
