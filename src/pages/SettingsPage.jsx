import React, { useState } from 'react';
import { LogOut, Trash2, Save } from 'lucide-react';
import { ConfirmationModal } from '../components/UI';

export function SettingsPage({ user, onUpdateUser, onSignOut, onDeleteAccount, onToast }) {
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [dailyReminder, setDailyReminder] = useState(true);
  const [resultsAlert, setResultsAlert] = useState(true);
  const [anonymousArchive, setAnonymousArchive] = useState(true);

  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!name.trim() || !username.trim()) {
      onToast('Name and username cannot be empty.', 'error');
      return;
    }
    onUpdateUser({ name: name.trim(), username: username.trim(), bio: bio.trim() });
    onToast('Profile settings saved.');
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      onToast('New password must be at least 6 characters.', 'error');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    onToast('Password updated.');
  };

  return (
    <div className="page-shell">
      <div className="container-narrow" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
        <div>
          <span className="eyebrow">Account</span>
          <h1 className="heading-page" style={{ marginTop: '8px' }}>
            Settings
          </h1>
        </div>

        {/* Edit Profile */}
        <form onSubmit={handleSaveProfile} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600 }}>Edit profile</h2>
          <div className="field">
            <label className="field-label" htmlFor="set-name">Display name</label>
            <input id="set-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="set-username">Username</label>
            <input id="set-username" className="input" value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="set-bio">Short bio</label>
            <input id="set-bio" className="input" value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary btn-sm">
              <Save size={15} /> Save profile
            </button>
          </div>
        </form>

        {/* Change Password */}
        <form onSubmit={handlePasswordChange} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600 }}>Change password</h2>
          <div className="field">
            <label className="field-label" htmlFor="set-cur-pw">Current password</label>
            <input
              id="set-cur-pw"
              type="password"
              className="input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="set-new-pw">New password</label>
            <input
              id="set-new-pw"
              type="password"
              className="input"
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-secondary btn-sm">
              Update password
            </button>
          </div>
        </form>

        {/* Notifications & Privacy */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600 }}>Notifications & privacy</h2>

          {[
            {
              label: 'Daily experiment reminder',
              desc: 'Get a gentle nudge when a new word goes live.',
              checked: dailyReminder,
              toggle: () => setDailyReminder((v) => !v),
            },
            {
              label: 'Results unlock alert',
              desc: 'Know when everyone’s thoughts are ready to explore.',
              checked: resultsAlert,
              toggle: () => setResultsAlert((v) => !v),
            },
            {
              label: 'Keep my answers anonymous in Discoveries',
              desc: 'Your responses are always shown without your username.',
              checked: anonymousArchive,
              toggle: () => setAnonymousArchive((v) => !v),
            },
          ].map((pref) => (
            <div
              key={pref.label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '16px',
                padding: '12px 0',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <div>
                <div style={{ fontWeight: 500 }}>{pref.label}</div>
                <div className="text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                  {pref.desc}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={pref.checked}
                className={`switch ${pref.checked ? 'checked' : ''}`}
                onClick={() => {
                  pref.toggle();
                  onToast('Preference updated.');
                }}
              >
                <span className="switch-thumb" />
              </button>
            </div>
          ))}
        </section>

        {/* Sign Out & Account Deletion */}
        <section className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
          <div>
            <h2 style={{ fontSize: 'var(--text-card-title)', fontWeight: 600 }}>Session & account</h2>
            <p className="text-muted" style={{ fontSize: 'var(--text-xs)', marginTop: '4px' }}>
              Sign out of this device or permanently delete your Mindle account.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmSignOut(true)}>
              <LogOut size={15} /> Sign out
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmDelete(true)}>
              <Trash2 size={15} /> Delete account
            </button>
          </div>
        </section>

        <ConfirmationModal
          open={confirmSignOut}
          title="Sign out of Mindle?"
          description="You can sign back in anytime to view your answer history and daily streak."
          confirmLabel="Sign out"
          onConfirm={() => {
            setConfirmSignOut(false);
            onSignOut();
          }}
          onCancel={() => setConfirmSignOut(false)}
        />

        <ConfirmationModal
          open={confirmDelete}
          title="Delete your account?"
          description="This permanently removes your profile, participation streak, and personal answer history. This action cannot be undone."
          confirmLabel="Delete permanently"
          danger
          onConfirm={() => {
            setConfirmDelete(false);
            onDeleteAccount();
          }}
          onCancel={() => setConfirmDelete(false)}
        />
      </div>
    </div>
  );
}
