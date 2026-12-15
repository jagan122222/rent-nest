import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('rentnest_token'));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('rentnest_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('rentnest_token')));
  const [wishlistIds, setWishlistIds] = useState([]);

  const persistSession = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('rentnest_token', newToken);
    localStorage.setItem('rentnest_user', JSON.stringify(newUser));
  };

  const clearSession = useCallback(() => {
    setToken(null);
    setUser(null);
    setWishlistIds([]);
    localStorage.removeItem('rentnest_token');
    localStorage.removeItem('rentnest_user');
  }, []);

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem('rentnest_token')) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setWishlistIds((data.user.wishlist || []).map((id) => String(id)));
      localStorage.setItem('rentnest_user', JSON.stringify(data.user));
      return data.user;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    persistSession(data.token, data.user);
    setWishlistIds((data.user.wishlist || []).map((id) => String(id)));
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    persistSession(data.token, data.user);
    setWishlistIds((data.user.wishlist || []).map((id) => String(id)));
    return data.user;
  };

  const logout = () => {
    clearSession();
  };

  const toggleWishlist = async (propertyId) => {
    const { data } = await api.post(`/wishlist/${propertyId}`);
    setWishlistIds(data.wishlistIds || []);
    return data.saved;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        wishlistIds,
        setWishlistIds,
        login,
        register,
        logout,
        refreshUser,
        toggleWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
