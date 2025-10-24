'use client';

import { useState, useEffect } from 'react';

export default function StealthToggle() {
  const [stealthMode, setStealthMode] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('stealthMode');
    if (stored === 'true') {
      setStealthMode(true);
      document.title = 'Weather Forecast';
    }
  }, []);

  const toggleStealth = () => {
    const newMode = !stealthMode;
    setStealthMode(newMode);
    localStorage.setItem('stealthMode', String(newMode));

    if (newMode) {
      document.title = 'Weather Forecast';
    } else {
      document.title = 'SafeSpeak - Anonymous Reporting';
    }
  };

  return (
    <div className="flex items-center gap-2">
      <label className="flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={stealthMode}
          onChange={toggleStealth}
          className="mr-2"
        />
        <span className="text-sm">Stealth Mode</span>
      </label>
      {stealthMode && (
        <span className="text-xs text-gray-500">(Disguised tab name)</span>
      )}
    </div>
  );
}
