import React from 'react';
import { Flame, Calendar, Sparkles, Settings } from 'lucide-react';

export function ProfilePage({ user, todaySubmission, onNavigate }) {
  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="page-shell">
      <div className="container-narrow" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
        {/* Profile Header Card */}
        <section
          className="card"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                backgroundColor: 'var(--accent-peach-soft)',
                border: '2px solid var(--accent-peach)',
                color: 'var(--accent-peach)',
                fontFamily: 'var(--font-serif)',
                fontSize: '1.75rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
            <div>
              <h1 className="heading-section">{user.name}</h1>
              <p className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                @{user.username} · Joined {user.joinDate}
              </p>
              {user.bio && (
                <p className="text-subtle" style={{ fontSize: 'var(--text-sm)', marginTop: '6px' }}>
                  {user.bio}
                </p>
              )}
            </div>
          </div>

          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('settings')}>
            <Settings size={15} /> Account settings
          </button>
        </section>

        {/* Personal Stats (no competitive leaderboards) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          <div className="card card-compact">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-peach)', fontSize: 'var(--text-xs)', fontWeight: 600 }}>
              <Calendar size={14} /> EXPERIMENTS COMPLETED
            </div>
            <div className="font-serif" style={{ fontSize: '2.25rem', fontWeight: 600, marginTop: '8px' }}>
              {user.totalCompleted + (todaySubmission ? 1 : 0)}
            </div>
          </div>

          <div className="card card-compact">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-indigo)', fontSize: 'var(--text-xs)', fontWeight: 600 }}>
              <Flame size={14} /> PARTICIPATION STREAK
            </div>
            <div className="font-serif" style={{ fontSize: '2.25rem', fontWeight: 600, marginTop: '8px' }}>
              {user.streak + (todaySubmission ? 1 : 0)} days
            </div>
          </div>
        </div>

        {/* Personal Answer History */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600 }}>Personal answer history</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {todaySubmission && (
              <div
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--accent-peach-soft)',
                  border: '1px solid var(--accent-peach-border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <strong>#42 · Sunday</strong>
                  <span className="text-subtle" style={{ fontSize: 'var(--text-xs)' }}>
                    Today
                  </span>
                </div>
                <p style={{ fontSize: 'var(--text-sm)' }}>
                  <span className="text-muted">Q1:</span> {todaySubmission.q1}
                </p>
                <p style={{ fontSize: 'var(--text-sm)', marginTop: '4px' }}>
                  <span className="text-muted">Q2:</span> {todaySubmission.q2}
                </p>
              </div>
            )}

            {user.history.map((item) => (
              <div
                key={item.number}
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <strong>
                    #{item.number} · {item.topic}
                  </strong>
                  <span className="text-subtle" style={{ fontSize: 'var(--text-xs)' }}>
                    {item.date}
                  </span>
                </div>
                <p style={{ fontSize: 'var(--text-sm)' }}>
                  <span className="text-muted">Q1:</span> {item.q1}
                </p>
                <p style={{ fontSize: 'var(--text-sm)', marginTop: '4px' }}>
                  <span className="text-muted">Q2:</span> {item.q2}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
