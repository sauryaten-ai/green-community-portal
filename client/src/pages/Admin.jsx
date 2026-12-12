
import { startRegistration } from '@simplewebauthn/browser';
import { useCallback, useEffect, useState } from 'react';

import {
  ShieldCheck,
  Users,
  ClipboardList,
  Settings,
  Megaphone,
  UserCheck,
  UserX,
  RefreshCw,
  Save
} from 'lucide-react';

import api from '../services/api';

export default function Admin() {
  const [passkeyLoading, setPasskeyLoading] = useState(false);
  const [passkeyMessage, setPasskeyMessage] = useState('');

  const [users, setUsers] = useState([]);
  const [estimates, setEstimates] = useState([]);

  const [settings, setSettings] = useState({
    communityName: 'Green Community',
    registrationsOpen: true,
    announcement: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Register Windows Hello passkey
  const registerPasskey = async () => {
    setPasskeyLoading(true);
    setPasskeyMessage('');

    try {
      const { data: options } = await api.post(
        '/passkeys/register/options'
      );

      const credential = await startRegistration({
        optionsJSON: options
      });

      const { data } = await api.post(
        '/passkeys/register/verify',
        credential
      );

      setPasskeyMessage(
        data.message || 'Windows Hello passkey registered successfully!'
      );
    } catch (err) {
      setPasskeyMessage(
        err.response?.data?.message ||
        err.message ||
        'Passkey registration failed.'
      );
    } finally {
      setPasskeyLoading(false);
    }
  };

  // Load admin data
  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [usersRes, settingsRes, dashboardRes] =
        await Promise.all([
          api.get('/admin/users'),
          api.get('/admin/settings'),
          api.get('/dashboard/admin')
        ]);

      setUsers(usersRes.data.users || []);
      setSettings(settingsRes.data.settings || {
        communityName: 'Green Community',
        registrationsOpen: true,
        announcement: ''
      });

      setEstimates(dashboardRes.data.estimates || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load admin data. Please check your admin login.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Save community settings
  const saveSettings = async () => {
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const response = await api.patch(
        '/admin/settings',
        settings
      );

      setSettings(response.data.settings);
      setMessage('Community settings updated successfully!');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not save settings.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Activate or deactivate members
  const toggleMember = async (user) => {
    setError('');
    setMessage('');

    try {
      await api.patch(
        `/admin/users/${user._id}/status`,
        { isActive: !user.isActive }
      );

      setUsers(current =>
        current.map(item =>
          item._id === user._id
            ? { ...item, isActive: !item.isActive }
            : item
        )
      );

      setMessage(
        `${user.name} has been ${
          user.isActive ? 'deactivated' : 'activated'
        }.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not update member.'
      );
    }
  };

  const activeMembers = users.filter(
    user => user.isActive
  ).length;

  if (loading) {
    return (
      <div className="page">
        <h2>Loading admin panel...</h2>
      </div>
    );
  }

  return (
    <div className="page">

      {/* Page heading */}
      <div className="page-title">
        <div className="eyebrow green-text">
          ADMINISTRATION
        </div>

        <h1>Community admin panel</h1>

        <p>
          Manage your community, members and registration settings.
        </p>
      </div>

      {message && (
        <div className="notice">{message}</div>
      )}

      {error && (
        <div className="notice">{error}</div>
      )}

      {/* Statistics */}
      <div className="stats-grid admin-stats">

        <div className="stat-card">
          <div className="stat-icon">
            <Users />
          </div>

          <div className="stat-label">
            Registered members
          </div>

          <div className="stat-value">
            {users.length}
          </div>

          <div className="stat-note">
            Total community members
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">
            <UserCheck />
          </div>

          <div className="stat-label">
            Active members
          </div>

          <div className="stat-value">
            {activeMembers}
          </div>

          <div className="stat-note">
            Currently active accounts
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <ClipboardList />
          </div>

          <div className="stat-label">
            Saved estimates
          </div>

          <div className="stat-value">
            {estimates.length}
          </div>

          <div className="stat-note">
            Records returned by dashboard API
          </div>
        </div>

      </div>

      {/* Community settings */}
      <div className="panel" style={{ marginBottom: 24 }}>

        <div className="panel-heading">
          <div>
            <span className="eyebrow">
              COMMUNITY CONTROL
            </span>

            <h2>
              <Settings size={20} /> Community settings
            </h2>
          </div>

          <ShieldCheck />
        </div>

        <div className="form-grid">

          <label className="field">
            <span>Community name</span>

            <input
              value={settings.communityName || ''}
              onChange={e =>
                setSettings({
                  ...settings,
                  communityName: e.target.value
                })
              }
              placeholder="Enter community name"
            />
          </label>

          <label className="field">
            <span>Registration status</span>

            <select
              value={String(settings.registrationsOpen)}
              onChange={e =>
                setSettings({
                  ...settings,
                  registrationsOpen:
                    e.target.value === 'true'
                })
              }
            >
              <option value="true">
                Open registrations
              </option>

              <option value="false">
                Pause registrations
              </option>
            </select>
          </label>

        </div>

        <label
          className="field"
          style={{ marginTop: 18 }}
        >
          <span>
            <Megaphone size={16} />
            Community announcement
          </span>

          <textarea
            rows="3"
            value={settings.announcement || ''}
            onChange={e =>
              setSettings({
                ...settings,
                announcement: e.target.value
              })
            }
            placeholder="Write an announcement for your community..."
          />
        </label>

        <button
          className="btn btn-primary"
          onClick={saveSettings}
          disabled={saving}
        >
          <Save size={17} />

          {saving
            ? 'Saving...'
            : 'Save community settings'}
        </button>

      </div>

      {/* Windows Hello security - separate panel */}
      <div className="panel" style={{ marginBottom: 24 }}>

        <div className="panel-heading">
          <div>
            <span className="eyebrow">
              SECURITY
            </span>

            <h2>
              Windows Hello authentication
            </h2>
          </div>

          <ShieldCheck />
        </div>

        <p>
          Register your Windows Hello passkey for faster
          and more secure administrator login.
          You may be asked to verify using facial recognition,
          fingerprint or your Windows PIN.
        </p>

        <button
          className="btn btn-primary"
          onClick={registerPasskey}
          disabled={passkeyLoading}
        >
          <ShieldCheck size={17} />

          {passkeyLoading
            ? 'Registering...'
            : 'Register Windows Hello'}
        </button>

        {passkeyMessage && (
          <div
            className="notice"
            style={{ marginTop: 12 }}
          >
            {passkeyMessage}
          </div>
        )}

      </div>

      {/* Member management */}
      <div className="panel table-panel">

        <div className="panel-heading">
          <div>
            <span className="eyebrow">
              MEMBER MANAGEMENT
            </span>

            <h2>Registered accounts</h2>
          </div>

          <button
            className="btn btn-secondary"
            onClick={loadData}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="table-scroll">
          <table>

            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map(user => (
                <tr key={user._id}>

                  <td>{user.name}</td>

                  <td>{user.email}</td>

                  <td>
                    {new Date(
                      user.createdAt
                    ).toLocaleDateString()}
                  </td>

                  <td>
                    <span className="pill">
                      {user.isActive
                        ? 'Active'
                        : 'Inactive'}
                    </span>
                  </td>

                  <td>
                    <button
                      className="btn btn-secondary"
                      onClick={() => toggleMember(user)}
                    >
                      {user.isActive ? (
                        <>
                          <UserX size={15} />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <UserCheck size={15} />
                          Activate
                        </>
                      )}
                    </button>
                  </td>

                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td colSpan="5">
                    No registered members found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>
        </div>

      </div>

    </div>
  );
}
