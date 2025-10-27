import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('auth');
    if (stored) {
      const { user, token } = JSON.parse(stored);
      setUser(user); setToken(token);
    }
  }, []);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    setUser(res.user); setToken(res.token);
    localStorage.setItem('auth', JSON.stringify(res));
  };

  const register = async (name, email, password, role) => {
    const res = await api.register({ name, email, password, role });
    setUser(res.user); setToken(res.token);
    localStorage.setItem('auth', JSON.stringify(res));
  };

  const logout = async () => {
    if (token) await api.logout(token).catch(() => {});
    setUser(null); setToken(null);
    localStorage.removeItem('auth');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}