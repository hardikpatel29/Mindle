import React, { useState } from 'react';
import { ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';

function LegalShell({ eyebrow, title, onNavigate, children }) {
  return (
    <div className="page-shell">
      <div className="container-narrow" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => onNavigate('landing')}
            style={{ paddingLeft: 0, marginBottom: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <ArrowLeft size={16} /> Back to Mindle
          </button>
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="heading-page" style={{ marginTop: '8px' }}>
            {title}
          </h1>
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px', lineHeight: 1.75 }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function AboutPage({ onNavigate }) {
  return (
    <LegalShell eyebrow="About Mindle" title="A daily experiment in how people think" onNavigate={onNavigate}>
      <p className="text-muted">
        <strong style={{ color: 'var(--text-primary)' }}>mindle.</strong> is a daily social thinking experiment built around
        a simple question: <em>You aren&apos;t that unique. Are you?</em>
      </p>
      <p className="text-muted">
        Every day, Mindle presents two contrasting sets of prompts. First, you share the immediate thought that surfaces
        in your mind. Then—without being influenced beforehand—you share something that would never cross your mind.
      </p>
      <p className="text-muted">
        Once you submit, Mindle compares your instincts against the crowd in real time: showing which thoughts are shared
        by many people, and whether your unexpected word was truly the first of its kind.
      </p>
    </LegalShell>
  );
}

export function PrivacyPage({ onNavigate }) {
  return (
    <LegalShell eyebrow="Privacy Policy" title="Privacy Policy" onNavigate={onNavigate}>
      <p className="text-subtle" style={{ fontSize: 'var(--text-sm)' }}>
        Last updated: December 13, 2026
      </p>

      <div>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '8px' }}>1. Information We Collect</h2>
        <p className="text-muted">
          Mindle does not require account registration, email addresses, or passwords to play. When you participate, we
          store the display name you enter, your submitted text responses, and an anonymous browser session identifier in
          your browser&apos;s local storage to prevent duplicate submissions and maintain your local streak.
        </p>
      </div>

      <div>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '8px' }}>2. How Responses Are Used</h2>
        <p className="text-muted">
          Submitted words and phrases are normalized and grouped to calculate aggregate resemblance percentages, common
          word clusters, and uniqueness statistics. Individual usernames are not displayed alongside public crowd stats.
        </p>
      </div>

      <div>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '8px' }}>3. Cookies, Local Storage &amp; Advertising</h2>
        <p className="text-muted">
          We use browser local storage for session continuity and daily streak tracking. If third-party advertising partners
          (such as Google AdSense) are enabled in the future, they may use cookies to serve relevant ads based on prior
          visits. You can manage or clear cookies and local storage anytime through your browser settings.
        </p>
      </div>

      <div>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '8px' }}>4. Content Moderation &amp; Security</h2>
        <p className="text-muted">
          Automated filters screen submissions to block offensive, sexual, or abusive content and protect the service from
          automated spam using temporary IP-based rate limiting.
        </p>
      </div>
    </LegalShell>
  );
}

export function TermsPage({ onNavigate }) {
  return (
    <LegalShell eyebrow="Terms of Use" title="Terms of Use" onNavigate={onNavigate}>
      <p className="text-subtle" style={{ fontSize: 'var(--text-sm)' }}>
        Last updated: December 13, 2026
      </p>

      <div>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '8px' }}>1. Acceptance of Terms</h2>
        <p className="text-muted">
          By accessing or playing Mindle, you agree to these Terms of Use. Mindle is provided for entertainment and
          curiosity as an independent web experience.
        </p>
      </div>

      <div>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '8px' }}>2. Acceptable Submissions</h2>
        <p className="text-muted">
          You agree not to submit unlawful, abusive, sexually explicit, hateful, or automated spam content. We reserve the
          right to filter, reject, or remove any submission that violates these standards.
        </p>
      </div>

      <div>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '8px' }}>3. Availability &amp; Changes</h2>
        <p className="text-muted">
          We may update daily prompts, features, or availability at any time without prior notice.
        </p>
      </div>
    </LegalShell>
  );
}

export function ContactPage({ onNavigate, onToast }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) {
      onToast?.('Please enter your email and message.', 'error');
      return;
    }
    setSent(true);
    onToast?.('Message noted! Thank you for reaching out.');
  };

  return (
    <LegalShell eyebrow="Contact" title="Get in touch" onNavigate={onNavigate}>
      <p className="text-muted">
        Have a question, feedback, or a prompt suggestion for a future Mindle? Reach out anytime.
      </p>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '14px 16px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <Mail size={18} color="var(--accent-peach)" />
        <span>
          Direct email: <strong>hello@mindle.app</strong>
        </span>
      </div>

      {sent ? (
        <div
          style={{
            padding: '16px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--status-success-soft)',
            border: '1px solid rgba(124, 196, 154, 0.35)',
            color: 'var(--status-success)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <CheckCircle2 size={18} />
          <span>Thanks for your note! We appreciate your feedback.</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="field">
            <label className="field-label" htmlFor="contact-email">Your email</label>
            <input
              id="contact-email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="contact-msg">Message</label>
            <textarea
              id="contact-msg"
              className="textarea"
              placeholder="Share feedback or a prompt idea..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <div>
            <button type="submit" className="btn btn-primary btn-sm">
              Send message
            </button>
          </div>
        </form>
      )}
    </LegalShell>
  );
}
