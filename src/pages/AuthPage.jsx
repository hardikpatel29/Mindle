import React, { useState } from 'react';
import { Eye, EyeOff, ArrowRight, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';

export function AuthPage({ onAuthSuccess, onToast }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot' | 'reset'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const resetMessages = () => {
    setErrors({});
    setServerError('');
    setSuccessMsg('');
  };

  const switchMode = (nextMode) => {
    resetMessages();
    setMode(nextMode);
  };

  const validate = () => {
    const nextErrors = {};
    if (mode === 'signup' && name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    if (mode !== 'reset' && (!email.trim() || !email.includes('@'))) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if ((mode === 'login' || mode === 'signup' || mode === 'reset') && password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (mode === 'reset' && password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    resetMessages();
    if (!validate()) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);

      if (mode === 'forgot') {
        setSuccessMsg(`If an account exists for ${email}, a reset link has been sent.`);
        return;
      }

      if (mode === 'reset') {
        setSuccessMsg('Your password has been updated. You can now sign in.');
        setTimeout(() => switchMode('login'), 1000);
        return;
      }

      if (email.toLowerCase() === 'error@mindle.app') {
        setServerError('Invalid email or password. Please try again.');
        return;
      }

      onToast(mode === 'signup' ? 'Welcome to Mindle.' : 'Signed in successfully.');
      onAuthSuccess({
        name: mode === 'signup' ? name.trim() : 'Alex Rivera',
        email: email.trim(),
      });
    }, 550);
  };

  return (
    <div className="page-shell">
      <div className="container-narrow" style={{ maxWidth: '460px' }}>
        <div className="card" style={{ padding: 'var(--space-5)' }}>
          {mode !== 'forgot' && mode !== 'reset' ? (
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--space-4)' }}>
              <div className="tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
                  onClick={() => switchMode('login')}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  className={`tab-btn ${mode === 'signup' ? 'active' : ''}`}
                  onClick={() => switchMode('signup')}
                >
                  Create account
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => switchMode('login')}
              style={{ marginBottom: '16px', paddingLeft: 0, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <ArrowLeft size={16} /> Back to sign in
            </button>
          )}

          <h1 className="heading-section" style={{ textAlign: mode === 'forgot' || mode === 'reset' ? 'left' : 'center' }}>
            {mode === 'login' && 'Welcome back'}
            {mode === 'signup' && 'Join the experiment'}
            {mode === 'forgot' && 'Reset your password'}
            {mode === 'reset' && 'Choose a new password'}
          </h1>
          <p
            className="text-muted"
            style={{
              textAlign: mode === 'forgot' || mode === 'reset' ? 'left' : 'center',
              fontSize: 'var(--text-sm)',
              marginTop: '8px',
              marginBottom: 'var(--space-4)',
            }}
          >
            {mode === 'login' && 'Sign in to track your answers and unlock daily results.'}
            {mode === 'signup' && 'Save your thoughts and see how your mind compares over time.'}
            {mode === 'forgot' && 'Enter your email and we will send you a password reset link.'}
            {mode === 'reset' && 'Enter a new password for your Mindle account.'}
          </p>

          {serverError && (
            <div
              role="alert"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--status-error-soft)',
                border: '1px solid rgba(235, 115, 115, 0.35)',
                color: 'var(--status-error)',
                fontSize: 'var(--text-sm)',
                marginBottom: '20px',
              }}
            >
              <AlertCircle size={18} />
              <span>{serverError}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--status-success-soft)',
                border: '1px solid rgba(124, 196, 154, 0.35)',
                color: 'var(--status-success)',
                fontSize: 'var(--text-sm)',
                marginBottom: '20px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={18} />
                <span>{successMsg}</span>
              </div>
              {mode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => switchMode('reset')}
                  style={{
                    textAlign: 'left',
                    textDecoration: 'underline',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--text-primary)',
                    marginLeft: '26px',
                  }}
                >
                  Open password reset screen
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {mode === 'signup' && (
              <div className="field">
                <label className="field-label" htmlFor="auth-name">
                  Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  className={`input ${errors.name ? 'input-error' : ''}`}
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>
            )}

            {mode !== 'reset' && (
              <div className="field">
                <label className="field-label" htmlFor="auth-email">
                  Email address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  className={`input ${errors.email ? 'input-error' : ''}`}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>
            )}

            {(mode === 'login' || mode === 'signup' || mode === 'reset') && (
              <div className="field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="field-label" htmlFor="auth-password">
                    {mode === 'reset' ? 'New password' : 'Password'}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-peach)' }}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="input-wrap">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`input input-has-icon ${errors.password ? 'input-error' : ''}`}
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="input-icon-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <span className="field-error">{errors.password}</span>}
              </div>
            )}

            {mode === 'reset' && (
              <div className="field">
                <label className="field-label" htmlFor="auth-confirm">
                  Confirm new password
                </label>
                <input
                  id="auth-confirm"
                  type={showPassword ? 'text' : 'password'}
                  className={`input ${errors.confirmPassword ? 'input-error' : ''}`}
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ marginTop: '6px' }}>
              {loading ? (
                <span className="spinner" />
              ) : (
                <>
                  {mode === 'login' && 'Sign in'}
                  {mode === 'signup' && 'Create account'}
                  {mode === 'forgot' && 'Send reset link'}
                  {mode === 'reset' && 'Update password'}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
