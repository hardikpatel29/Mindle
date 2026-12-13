import React from 'react';
import logoImg from '../assets/logo.png';

export function Logo({ size = 'md', onClick }) {
  const heights = {
    sm: 'clamp(32px, 6vw, 40px)',
    md: 'clamp(36px, 7vw, 48px)',
    lg: 'clamp(76px, 18vw, 112px)',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="mindle home"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2px 0',
      }}
    >
      <img
        src={logoImg}
        alt="mindle."
        style={{
          height: heights[size] || heights.md,
          width: 'auto',
          objectFit: 'contain',
        }}
      />
    </button>
  );
}
