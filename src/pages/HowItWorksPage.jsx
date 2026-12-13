import React from 'react';
import { ArrowRight } from 'lucide-react';
import { StepIllustration } from '../components/Illustrations';

export function HowItWorksPage({ onNavigate }) {
  const steps = [
    {
      num: 1,
      title: 'Answer',
      subtitle: 'Everyone gets the same pair of contrasting questions.',
      body: 'Each Mindle presents a pair of opposite prompts. First, you write whatever comes to mind immediately. Then—and only then—we reveal the second contrasting question.',
      example: 'Example: Q1: "What comes to mind when you hear Sunday?" · Q2: "What word could never come to one\'s mind when hearing Sunday?"',
    },
    {
      num: 2,
      title: 'Discover',
      subtitle: 'See how other people answered.',
      body: 'Once the experiment closes, similar responses are grouped together so you can see the strongest shared instincts alongside the quietest outliers.',
      example: 'Explore both the most common clusters and unexpected shared thoughts.',
    },
    {
      num: 3,
      title: 'Be surprised',
      subtitle: 'Discover how common or unusual your thoughts really are.',
      body: 'Sometimes an answer you assumed was obvious turns out to be rare. Other times, your strangest anti-thought is shared by dozens of strangers.',
      example: 'No scores. No leaderboards. Just pure curiosity.',
    },
  ];

  return (
    <div className="page-shell">
      <div className="container-narrow" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div style={{ textAlign: 'center' }}>
          <span className="eyebrow" style={{ justifyContent: 'center' }}>
            20-second guide
          </span>
          <h1 className="heading-page" style={{ marginTop: '10px' }}>
            How Mindle works
          </h1>
          <p className="text-muted" style={{ marginTop: '12px', fontSize: 'var(--text-body-lg)' }}>
            Two opposite prompts. One shared word. A daily mirror into how human minds connect.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {steps.map((s) => (
            <div
              key={s.num}
              className="card how-step-card"
              style={{
                display: 'grid',
                gridTemplateColumns: 'auto 1fr',
                gap: '24px',
                alignItems: 'start',
              }}
            >
              <div style={{ paddingTop: '4px' }}>
                <StepIllustration step={s.num} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className="badge badge-peach">Step 0{s.num}</span>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>{s.title}</h2>
                </div>
                <p style={{ fontWeight: 500, marginTop: '8px', color: 'var(--text-primary)' }}>{s.subtitle}</p>
                <p className="text-muted" style={{ marginTop: '8px', fontSize: '0.95rem' }}>
                  {s.body}
                </p>
                <div
                  style={{
                    marginTop: '14px',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-primary)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {s.example}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', paddingTop: 'var(--space-2)' }}>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('experiment')}>
            Play Mindle #1 <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
