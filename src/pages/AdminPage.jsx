import React, { useState } from 'react';
import { Lock, Plus, Calendar, CheckCircle2, ArrowLeft, Users, ShieldAlert, RefreshCw } from 'lucide-react';
import { fetchAdminMindles, fetchAdminStats, saveAdminMindle } from '../api/mindleApi';

function addDaysISO(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function AdminPage({ onNavigate, onToast }) {
  const [adminKey, setAdminKey] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [authError, setAuthError] = useState('');
  const [scheduledList, setScheduledList] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const [number, setNumber] = useState(2);
  const [scheduledDate, setScheduledDate] = useState(addDaysISO(1));
  const [set1Q1, setSet1Q1] = useState('');
  const [set1Q2, setSet1Q2] = useState('');
  const [set2Q1, setSet2Q1] = useState('');
  const [set2Q2, setSet2Q2] = useState('');

  const loadList = async (key) => {
    const [data, statsData] = await Promise.all([
      fetchAdminMindles(key),
      fetchAdminStats(key),
    ]);
    setScheduledList(data.mindles || []);
    setStats(statsData);
    if (data.mindles?.length) {
      const maxNum = Math.max(...data.mindles.map((m) => m.number));
      setNumber(maxNum + 1);
    }
  };

  const handleUnlock = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);
    try {
      await loadList(adminKey);
      setUnlocked(true);
    } catch (err) {
      setAuthError(err.message || 'Invalid passcode or server offline.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!set1Q1.trim() || !set1Q2.trim() || !set2Q1.trim() || !set2Q2.trim()) {
      onToast('Please fill in all 4 questions (Set 1 & Set 2).', 'error');
      return;
    }

    setLoading(true);
    try {
      await saveAdminMindle(adminKey, {
        number: Number(number),
        scheduledDate,
        set1: { q1Prompt: set1Q1, q2Prompt: set1Q2 },
        set2: { q1Prompt: set2Q1, q2Prompt: set2Q2 },
      });
      await loadList(adminKey);
      onToast(`Saved Mindle #${number} for ${scheduledDate}!`);
      setSet1Q1('');
      setSet1Q2('');
      setSet2Q1('');
      setSet2Q2('');
    } catch (err) {
      onToast(err.message || 'Could not save Mindle.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEditExisting = (m) => {
    setNumber(m.number);
    setScheduledDate(m.scheduledDate);
    setSet1Q1(m.sets[0]?.q1Prompt || '');
    setSet1Q2(m.sets[0]?.q2Prompt || '');
    setSet2Q1(m.sets[1]?.q1Prompt || '');
    setSet2Q2(m.sets[1]?.q2Prompt || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
          <span className="eyebrow">Creator Studio</span>
          <h1 className="heading-page" style={{ marginTop: '6px' }}>
            Upload &amp; Schedule Questions
          </h1>
          <p className="text-muted" style={{ marginTop: '6px' }}>
            Schedule Set 1 &amp; Set 2 question pairs for today and the next 3 days.
          </p>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="card" style={{ maxWidth: '420px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Lock size={18} color="var(--accent-peach)" />
              <h2 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Enter creator passcode</h2>
            </div>
            <div className="field">
              <input
                type="password"
                className="input"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                placeholder="Admin passcode"
              />
              {authError && <span className="field-error">{authError}</span>}
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : 'Unlock Question Studio'}
            </button>
          </form>
        ) : (
          <>
            {/* Live Crowd & Security Stats */}
            {stats && (
              <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Users size={17} color="var(--accent-peach)" />
                    <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600 }}>Live crowd &amp; security</h2>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => loadList(adminKey)}
                    style={{ height: '34px' }}
                  >
                    <RefreshCw size={13} /> Refresh
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
                  <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-subtle)' }}>
                    <div className="text-subtle" style={{ fontSize: '0.72rem', fontWeight: 600 }}>TOTAL VIEWS</div>
                    <div className="font-serif" style={{ fontSize: '1.75rem', fontWeight: 600, marginTop: '4px' }}>{stats.totalViews ?? 0}</div>
                  </div>
                  <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-subtle)' }}>
                    <div className="text-subtle" style={{ fontSize: '0.72rem', fontWeight: 600 }}>REAL PLAYERS</div>
                    <div className="font-serif" style={{ fontSize: '1.75rem', fontWeight: 600, marginTop: '4px' }}>{stats.totalPlayers}</div>
                  </div>
                  <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-subtle)' }}>
                    <div className="text-subtle" style={{ fontSize: '0.72rem', fontWeight: 600 }}>SETS SUBMITTED</div>
                    <div className="font-serif" style={{ fontSize: '1.75rem', fontWeight: 600, marginTop: '4px' }}>{stats.totalQ2Answers}</div>
                  </div>
                  <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-subtle)' }}>
                    <div className="text-subtle" style={{ fontSize: '0.72rem', fontWeight: 600 }}>BLOCKED INPUTS</div>
                    <div className="font-serif" style={{ fontSize: '1.75rem', fontWeight: 600, marginTop: '4px', color: 'var(--accent-peach)' }}>{stats.security.blockedInputs}</div>
                  </div>
                  <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-subtle)' }}>
                    <div className="text-subtle" style={{ fontSize: '0.72rem', fontWeight: 600 }}>RATE / ADMIN BLOCKS</div>
                    <div className="font-serif" style={{ fontSize: '1.75rem', fontWeight: 600, marginTop: '4px', color: 'var(--accent-indigo)' }}>
                      {stats.security.rateLimited + stats.security.failedAdmin}
                    </div>
                  </div>
                </div>

                {stats.recentSubmissions?.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <span className="text-subtle" style={{ fontSize: '0.72rem', fontWeight: 600 }}>
                      LATEST PLAYER ANSWERS
                    </span>
                    {stats.recentSubmissions.slice(0, 8).map((item, i) => (
                      <div
                        key={i}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--bg-primary)',
                          border: '1px solid var(--border-subtle)',
                          fontSize: '0.82rem',
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'space-between',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <strong>{item.playerName}</strong>{' '}
                          <span className="text-subtle">({item.mindleId} · Set {item.setNumber})</span>
                          <div className="text-muted" style={{ marginTop: '2px' }}>
                            Q1: &ldquo;{item.q1}&rdquo; · Q2: &ldquo;{item.q2}&rdquo;
                          </div>
                        </div>
                        {item.isFirst && <span className="badge badge-indigo">1st to say</span>}
                      </div>
                    ))}
                  </div>
                )}

                {stats.contactMessages?.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
                    <span className="text-subtle" style={{ fontSize: '0.72rem', fontWeight: 600 }}>
                      CONTACT MESSAGES
                    </span>
                    {stats.contactMessages.map((msg, i) => (
                      <div
                        key={i}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--bg-primary)',
                          border: '1px solid var(--border-subtle)',
                          fontSize: '0.82rem',
                        }}
                      >
                        <strong style={{ color: 'var(--accent-peach)' }}>{msg.email}</strong>
                        <p className="text-muted" style={{ marginTop: '3px' }}>
                          {msg.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Question Upload Form */}
            <form onSubmit={handleSave} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-end' }}>
                <div className="field" style={{ width: '130px' }}>
                  <label className="field-label" htmlFor="adm-num">Mindle #</label>
                  <input
                    id="adm-num"
                    type="number"
                    min="1"
                    className="input"
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                  />
                </div>
                <div className="field" style={{ flex: '1 1 180px' }}>
                  <label className="field-label" htmlFor="adm-date">Scheduled date</label>
                  <input
                    id="adm-date"
                    type="date"
                    className="input"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {[
                    { label: 'Today', offset: 0 },
                    { label: '+1 day', offset: 1 },
                    { label: '+2 days', offset: 2 },
                    { label: '+3 days', offset: 3 },
                  ].map((d) => (
                    <button
                      key={d.offset}
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setScheduledDate(addDaysISO(d.offset))}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Set 1 */}
              <div
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <span className="badge badge-peach" style={{ alignSelf: 'flex-start' }}>Set 1 of 2</span>
                <div className="field">
                  <label className="field-label">Prompt 1 (Common thinking)</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., What comes to your mind when you hear Rain?"
                    value={set1Q1}
                    onChange={(e) => setSet1Q1(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label className="field-label">Prompt 2 (Never comes to mind)</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., What word could never come to one's mind when hearing Rain?"
                    value={set1Q2}
                    onChange={(e) => setSet1Q2(e.target.value)}
                  />
                </div>
              </div>

              {/* Set 2 */}
              <div
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <span className="badge badge-indigo" style={{ alignSelf: 'flex-start' }}>Set 2 of 2</span>
                <div className="field">
                  <label className="field-label">Prompt 1 (Common thinking)</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., What comes to your mind when you hear Airport?"
                    value={set2Q1}
                    onChange={(e) => setSet2Q1(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label className="field-label">Prompt 2 (Never comes to mind)</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., What word could never come to one's mind when hearing Airport?"
                    value={set2Q2}
                    onChange={(e) => setSet2Q2(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  <Plus size={16} /> Save &amp; schedule Mindle #{number}
                </button>
              </div>
            </form>

            {/* Scheduled Mindles List */}
            <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={17} color="var(--accent-peach)" />
                <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600 }}>Scheduled Mindles</h2>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {scheduledList.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      padding: '14px 16px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-primary)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <strong>{m.title}</strong>
                        <span className="badge badge-neutral">{m.scheduledDate}</span>
                        <CheckCircle2 size={14} color="var(--status-success)" />
                      </div>
                      <p className="text-muted" style={{ fontSize: 'var(--text-xs)', marginTop: '4px' }}>
                        Set 1: {m.sets[0]?.q1Prompt} · Set 2: {m.sets[1]?.q1Prompt}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleEditExisting(m)}
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
