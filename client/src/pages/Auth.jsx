
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Leaf,
  LockKeyhole,
  ShieldCheck
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

export default function Auth({ mode = 'login' }) {
  const isRegister = mode === 'register';

  const {
    login,
    register,
    passkeyLogin
  } = useAuth();

  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    community: 'Green Community'
  });

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = e => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Normal login or registration
  const submit = async e => {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      if (isRegister) {
        await register(form);
      } else {
        await login(form.email, form.password);
      }

      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to continue. Check that the server is running.'
      );
    } finally {
      setBusy(false);
    }
  };

  // Windows Hello login
  const handlePasskeyLogin = async () => {
    setError('');

    if (!form.email.trim()) {
      setError('Enter your admin email address first.');
      return;
    }

    setBusy(true);

    try {
      await passkeyLogin(form.email);
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Windows Hello authentication failed.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-brand">
          <div className="brand-mark">
            <Leaf />
          </div>

          <span>RENEWABLE COMMUNITY</span>
        </div>

        <div className="eyebrow green-text">
          {isRegister
            ? 'JOIN YOUR COMMUNITY'
            : 'WELCOME BACK'}
        </div>

        <h1>
          {isRegister
            ? 'Create your account'
            : 'Sign in to your portal'}
        </h1>

        <p>
          {isRegister
            ? 'Start exploring renewable energy and tracking your household estimates.'
            : 'Access your saved estimates and community energy workspace.'}
        </p>

        <form onSubmit={submit}>

          {isRegister && (
            <label>
              Full name

              <input
                name="name"
                value={form.name}
                onChange={change}
                required
                placeholder="Your name"
              />
            </label>
          )}

          <label>
            Email address

            <input
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              required
              placeholder="you@example.com"
            />
          </label>

          {isRegister && (
            <label>
              Community

              <input
                name="community"
                value={form.community}
                onChange={change}
                required
              />
            </label>
          )}

          <label>
            Password

            <input
              name="password"
              type="password"
              minLength="8"
              value={form.password}
              onChange={change}
              required
              placeholder="At least 8 characters"
            />
          </label>

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          <button
            className="btn btn-primary auth-submit"
            disabled={busy}
          >
            {busy
              ? 'Please wait...'
              : isRegister
                ? 'Create account'
                : 'Sign in'}

            <LockKeyhole size={16} />
          </button>

        </form>

        {!isRegister && (
          <>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                margin: '22px 0',
                color: '#888',
                fontSize: 12
              }}
            >
              <div style={{
                flex: 1,
                height: 1,
                background: '#ddd'
              }} />

              OR

              <div style={{
                flex: 1,
                height: 1,
                background: '#ddd'
              }} />
            </div>

            <button
              type="button"
              className="btn btn-secondary auth-submit"
              onClick={handlePasskeyLogin}
              disabled={busy}
            >
              <ShieldCheck size={18} />

              {busy
                ? 'Verifying...'
                : 'Sign in with Windows Hello'}
            </button>

            <p style={{
              fontSize: 12,
              textAlign: 'center',
              marginTop: 10
            }}>
              Administrator passkey authentication
            </p>
          </>
        )}

        <div className="auth-switch">
          {isRegister
            ? 'Already have an account?'
            : 'New to the portal?'}

          {' '}

          <Link to={isRegister ? '/login' : '/register'}>
            {isRegister
              ? 'Sign in'
              : 'Create an account'}
          </Link>
        </div>

      </div>
    </div>
  );
}
