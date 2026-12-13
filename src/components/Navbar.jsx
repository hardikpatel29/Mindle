import React, { useState } from 'react';
import { Menu, X, Flame, Settings, User, LogOut } from 'lucide-react';
import { Logo } from './Logo';

export function Navbar({
  currentPage,
  onNavigate,
  isAuthenticated,
  user,
  onSignOut,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigate = (page) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  const publicLinks = [
    { id: 'how-it-works', label: 'How it works' },
  ];

  const appLinks = [
    { id: 'dashboard', label: 'Home' },
    { id: 'experiment', label: 'Mindle #1' },
    { id: 'archive', label: 'Archive' },
    { id: 'profile', label: 'Profile' },
  ];

  const links = isAuthenticated ? appLinks : publicLinks;

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: 'rgba(24, 17, 17, 0.92)',
        backdropFilter: 'blur(8px)',
        borderBottom: '1px solid var(--border-subtle)',
        height: 'var(--nav-height)',
      }}
    >
      <div
        className="container"
        style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '24px',
        }}
      >
        <Logo onClick={() => navigate(isAuthenticated ? 'dashboard' : 'landing')} />

        {/* Desktop Nav */}
        <nav className="nav-desktop" aria-label="Primary navigation">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {links.map((link) => {
              const active = currentPage === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigate(link.id)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: 'var(--text-nav)',
                    fontWeight: active ? 600 : 500,
                    color: active ? 'var(--accent-peach)' : 'var(--text-secondary)',
                    backgroundColor: active ? 'var(--accent-peach-soft)' : 'transparent',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  {link.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Desktop Right Actions */}
        <div className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {!isAuthenticated ? (
            <>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => navigate('auth')}
                style={{ fontSize: 'var(--text-nav)' }}
              >
                Sign in
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('experiment')}
                style={{ height: '42px', padding: '0 20px' }}
              >
                Play
              </button>
            </>
          ) : (
            <>
              <span
                className="badge badge-neutral"
                title="Current participation streak"
                style={{ gap: '5px' }}
              >
                <Flame size={13} color="var(--accent-peach)" />
                {user.streak}d
              </span>
              <button
                type="button"
                onClick={() => navigate('settings')}
                aria-label="Settings"
                className="btn-ghost"
                style={{ padding: '8px', borderRadius: 'var(--radius-sm)' }}
              >
                <Settings size={18} />
              </button>
              <button
                type="button"
                onClick={() => navigate('profile')}
                aria-label="User profile"
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-peach-soft)',
                  border: '1px solid var(--accent-peach-border)',
                  color: 'var(--accent-peach)',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {user.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </button>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          className="nav-mobile-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          style={{
            padding: '8px',
            color: 'var(--text-primary)',
            borderRadius: 'var(--radius-sm)',
          }}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="nav-mobile-drawer"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border-default)',
            padding: 'var(--space-2) var(--space-2) var(--space-3)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {links.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => navigate(link.id)}
                style={{
                  textAlign: 'left',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-sm)',
                  fontWeight: currentPage === link.id ? 600 : 500,
                  color: currentPage === link.id ? 'var(--accent-peach)' : 'var(--text-primary)',
                  backgroundColor: currentPage === link.id ? 'var(--accent-peach-soft)' : 'transparent',
                }}
              >
                {link.label}
              </button>
            ))}
            <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '8px 0' }} />
            {!isAuthenticated ? (
              <div style={{ display: 'flex', gap: '8px', paddingTop: '4px' }}>
                <button type="button" className="btn btn-secondary btn-full" onClick={() => navigate('auth')}>
                  Sign in
                </button>
                <button type="button" className="btn btn-primary btn-full" onClick={() => navigate('experiment')}>
                  Play
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate('settings')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px 16px',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <Settings size={16} /> Settings & Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onSignOut();
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px 16px',
                    color: 'var(--status-error)',
                  }}
                >
                  <LogOut size={16} /> Sign out
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        .nav-mobile-toggle { display: none; }
        @media (max-width: 860px) {
          .nav-desktop { display: none !important; }
          .nav-mobile-toggle { display: inline-flex !important; }
        }
      `}</style>
    </header>
  );
}
