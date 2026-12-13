import React from 'react';
import { Logo } from './Logo';

export function Footer({ onNavigate, onShowInfo }) {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-subtle)',
        padding: 'var(--space-6) 0',
        marginTop: 'auto',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-3)',
        }}
      >
        <div>
          <Logo size="sm" onClick={() => onNavigate('landing')} />
          <p className="text-subtle" style={{ fontSize: 'var(--text-xs)', marginTop: '8px' }}>
            A daily experiment in how people think.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          <a href="#about" onClick={(e) => { e.preventDefault(); onNavigate('about'); }}>About</a>
          <a href="#how-it-works" onClick={(e) => { e.preventDefault(); onNavigate('how-it-works'); }}>How it works</a>
          <a href="#privacy" onClick={(e) => { e.preventDefault(); onNavigate('privacy'); }}>Privacy</a>
          <a href="#terms" onClick={(e) => { e.preventDefault(); onNavigate('terms'); }}>Terms</a>
          <a href="#contact" onClick={(e) => { e.preventDefault(); onNavigate('contact'); }}>Contact</a>
        </div>
      </div>
    </footer>
  );
}
