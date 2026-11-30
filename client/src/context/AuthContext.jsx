import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiFetch } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('recipehub_token'));
  const [loading, setLoading] = useState(true);

  // Check current auth status on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const res = await apiFetch('/auth/me');
        if (res.success && res.data) {
          setUser(res.data);
        } else {
          logout();
        }
      } catch (err) {
        console.warn('Session expired or server unavailable:', err.message);
        logout();
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [token]);

  const login = async (email, password) => {
    const res = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (res.success && res.data) {
      localStorage.setItem('recipehub_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data);
      return res.data;
    }
    throw new Error(res.message || 'Login failed');
  };

  const register = async (name, email, password, avatar, bio) => {
    const res = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, avatar, bio }),
    });

    if (res.success && res.data) {
      localStorage.setItem('recipehub_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data);
      return res.data;
    }
    throw new Error(res.message || 'Registration failed');
  };

  const logout = () => {
    localStorage.removeItem('recipehub_token');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    const res = await apiFetch('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });

    if (res.success && res.data) {
      setUser((prev) => ({ ...prev, ...res.data }));
      if (res.data.token) {
        localStorage.setItem('recipehub_token', res.data.token);
        setToken(res.data.token);
      }
      return res.data;
    }
    throw new Error(res.message || 'Failed to update profile');
  };

  const toggleSaveRecipe = async (recipeId) => {
    if (!user) throw new Error('Please log in to save recipes');

    const res = await apiFetch(`/auth/save-recipe/${recipeId}`, {
      method: 'POST',
    });

    if (res.success) {
      setUser((prev) => ({
        ...prev,
        savedRecipes: res.savedRecipes || [],
      }));
      return res.saved;
    }
    return false;
  };

  const isRecipeSaved = (recipeId) => {
    if (!user || !user.savedRecipes) return false;
    return user.savedRecipes.some(
      (id) => (typeof id === 'string' ? id : id._id || id.toString()) === recipeId.toString()
    );
  };

  const isAdmin = user && user.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        updateProfile,
        toggleSaveRecipe,
        isRecipeSaved,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
