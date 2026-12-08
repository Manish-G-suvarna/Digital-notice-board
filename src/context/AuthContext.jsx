import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, firebaseInitError, isFirebaseConfigured } from '../firebase/config';
import { fetchUserProfile, logoutUser } from '../services/authService';

const AuthContext = createContext(null);

function normalizeProfile(profile, firebaseUser) {
  const fullName =
    profile?.fullName ||
    profile?.name ||
    firebaseUser?.displayName ||
    firebaseUser?.email?.split('@')[0] ||
    'User';
  return {
    uid: profile?.uid || profile?.userId || firebaseUser?.uid || '',
    userId: profile?.uid || profile?.userId || firebaseUser?.uid || '',
    fullName,
    name: fullName,
    email: profile?.email || firebaseUser?.email || '',
    role: profile?.role || 'user',
    department: profile?.department || 'Computer Science & Engineering (CSE)',
    createdAt: profile?.createdAt || null,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(firebaseInitError || '');

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      setAuthError('');
      if (!firebaseUser) {
        setUser(null);
        setUserProfile(null);
        setLoading(false);
        return;
      }

      setUser(firebaseUser);
      try {
        const profile = await fetchUserProfile(firebaseUser.uid);
        setUserProfile(normalizeProfile(profile, firebaseUser));
      } catch (err) {
        setAuthError(err?.message || 'Unable to load user profile from Firestore.');
        setUserProfile(normalizeProfile(null, firebaseUser));
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    if (!user) return;
    const profile = await fetchUserProfile(user.uid);
    if (profile) setUserProfile(normalizeProfile(profile, user));
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
    setUserProfile(null);
  };

  const isAdmin = userProfile?.role === 'admin';
  const isStudent = Boolean(user && userProfile?.role !== 'admin');

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        authError,
        isAuthenticated: Boolean(user),
        isAdmin,
        isStudent,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
