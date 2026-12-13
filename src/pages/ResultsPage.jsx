import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info, Sparkles, Users, ArrowLeft } from 'lucide-react';
import { SAMPLE_RESULTS } from '../data/mockData';

export function ResultsPage({ todaySubmission, onNavigate }) {
  const [expandedIndex, setExpandedIndex] = useState(0);

  const userQ1 = todaySubmission?.q1 || 'Morning coffee (Sample)';
  const userQ2 = todaySubmission?.q2 || 'Tax audit (Sample)';

  return (
    <div className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        {/* Header + Sample Data Notice */}
        <div>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => onNavigate('dashboard')}
            style={{ paddingLeft: 0, marginBottom: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <ArrowLeft size={16} /> Back to dashboard
          </button>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '16px' }}>
            <div>
              <span className="eyebrow">
                {SAMPLE_RESULTS.title} · {SAMPLE_RESULTS.date}
              </span>
              <h1 className="heading-page" style={{ marginTop: '8px' }}>
                Here&apos;s what everyone thought.
              </h1>
            </div>

            <span className="badge badge-warning" title="Illustrative mockup data">
              <Info size={13} /> {SAMPLE_RESULTS.label}
            </span>
          </div>
        </div>

        {/* Section 1 — Your answers */}
        <section>
          <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600, marginBottom: '16px' }}>
            Your answers
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 'var(--space-3)',
            }}
          >
            <div className="card">
              <span className="badge badge-peach">Q1 · First thing that came to mind</span>
              <p className="font-serif" style={{ fontSize: '1.5rem', marginTop: '14px' }}>
                &ldquo;{userQ1}&rdquo;
              </p>
            </div>
            <div className="card">
              <span className="badge badge-indigo">Q2 · Never comes to mind</span>
              <p className="font-serif" style={{ fontSize: '1.5rem', marginTop: '14px' }}>
                &ldquo;{userQ2}&rdquo;
              </p>
            </div>
          </div>
        </section>

        {/* Section 2 — The most common thoughts */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600 }}>The most common thoughts</h2>
              <p className="text-muted" style={{ fontSize: 'var(--text-sm)', marginTop: '4px' }}>
                Ranked by response cluster frequency (sample preview)
              </p>
            </div>
            <span className="text-subtle" style={{ fontSize: 'var(--text-xs)' }}>
              Click a row to expand grouped phrases
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {SAMPLE_RESULTS.commonThoughts.map((item, idx) => {
              const isOpen = expandedIndex === idx;
              return (
                <div
                  key={item.answer}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedIndex(isOpen ? -1 : idx)}
                    style={{ width: '100%', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '10px' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontWeight: 600, fontSize: '1rem' }}>{item.answer}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontWeight: 600, color: 'var(--accent-peach)', fontSize: 'var(--text-sm)' }}>
                          {item.countLabel}
                        </span>
                        {isOpen ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
                      </div>
                    </div>
                    <div className="result-bar-track">
                      <div className="result-bar-fill peach" style={{ width: `${item.percentage}%` }} />
                    </div>
                  </button>

                  {isOpen && (
                    <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      <span className="text-subtle" style={{ fontSize: 'var(--text-xs)', alignSelf: 'center', marginRight: '4px' }}>
                        Grouped responses:
                      </span>
                      {item.group.map((phrase) => (
                        <span key={phrase} className="badge badge-neutral">
                          {phrase}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3 & 4 — Unexpected thoughts + Your place among the crowd */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 'var(--space-4)',
          }}
        >
          {/* Unexpected thoughts */}
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={18} color="var(--accent-indigo)" />
              <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600 }}>Unexpected thoughts</h2>
            </div>
            <p className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
              Responses from Question 2 that stood out—and how often they appeared in this sample.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {SAMPLE_RESULTS.unexpectedThoughts.map((u) => (
                <div
                  key={u.answer}
                  style={{
                    padding: '14px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <strong>&ldquo;{u.answer}&rdquo;</strong>
                    <span className="badge badge-indigo">{u.frequency}</span>
                  </div>
                  <p className="text-muted" style={{ fontSize: 'var(--text-xs)', marginTop: '6px' }}>
                    {u.note}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Your place among the crowd */}
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={18} color="var(--accent-peach)" />
              <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600 }}>Your place among the crowd</h2>
            </div>
            <p className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
              How your two instincts align with the sample distribution.
            </p>

            <div
              style={{
                padding: '18px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-subtle" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                  Q1 ALIGNMENT
                </span>
                <span className="badge badge-peach">Common cluster (Sample)</span>
              </div>
              <p style={{ fontSize: '0.95rem' }}>
                Your first thought aligns with one of the top sensory clusters for <strong>Sunday</strong>.
              </p>
            </div>

            <div
              style={{
                padding: '18px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-subtle" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                  Q2 ALIGNMENT
                </span>
                <span className="badge badge-indigo">Rarely shared (Sample)</span>
              </div>
              <p style={{ fontSize: '0.95rem' }}>
                Very few participants in this preview picked an association like yours when asked what never comes to
                mind.
              </p>
            </div>
          </section>
        </div>

        {/* Section 5 — The surprising reveal */}
        <section className="card-featured" style={{ padding: 'var(--space-5)' }}>
          <span className="eyebrow">The surprising reveal</span>
          <h2 className="heading-section" style={{ marginTop: '8px' }}>
            {SAMPLE_RESULTS.surprisingReveal.title}
          </h2>
          <p className="text-muted" style={{ marginTop: '12px', maxWidth: '720px', fontSize: 'var(--text-body-lg)' }}>
            {SAMPLE_RESULTS.surprisingReveal.summary}
          </p>
        </section>
      </div>
    </div>
  );
}
