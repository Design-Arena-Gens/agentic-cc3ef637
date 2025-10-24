'use client';

import { useEffect } from 'react';

export default function QuickExit() {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const neutralUrl = process.env.NEXT_PUBLIC_APP_STEALTH_NEUTRAL_URL || 'https://www.google.com';
        window.location.replace(neutralUrl);
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  const handleQuickExit = () => {
    const neutralUrl = process.env.NEXT_PUBLIC_APP_STEALTH_NEUTRAL_URL || 'https://www.google.com';
    window.location.replace(neutralUrl);
  };

  return (
    <button
      onClick={handleQuickExit}
      className="fixed top-4 right-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg shadow-lg z-50 font-semibold"
      title="Press ESC or click to quickly exit (redirects to safe site)"
    >
      Quick Exit (ESC)
    </button>
  );
}
