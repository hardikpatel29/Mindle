import React, { useState, useEffect } from 'react';
import { HelpCircle, ArrowRight, Flame, Clock, CheckCircle2 } from 'lucide-react';
import { Logo } from '../components/Logo';
import { fetchTodayMindle, trackEvent } from '../api/mindleApi';
import { trackLandingView, trackStartPlaying } from '../utils/analytics';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getCurrentWeekDays() {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());

  return Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + idx);
    const isToday = d.toDateString() === now.toDateString();
    const isPast = d < now && !isToday;
    return {
      day: DAY_NAMES[d.getDay()],
      num: d.getDate(),
      status: isToday ? 'today' : isPast ? 'past' : 'upcoming',
    };
  });
}

function formatTodayLabel() {
  return new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function getTimeUntilMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diff = Math.max(0, Math.floor((midnight - now) / 1000));
  const h = String(Math.floor(diff / 3600)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const s = String(diff % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function LandingPage({
  onNavigate,
  onShowInfo,
  todaySubmission,
  initialName = '',
  onStartWithName,
}) {
  const [name, setName] = useState(initialName);
  const [nameError, setNameError] = useState('');
  const [mindleMeta, setMindleMeta] = useState(() => ({ title: 'Mindle #1', date: formatTodayLabel() }));
  const [countdown, setCountdown] = useState(getTimeUntilMidnight);
  const weekDays = getCurrentWeekDays();

  const streak = Number(localStorage.getItem('mindle_streak') || (todaySubmission ? '1' : '0'));

  useEffect(() => {
    trackEvent('landing_view');
    trackLandingView();
    fetchTodayMindle().then((data) => {
      if (data?.title) {
        setMindleMeta({ title: data.title, date: data.date });
      }
    });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCountdown(getTimeUntilMidnight()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handlePlay = (e) => {
    e.preventDefault();
    if (!todaySubmission && !name.trim()) {
      setNameError('Enter your name to begin.');
      return;
    }
    setNameError('');
    if (name.trim()) {
      onStartWithName(name.trim());
    }
    trackEvent('start_playing');
    trackStartPlaying();
    onNavigate('experiment');
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        animation: 'fadeSlideUp 280ms var(--ease-out)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        {/* Larger Brand Logo + Curiosity-Building Copy */}
        <div
          style={{
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Logo size="lg" onClick={() => onNavigate('landing')} />
          <p
            className="font-serif"
            style={{
              fontSize: '1.35rem',
              fontStyle: 'italic',
              color: 'var(--text-primary)',
              letterSpacing: '-0.01em',
              marginTop: '2px',
            }}
          >
            You aren&apos;t that unique. <span style={{ color: 'var(--accent-peach)' }}>Are you?</span>
          </p>
          <p
            className="text-muted"
            style={{
              fontSize: '0.88rem',
              maxWidth: '370px',
              lineHeight: 1.5,
            }}
          >
            Two contrasting sets. Same prompt for everyone. Think you can outsmart the crowd?
          </p>
        </div>

        {/* Subtle How it works + Streak Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('how-it-works')}
            style={{ borderRadius: '999px', padding: '0 14px', height: '34px', fontSize: '0.8rem' }}
          >
            <HelpCircle size={13} /> How it works
          </button>
          {streak > 0 && (
            <span className="badge badge-peach" style={{ height: '34px', padding: '0 12px' }}>
              <Flame size={13} /> {streak}-day streak
            </span>
          )}
        </div>

        {/* Main Card — Name + Mindle #1 */}
        <form
          onSubmit={handlePlay}
          className="card"
          style={{
            width: '100%',
            padding: '20px',
            borderRadius: '16px',
            borderColor: 'var(--border-default)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {/* Card Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="font-serif" style={{ fontWeight: 600, fontSize: '1.2rem' }}>
                  {mindleMeta.title}
                </span>
                <span className="text-subtle" style={{ fontSize: '0.8rem' }}>
                  {mindleMeta.date}
                </span>
              </div>
              <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: '2px' }}>
                2 sets of contrasting questions · 60 sec
              </div>
            </div>
            <span className="badge badge-neutral" style={{ fontSize: '0.72rem' }}>
              2 sets
            </span>
          </div>

          {/* Name Input + Play Button */}
          {!todaySubmission ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div className="mobile-stack" style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  className={`input ${nameError ? 'input-error' : ''}`}
                  placeholder="Enter your name to play..."
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  aria-label="Your name"
                  style={{ height: '48px', fontSize: '1rem' }}
                />
                <button
                  type="submit"
                  className="btn btn-primary mobile-full-btn"
                  style={{ height: '48px', padding: '0 22px', borderRadius: '12px', flexShrink: 0 }}
                >
                  Play <ArrowRight size={16} />
                </button>
              </div>
              {nameError && <span className="field-error">{nameError}</span>}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="submit"
                className="btn btn-primary btn-full"
                style={{ height: '46px', borderRadius: '12px' }}
              >
                <CheckCircle2 size={16} /> View today&apos;s results
              </button>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                }}
              >
                <Clock size={13} color="var(--accent-peach)" />
                Next Mindle drops in <strong style={{ color: 'var(--text-primary)' }}>{countdown}</strong>
              </div>
            </div>
          )}

          {/* 7-day Mini Strip */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: '6px',
            }}
          >
            {weekDays.map((d) => {
              const isToday = d.status === 'today';
              const isCompleted = isToday && todaySubmission;

              let bg = 'transparent';
              let color = 'var(--text-muted)';
              let border = '1px solid rgba(250, 246, 240, 0.05)';

              if (isCompleted) {
                bg = 'rgba(243, 200, 155, 0.14)';
                color = 'var(--accent-peach)';
                border = '1px solid rgba(243, 200, 155, 0.28)';
              } else if (isToday) {
                bg = 'rgba(250, 246, 240, 0.08)';
                color = 'var(--text-primary)';
                border = '1px solid rgba(243, 200, 155, 0.45)';
              }

              return (
                <div
                  key={d.num}
                  style={{
                    padding: '7px 4px',
                    borderRadius: '8px',
                    backgroundColor: bg,
                    color,
                    border,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '2px',
                    opacity: isToday ? 1 : 0.45,
                  }}
                >
                  <span style={{ fontSize: '0.68rem', fontWeight: 500 }}>{d.day}</span>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{d.num}</span>
                </div>
              );
            })}
          </div>
        </form>

        {/* Minimal Single-Line Footer */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '16px',
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
          }}
        >
          <a href="#about" onClick={(e) => { e.preventDefault(); onNavigate('about'); }}>About</a>
          <a href="#how-it-works" onClick={(e) => { e.preventDefault(); onNavigate('how-it-works'); }}>How it works</a>
          <a href="#privacy" onClick={(e) => { e.preventDefault(); onNavigate('privacy'); }}>Privacy</a>
          <a href="#terms" onClick={(e) => { e.preventDefault(); onNavigate('terms'); }}>Terms</a>
          <a href="#contact" onClick={(e) => { e.preventDefault(); onNavigate('contact'); }}>Contact</a>
        </div>
      </div>
    </div>
  );
}
