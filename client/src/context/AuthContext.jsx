
import { createContext, useContext, useEffect, useState } from 'react';
import { startAuthentication } from '@simplewebauthn/browser';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('renew_user'));
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('renew_token');

    if (!token) {
      setLoading(false);
      return;
    }

    api.get('/auth/me')
      .then(({ data }) => {
        setUser(data.user);
        localStorage.setItem('renew_user', JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem('renew_token');
        localStorage.removeItem('renew_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSession = data => {
    localStorage.setItem('renew_token', data.token);
    localStorage.setItem('renew_user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', {
      email,
      password
    });

    saveSession(data);
  };

  const register = async payload => {
    const { data } = await api.post('/auth/register', payload);
    saveSession(data);
  };

  // Admin login using Windows Hello / passkey
  const passkeyLogin = async email => {
    const normalizedEmail = email.trim().toLowerCase();

    const { data: options } = await api.post(
      '/passkeys/login/options',
      { email: normalizedEmail }
    );

    const credential = await startAuthentication({
      optionsJSON: options
    });

    const { data } = await api.post(
      '/passkeys/login/verify',
      {
        ...credential,
        email: normalizedEmail
      }
    );

    if (data.user?.role !== 'admin') {
      throw new Error('This passkey is not authorized for admin access.');
    }

    saveSession(data);
  };

  const logout = () => {
    localStorage.removeItem('renew_token');
    localStorage.removeItem('renew_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        passkeyLogin,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
