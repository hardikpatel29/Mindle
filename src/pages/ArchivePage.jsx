import React, { useState } from 'react';
import { CheckCircle2, Lock, Clock, XCircle, ArrowRight, Calendar as CalendarIcon } from 'lucide-react';
import { ARCHIVE_EXPERIMENTS } from '../data/mockData';

export function ArchivePage({ todaySubmission, onNavigate }) {
  const [selectedExp, setSelectedExp] = useState(ARCHIVE_EXPERIMENTS[1]); // Dec 10 by default

  const getStatusMeta = (exp) => {
    if (exp.status === 'today' && todaySubmission) {
      return { label: 'Completed today', badge: 'badge-success', icon: <CheckCircle2 size={13} /> };
    }
    if (exp.status === 'today') {
      return { label: 'Today · Open', badge: 'badge-peach', icon: <Clock size={13} /> };
    }
    if (exp.status === 'completed') {
      return { label: 'Completed', badge: 'badge-success', icon: <CheckCircle2 size={13} /> };
    }
    if (exp.status === 'missed') {
      return { label: 'Missed · Closed', badge: 'badge-neutral', icon: <XCircle size={13} /> };
    }
    return { label: 'Upcoming', badge: 'badge-warning', icon: <Lock size={13} /> };
  };

  const selectedMeta = getStatusMeta(selectedExp);

  return (
    <div className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
        <div>
          <span className="eyebrow">
            <CalendarIcon size={14} /> December 2026
          </span>
          <h1 className="heading-page" style={{ marginTop: '8px' }}>
            Daily archive
          </h1>
          <p className="text-muted" style={{ marginTop: '8px', maxWidth: '580px' }}>
            Browse past topics, see which experiments you completed, and revisit available results. Expired experiments
            are closed to new submissions.
          </p>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <span className="badge badge-success">
            <CheckCircle2 size={12} /> Completed
          </span>
          <span className="badge badge-neutral">
            <XCircle size={12} /> Missed (Closed)
          </span>
          <span className="badge badge-peach">
            <Clock size={12} /> Today
          </span>
          <span className="badge badge-warning">
            <Lock size={12} /> Upcoming
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 'var(--space-4)',
            alignItems: 'start',
          }}
        >
          {/* Calendar Grid */}
          <div className="card">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: '8px',
                textAlign: 'center',
                marginBottom: '12px',
              }}
            >
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="text-subtle" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                  {d}
                </div>
              ))}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: '8px',
              }}
            >
              {/* Dec 1, 2026 is a Tuesday -> 2 leading empty cells */}
              <div />
              <div />
              {Array.from({ length: 13 }, (_, i) => i + 1).map((dayNum) => {
                const exp = ARCHIVE_EXPERIMENTS.find((e) => e.day === dayNum);
                const isSelected = selectedExp?.day === dayNum;
                const status = exp?.status === 'today' && todaySubmission ? 'completed' : exp?.status;

                let borderCol = 'var(--border-subtle)';
                let bgCol = 'var(--bg-primary)';
                if (isSelected) borderCol = 'var(--accent-peach)';
                if (status === 'today') bgCol = 'var(--accent-peach-soft)';
                if (status === 'completed') bgCol = 'var(--status-success-soft)';

                return (
                  <button
                    key={dayNum}
                    type="button"
                    disabled={!exp}
                    onClick={() => exp && setSelectedExp(exp)}
                    style={{
                      aspectRatio: '1 / 1',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${borderCol}`,
                      backgroundColor: bgCol,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                      opacity: exp ? 1 : 0.35,
                      cursor: exp ? 'pointer' : 'default',
                    }}
                  >
                    <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>{dayNum}</span>
                    {exp && (
                      <span
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          backgroundColor:
                            status === 'completed'
                              ? 'var(--status-success)'
                              : status === 'today'
                              ? 'var(--accent-peach)'
                              : status === 'upcoming'
                              ? 'var(--status-warning)'
                              : 'var(--text-muted)',
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Experiment Inspector */}
          <div className="card-featured" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <span className="text-subtle" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                EXPERIMENT #{selectedExp.number} · {selectedExp.date}
              </span>
              <span className={`badge ${selectedMeta.badge}`}>
                {selectedMeta.icon} {selectedMeta.label}
              </span>
            </div>

            <div>
              <span className="text-subtle" style={{ fontSize: 'var(--text-xs)' }}>
                Topic word
              </span>
              <h2 className="font-serif" style={{ fontSize: '2.25rem', marginTop: '4px' }}>
                {selectedExp.topic}
              </h2>
            </div>

            <p className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
              {selectedExp.status === 'today' && !todaySubmission &&
                'Today’s experiment is open. Submit both answers to lock in your thoughts.'}
              {selectedExp.status === 'today' && todaySubmission &&
                'You completed today’s experiment. Results unlock tonight at 9:00 PM.'}
              {selectedExp.status === 'completed' &&
                'You participated in this experiment. Results are available to explore.'}
              {selectedExp.status === 'missed' &&
                'This experiment has closed for new answers, but you can still explore how everyone else responded.'}
              {selectedExp.status === 'upcoming' &&
                'This topic has not opened yet. Come back on this date to participate.'}
            </p>

            <div>
              {selectedExp.status === 'today' && !todaySubmission && (
                <button type="button" className="btn btn-primary" onClick={() => onNavigate('experiment')}>
                  Play today&apos;s experiment <ArrowRight size={18} />
                </button>
              )}
              {selectedExp.resultsAvailable && (
                <button type="button" className="btn btn-primary" onClick={() => onNavigate('results')}>
                  View results <ArrowRight size={18} />
                </button>
              )}
              {selectedExp.status === 'today' && todaySubmission && (
                <button type="button" className="btn btn-secondary" onClick={() => onNavigate('results')}>
                  Preview sample results <ArrowRight size={18} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
