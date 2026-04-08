import React from 'react';

function ThemeToggle({ theme, onToggle }) {
  return (
    <div className="theme-toggle">
      <span>{theme === 'dark' ? 'Dark mode' : 'Light mode'}</span>
      <button className="text-button" onClick={onToggle}>{theme === 'dark' ? 'Switch to light' : 'Switch to dark'}</button>
    </div>
  );
}

export default ThemeToggle;
