import React, { useState, useEffect } from 'react';
import { ArrowRight, CheckCircle2, AlertCircle, RotateCcw, Sparkles, Users, Share2, Clock, Flame } from 'lucide-react';
import { TODAY_EXPERIMENT } from '../data/mockData';
import { fetchTodayMindle, saveQ1Answer, submitSetAnswers, trackEvent, getABVariant } from '../api/mindleApi';
import { trackStartPlaying, trackSubmitAnswer, trackViewResult, trackShareResult } from '../utils/analytics';

const MAX_CHARS = 120;

function ImmersiveQuestion({ text }) {
  const words = text.split(' ');
  return (
    <h1 className="heading-question" aria-label={text}>
      {words.map((word, idx) => (
        <React.Fragment key={`${idx}-${word}`}>
          <span
            className="immersive-word"
            style={{ animationDelay: `${Math.min(idx * 34, 480)}ms` }}
          >
            {word}
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </h1>
  );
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

export function DailyExperimentPage({
  playerName,
  hasEnteredName = true,
  onSetPlayerName,
  todaySubmission,
  onCompleteExperiment,
  onNavigate,
  onToast,
}) {
  const [mindle, setMindle] = useState({ ...TODAY_EXPERIMENT, isLiveBackend: false });
  const sets = mindle.sets;
  const alreadyDoneAll = todaySubmission?.setsCompleted === sets.length && todaySubmission?.setAnswers?.length > 0;
  const [setIndex, setSetIndex] = useState(alreadyDoneAll ? sets.length - 1 : 0);
  const currentSet = sets[setIndex];

  // 'name-gate' | 'q1' | 'transition' | 'q2' | 'submitting' | 'set-results' | 'error'
  const [stepState, setStepState] = useState(
    alreadyDoneAll ? 'set-results' : !hasEnteredName ? 'name-gate' : 'q1'
  );
  const [tempName, setTempName] = useState('');
  const [nameGateError, setNameGateError] = useState('');
  const [q1Answer, setQ1Answer] = useState('');
  const [q2Answer, setQ2Answer] = useState('');
  const [inlineError, setInlineError] = useState('');
  const [setResults, setSetResults] = useState(
    alreadyDoneAll ? todaySubmission.setAnswers[todaySubmission.setAnswers.length - 1] : null
  );
  const [completedSets, setCompletedSets] = useState(todaySubmission?.setAnswers || []);
  const [countdown, setCountdown] = useState(getTimeUntilMidnight);
  const abVariant = getABVariant();

  useEffect(() => {
    fetchTodayMindle().then((data) => {
      if (data?.sets?.length) {
        setMindle(data);
      }
    });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCountdown(getTimeUntilMidnight()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleStartWithName = (e) => {
    e.preventDefault();
    if (!tempName.trim()) {
      setNameGateError('Enter your name to begin.');
      return;
    }
    setNameGateError('');
    onSetPlayerName?.(tempName.trim());
    trackEvent('start_playing', mindle.id, currentSet.setNumber);
    trackStartPlaying(mindle.id, currentSet.setNumber);
    setStepState('q1');
  };

  const handleContinueToQ2 = async (e) => {
    e.preventDefault();
    if (!q1Answer.trim()) return;
    setInlineError('');

    try {
      await saveQ1Answer(mindle.id, currentSet.setNumber, playerName, q1Answer);
    } catch (err) {
      // If backend rejects gibberish (400), show validation; if offline, allow local fallback
      if (err.message && !err.message.includes('Failed to fetch')) {
        setInlineError(err.message);
        return;
      }
    }

    setStepState('transition');
    setTimeout(() => {
      setStepState('q2');
    }, 350);
  };

  const handleSubmitSet = async (e) => {
    e.preventDefault();
    if (!q2Answer.trim()) return;
    setInlineError('');
    setStepState('submitting');

    try {
      const result = await submitSetAnswers(
        mindle.id,
        currentSet.setNumber,
        playerName,
        q1Answer,
        q2Answer
      );
      const entry = {
        setNumber: result.setNumber,
        q1: result.q1,
        q2: result.q2,
        q1Stats: result.q1Stats,
        q2Stats: result.q2Stats,
        isLive: true,
      };
      const nextCompleted = [...completedSets.filter((s) => s.setNumber !== currentSet.setNumber), entry];
      setCompletedSets(nextCompleted);
      setSetResults(entry);

      if (nextCompleted.length >= sets.length) {
        const todayKey = new Date().toISOString().slice(0, 10);
        if (localStorage.getItem('mindle_last_played') !== todayKey) {
          const prevStreak = Number(localStorage.getItem('mindle_streak') || '0');
          localStorage.setItem('mindle_streak', String(prevStreak + 1));
          localStorage.setItem('mindle_last_played', todayKey);
        }
      }

      onCompleteExperiment({
        q1: nextCompleted[0]?.q1 || q1Answer.trim(),
        q2: nextCompleted[0]?.q2 || q2Answer.trim(),
        setsCompleted: nextCompleted.length,
        setAnswers: nextCompleted,
      });
      trackEvent('submit_answer', mindle.id, currentSet.setNumber);
      trackEvent('view_result', mindle.id, currentSet.setNumber);
      trackSubmitAnswer(mindle.id, currentSet.setNumber);
      trackViewResult(mindle.id, currentSet.setNumber);
      setStepState('set-results');
    } catch (err) {
      setInlineError(err.message || 'Could not reach the Mindle server.');
      setStepState('error');
    }
  };

  const handleNextSet = () => {
    const nextIdx = setIndex + 1;
    if (nextIdx < sets.length) {
      setSetIndex(nextIdx);
      setQ1Answer('');
      setQ2Answer('');
      setInlineError('');
      setSetResults(null);
      setStepState('q1');
    }
  };

  const handleShare = async () => {
    const lines = [`${mindle.title} · You aren't that unique. Are you?`];
    completedSets.forEach((s) => {
      const q1Pct = s.q1Stats?.resemblancePercent ?? 0;
      const q2Text = s.q2Stats?.isFirst
        ? `1st out of ${s.q2Stats.totalParticipants}!`
        : `Caught! ${s.q2Stats?.matchPercent}% also said it`;
      lines.push(`Set ${s.setNumber}: ${q1Pct}% thought like me · Q2: ${q2Text}`);
    });
    const shareText = lines.join('\n');

    try {
      await navigator.clipboard.writeText(shareText);
      trackEvent('share_result', mindle.id, currentSet.setNumber);
      trackShareResult(mindle.id, currentSet.setNumber);
      onToast?.('Result copied! Paste it in your group chat.');
    } catch {
      onToast?.('Copy not supported in this browser.', 'error');
    }
  };

  const progressPercent =
    stepState === 'q1' || stepState === 'transition' ? 50 : 100;

  return (
    <div className="page-shell">
      <div className="container-narrow">
        {/* Header & Set Progress */}
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="badge badge-peach">{mindle.title}</span>
              <span className="badge badge-neutral">{currentSet.label}</span>
              <span className="text-subtle" style={{ fontSize: 'var(--text-sm)' }}>
                {mindle.date}
              </span>
            </div>
            <span className="text-muted" style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>
              {stepState === 'q1' && 'Prompt 1 of 2'}
              {(stepState === 'q2' || stepState === 'submitting') && 'Prompt 2 of 2'}
              {stepState === 'set-results' && `Set ${currentSet.setNumber} results`}
            </span>
          </div>
          <div className="progress-track" style={{ marginTop: '14px' }}>
            <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        {/* STATE: Name Gate (if user came from How it works or direct link without entering name) */}
        {stepState === 'name-gate' && (
          <form onSubmit={handleStartWithName} className="card" style={{ padding: 'var(--space-5)' }}>
            <span className="badge badge-peach">{mindle.title}</span>
            <h1 className="heading-question" style={{ marginTop: '16px' }}>
              Before we start, what&apos;s your name?
            </h1>
            <p className="text-muted" style={{ marginTop: '10px', fontSize: 'var(--text-body-lg)' }}>
              Enter your name to begin {mindle.title}.
            </p>
            <div className="field" style={{ marginTop: '24px' }}>
              <input
                type="text"
                className={`input ${nameGateError ? 'input-error' : ''}`}
                placeholder="Enter your name..."
                value={tempName}
                onChange={(e) => {
                  setTempName(e.target.value);
                  if (nameGateError) setNameGateError('');
                }}
                autoFocus
              />
              {nameGateError && <span className="field-error">{nameGateError}</span>}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button type="submit" className="btn btn-primary mobile-full-btn">
                Start {mindle.title} <ArrowRight size={18} />
              </button>
            </div>
          </form>
        )}

        {/* STATE: Question 1 Active */}
        {stepState === 'q1' && (
          <form onSubmit={handleContinueToQ2} className="question-card-3d q1-rim">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <span className="badge badge-peach">First instinct · {currentSet.label}</span>
              <span className="text-subtle" style={{ fontSize: 'var(--text-xs)' }}>
                {mindle.title}
              </span>
            </div>

            <ImmersiveQuestion key={`q1-${setIndex}`} text={currentSet.q1.prompt} />
            <p className="text-muted" style={{ marginTop: '12px', fontSize: 'var(--text-body-lg)' }}>
              {currentSet.q1.hint}
            </p>

            <div className="field" style={{ marginTop: '28px' }}>
              <textarea
                aria-label="Your answer to prompt 1"
                className={`textarea ${inlineError ? 'input-error' : ''}`}
                maxLength={MAX_CHARS}
                placeholder={currentSet.q1.placeholder}
                value={q1Answer}
                onChange={(e) => {
                  setQ1Answer(e.target.value);
                  if (inlineError) setInlineError('');
                }}
                autoFocus
              />
              {inlineError && <span className="field-error">{inlineError}</span>}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                <span className="text-subtle" style={{ fontSize: 'var(--text-xs)' }}>
                  Saved before the contrasting prompt appears.
                </span>
                <span className="text-subtle" style={{ fontSize: 'var(--text-xs)' }}>
                  {q1Answer.length} / {MAX_CHARS}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button type="submit" className="btn btn-primary mobile-full-btn" disabled={!q1Answer.trim()}>
                Continue <ArrowRight size={18} />
              </button>
            </div>
          </form>
        )}

        {/* STATE: Subtle Transition */}
        {stepState === 'transition' && (
          <div className="card" style={{ padding: 'var(--space-8) var(--space-4)', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto', color: 'var(--accent-peach)' }} />
            <p className="text-muted" style={{ marginTop: '16px' }}>
              First thought locked in. Revealing the contrasting prompt...
            </p>
          </div>
        )}

        {/* STATE: Question 2 Active */}
        {(stepState === 'q2' || stepState === 'submitting') && (
          <form onSubmit={handleSubmitSet} className="question-card-3d q2-rim">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <span className="badge badge-indigo">Never comes to mind · {currentSet.label}</span>
              <span className="text-subtle" style={{ fontSize: 'var(--text-xs)' }}>
                {mindle.title}
              </span>
            </div>

            <ImmersiveQuestion key={`q2-${setIndex}`} text={currentSet.q2.prompt} />
            <p className="text-muted" style={{ marginTop: '12px', fontSize: 'var(--text-body-lg)' }}>
              {currentSet.q2.hint}
            </p>

            <div className="field" style={{ marginTop: '28px' }}>
              <textarea
                aria-label="Your answer to prompt 2"
                className="textarea"
                maxLength={MAX_CHARS}
                placeholder={currentSet.q2.placeholder}
                value={q2Answer}
                onChange={(e) => setQ2Answer(e.target.value)}
                disabled={stepState === 'submitting'}
                autoFocus
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                <span className="text-subtle" style={{ fontSize: 'var(--text-xs)' }}>
                  Use a real word or phrase.
                </span>
                <span className="text-subtle" style={{ fontSize: 'var(--text-xs)' }}>
                  {q2Answer.length} / {MAX_CHARS}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button
                type="submit"
                className="btn btn-primary mobile-full-btn"
                disabled={!q2Answer.trim() || stepState === 'submitting'}
              >
                {stepState === 'submitting' ? (
                  <>
                    <span className="spinner" /> Analyzing your thoughts...
                  </>
                ) : (
                  <>
                    Submit &amp; see results <CheckCircle2 size={18} />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* STATE: Submission Error */}
        {stepState === 'error' && (
          <div className="card" style={{ padding: 'var(--space-6) var(--space-4)', textAlign: 'center', borderColor: 'rgba(235, 115, 115, 0.4)' }}>
            <AlertCircle size={40} color="var(--status-error)" style={{ margin: '0 auto' }} />
            <h2 className="heading-section" style={{ marginTop: '16px' }}>
              Couldn&apos;t analyze your set
            </h2>
            <p className="text-muted" style={{ maxWidth: '420px', margin: '10px auto 0' }}>
              {inlineError || 'Make sure the FastAPI server is running or try again.'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '24px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setInlineError('');
                  setStepState('q2');
                }}
              >
                <RotateCcw size={16} /> Back to edit
              </button>
            </div>
          </div>
        )}

        {/* STATE: Instant Live Results Revealed Right After Submit */}
        {stepState === 'set-results' && setResults && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="card-featured" style={{ padding: 'var(--space-5)' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                <span className="badge badge-success">
                  <CheckCircle2 size={13} /> Set {setResults.setNumber} analyzed
                </span>
                <span className="text-subtle" style={{ fontSize: 'var(--text-xs)' }}>
                  {setResults.q2Stats.totalParticipants} total participants
                </span>
              </div>

              <h1 className="heading-page" style={{ marginTop: '14px' }}>
                {setResults.q2Stats.isFirst
                  ? 'You outsmarted the crowd.'
                  : 'Great minds think a little too alike.'}
              </h1>
              <p className="text-muted" style={{ marginTop: '6px', fontSize: '0.92rem' }}>
                {setResults.q1Stats.resemblancePercent >= 25
                  ? `Your first instinct matched ${setResults.q1Stats.resemblancePercent}% of players—`
                  : `Only ${setResults.q1Stats.resemblancePercent}% shared your first instinct—`}
                {setResults.q2Stats.isFirst
                  ? `and nobody else on earth said "${setResults.q2}" yet.`
                  : `and ${setResults.q2Stats.matchPercent}% of people beat you to "${setResults.q2}".`}
              </p>

              {/* Section 1: Resemblance for First Prompt */}
              <div
                style={{
                  marginTop: '24px',
                  padding: '22px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--accent-peach-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <span className="badge badge-peach">
                    <Users size={12} /> First thought · Crowd match
                  </span>
                  <span className="font-serif" style={{ color: 'var(--accent-peach)', fontWeight: 700, fontSize: '1.5rem', lineHeight: 1 }}>
                    {setResults.q1Stats.resemblancePercent}%
                  </span>
                </div>

                <div>
                  <p className="font-serif" style={{ fontSize: '1.45rem', color: 'var(--text-primary)' }}>
                    &ldquo;{setResults.q1}&rdquo;
                  </p>
                  <p style={{ fontSize: '0.94rem', color: 'var(--text-primary)', marginTop: '8px', fontWeight: 500, lineHeight: 1.5 }}>
                    {setResults.q1Stats.resemblancePercent >= 25
                      ? `Confirmed: you're right in the herd. ${setResults.q1Stats.resemblancePercent}% of minds went straight to "${setResults.q1Stats.clusterLabel}" without even blinking.`
                      : setResults.q1Stats.resemblancePercent >= 10
                      ? `Predictable—just with a slight detour. ${setResults.q1Stats.resemblancePercent}% of people still landed right in "${setResults.q1Stats.clusterLabel}".`
                      : `Okay, we'll admit it—only ${setResults.q1Stats.resemblancePercent}% thought of this first. Don't get cocky yet.`}
                  </p>
                </div>

                {/* Conversational contrast using real crowd words */}
                {(setResults.q1Stats.mostCommonWords?.length >= 2) && (
                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(243, 200, 155, 0.07)',
                      border: '1px solid rgba(243, 200, 155, 0.18)',
                      fontSize: '0.86rem',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.5,
                    }}
                  >
                    Some thought of{' '}
                    <strong style={{ color: 'var(--text-primary)' }}>
                      &ldquo;{setResults.q1Stats.mostCommonWords[0].word}&rdquo;
                    </strong>
                    , while others went to{' '}
                    <strong style={{ color: 'var(--text-primary)' }}>
                      &ldquo;{setResults.q1Stats.mostCommonWords[1].word}&rdquo;
                    </strong>
                    {setResults.q1Stats.mostCommonWords[2] && (
                      <>
                        {' '}and{' '}
                        <strong style={{ color: 'var(--text-primary)' }}>
                          &ldquo;{setResults.q1Stats.mostCommonWords[2].word}&rdquo;
                        </strong>
                      </>
                    )}
                    .
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                  <span className="text-subtle" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                    MOST COMMON WORDS (QUESTION 1):
                  </span>
                  {(setResults.q1Stats.mostCommonWords || setResults.q1Stats.topClusters).slice(0, 4).map((item) => {
                    const label = item.word || item.label;
                    return (
                      <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{label}</span>
                          <span className="text-subtle">{item.percentage}%</span>
                        </div>
                        <div className="result-bar-track" style={{ height: '7px' }}>
                          <div className="result-bar-fill peach" style={{ width: `${item.percentage}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Uniqueness for NEVER COMES TO MIND */}
              <div
                style={{
                  marginTop: '16px',
                  padding: '22px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-primary)',
                  border: `1px solid ${setResults.q2Stats.isFirst ? 'var(--accent-indigo-border)' : 'var(--accent-peach-border)'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <span className="badge badge-indigo">
                    <Sparkles size={12} /> Never comes to mind · Uniqueness
                  </span>
                  <span
                    className="font-serif"
                    style={{
                      fontWeight: 700,
                      fontSize: '1.45rem',
                      lineHeight: 1,
                      color: setResults.q2Stats.isFirst ? 'var(--accent-indigo)' : 'var(--accent-peach)',
                    }}
                  >
                    {setResults.q2Stats.isFirst ? '#1 First!' : `${setResults.q2Stats.matchPercent}% match`}
                  </span>
                </div>

                <p className="font-serif" style={{ fontSize: '1.45rem' }}>
                  &ldquo;{setResults.q2}&rdquo;
                </p>

                {setResults.q2Stats.isFirst ? (
                  <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                    Untouched! Out of <strong>{setResults.q2Stats.totalParticipants.toLocaleString()}</strong> minds,{' '}
                    <span style={{ color: 'var(--accent-indigo)', fontWeight: 600 }}>
                      you were the very first person to say this.
                    </span>
                  </p>
                ) : (
                  <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                    Caught!{' '}
                    <span style={{ color: 'var(--accent-peach)', fontWeight: 600 }}>
                      {setResults.q2Stats.matchPercent}% of people
                    </span>{' '}
                    also wrote &ldquo;{setResults.q2Stats.matchedPhrase || setResults.q2}&rdquo;.
                  </p>
                )}

                {(setResults.q2Stats.mostUniqueWords?.length > 0 || setResults.q2Stats.outliers?.length > 0) && (() => {
                  const uniqueList =
                    setResults.q2Stats.mostUniqueWords ||
                    setResults.q2Stats.outliers.map((w) => ({ word: w, count: 1 }));
                  return (
                    <div style={{ marginTop: '6px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                        One mind thought of{' '}
                        <strong style={{ color: 'var(--text-primary)' }}>&ldquo;{uniqueList[0].word}&rdquo;</strong>
                        {uniqueList[1] && (
                          <>
                            , while another went to{' '}
                            <strong style={{ color: 'var(--text-primary)' }}>&ldquo;{uniqueList[1].word}&rdquo;</strong>
                          </>
                        )}
                        .
                      </p>
                      <span className="text-subtle" style={{ fontSize: '0.72rem', fontWeight: 600 }}>
                        MOST UNIQUE WORDS (QUESTION 2):
                      </span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {uniqueList.map((item) => (
                          <span key={item.word} className="badge badge-indigo">
                            {item.word}
                            <span style={{ opacity: 0.75, fontSize: '0.7rem' }}>
                              · {item.count === 1 ? '1 person' : `${item.count} people`}
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Screaming Curiosity Loop / Dare Banner */}
              <div
                style={{
                  marginTop: '20px',
                  padding: '16px 18px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: setIndex < sets.length - 1 ? 'rgba(243, 200, 155, 0.08)' : 'rgba(129, 140, 248, 0.08)',
                  border: `1px solid ${setIndex < sets.length - 1 ? 'var(--accent-peach-border)' : 'var(--accent-indigo-border)'}`,
                }}
              >
                {setIndex < sets.length - 1 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <strong style={{ fontSize: '0.95rem', color: 'var(--accent-peach)' }}>
                      {setResults.q2Stats.isFirst
                        ? 'You beat the crowd on Set 1—think it was luck?'
                        : 'The crowd caught you on Set 1.'}
                    </strong>
                    <span className="text-muted" style={{ fontSize: '0.85rem' }}>
                      {setResults.q2Stats.isFirst
                        ? 'Set 2 is live right now. Prove you can go 2-for-2.'
                        : 'Redemption is 15 seconds away. Try to stump everyone in Set 2.'}
                    </span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                      <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Flame size={15} color="var(--accent-peach)" /> You finished {mindle.title}!
                      </strong>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <Clock size={13} color="var(--accent-peach)" /> Next Mindle in <strong style={{ color: 'var(--text-primary)' }}>{countdown}</strong>
                      </span>
                    </div>
                    <span className="text-muted" style={{ fontSize: '0.85rem' }}>
                      {completedSets.filter((s) => s.q2Stats?.isFirst).length === sets.length
                        ? '2-for-2 untouched! Share your score and see if your friends can match it.'
                        : 'Share your Mindle with a friend—see if their mind goes to the exact same place.'}
                    </span>
                  </div>
                )}
              </div>

              {/* Looping & Share Action Buttons */}
              <div
                className="mobile-stack"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  marginTop: '18px',
                }}
              >
                {setIndex < sets.length - 1 ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-secondary mobile-full-btn"
                      onClick={() => onNavigate('landing')}
                    >
                      Back to home
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary mobile-full-btn"
                      onClick={handleNextSet}
                    >
                      {setResults.q2Stats.isFirst ? 'Go 2-for-2 in Set 2' : 'Redeem yourself in Set 2'}{' '}
                      <ArrowRight size={18} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn btn-secondary mobile-full-btn"
                      onClick={() => onNavigate('landing')}
                    >
                      Back to home
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary mobile-full-btn"
                      onClick={handleShare}
                    >
                      <Share2 size={16} /> {abVariant === 'B' ? 'Dare a friend to beat this' : 'Share my Mindle'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
