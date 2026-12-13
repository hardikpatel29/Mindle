import React from 'react';
import { ArrowRight, Clock, CheckCircle2, Flame, Sparkles, Calendar } from 'lucide-react';
import { TODAY_EXPERIMENT } from '../data/mockData';

export function DashboardPage({ user, todaySubmission, onNavigate }) {
  const completedToday = Boolean(todaySubmission);

  return (
    <div className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        {/* Greeting Header */}
        <div>
          <span className="eyebrow">Welcome back, {user.name.split(' ')[0]}</span>
          <h1 className="heading-page" style={{ marginTop: '8px' }}>
            Ready to see how other minds think?
          </h1>
        </div>

        {/* Today's Featured Experiment */}
        <section
          className="card-featured"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 'var(--space-4)',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
              <span className="badge badge-peach">{TODAY_EXPERIMENT.title}</span>
              <span className="badge badge-neutral">2 sets</span>
              <span className="badge badge-neutral">
                <Clock size={12} /> {TODAY_EXPERIMENT.estimatedTime}
              </span>
              {completedToday ? (
                <span className="badge badge-success">
                  <CheckCircle2 size={12} /> Completed today
                </span>
              ) : (
                <span className="badge badge-warning">Waiting for your thoughts</span>
              )}
            </div>

            <div>
              <p className="text-subtle" style={{ fontSize: 'var(--text-sm)' }}>
                Today&apos;s Mindle · {TODAY_EXPERIMENT.date}
              </p>
              <h2
                className="font-serif"
                style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 600, marginTop: '4px' }}
              >
                {TODAY_EXPERIMENT.title}
              </h2>
            </div>

            <p className="text-muted" style={{ maxWidth: '520px' }}>
              {completedToday
                ? `You completed ${TODAY_EXPERIMENT.title}. Your instant resemblance & uniqueness results are ready.`
                : 'Two pairs of contrasting questions. Submit each set to see immediately how your mind compares.'}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-start' }}>
            {!completedToday ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('experiment')}
                style={{ minWidth: '220px' }}
              >
                Play {TODAY_EXPERIMENT.title} <ArrowRight size={18} />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onNavigate('results')}
                  style={{ minWidth: '220px' }}
                >
                  Preview sample results <ArrowRight size={18} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onNavigate('experiment')}
                >
                  View your submission
                </button>
              </>
            )}
          </div>
        </section>

        {/* Personal Activity */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600 }}>Your activity</h2>
                <p className="text-subtle" style={{ fontSize: 'var(--text-xs)', marginTop: '4px' }}>
                  Personal participation rhythm
                </p>
              </div>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => onNavigate('archive')}
                style={{ fontSize: 'var(--text-sm)', color: 'var(--accent-peach)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Calendar size={15} /> Archive
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-peach)', fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                  <Flame size={14} /> Current streak
                </div>
                <div className="font-serif" style={{ fontSize: '2rem', fontWeight: 600, marginTop: '6px' }}>
                  {user.streak + (completedToday ? 1 : 0)} days
                </div>
              </div>
              <div
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-indigo)', fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                  <Sparkles size={14} /> Experiments
                </div>
                <div className="font-serif" style={{ fontSize: '2rem', fontWeight: 600, marginTop: '6px' }}>
                  {user.totalCompleted + (completedToday ? 1 : 0)}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span className="text-subtle" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                RECENT ANSWERS
              </span>
              {user.history.map((h) => (
                <div
                  key={h.number}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>
                      #{h.number} · {h.topic}
                    </div>
                    <div className="text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                      &ldquo;{h.q1}&rdquo; / &ldquo;{h.q2}&rdquo;
                    </div>
                  </div>
                  <span className="text-subtle" style={{ fontSize: 'var(--text-xs)' }}>
                    {h.date}
                  </span>
                </div>
              ))}
            </div>
          </section>
      </div>
    </div>
  );
}
