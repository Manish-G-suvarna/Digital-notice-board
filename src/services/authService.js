import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { auth, db, firebaseInitError, isFirebaseConfigured } from '../firebase/config';

export function mapAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please log in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/configuration-not-found':
      return 'Firebase Authentication is not set up in Firebase Console yet. Open Firebase Console -> Build -> Authentication -> click "Get started", then enable Email/Password under Sign-in method.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in Firebase Console. Enable it under Authentication -> Sign-in method.';
    case 'permission-denied':
      return 'Permission denied by Firestore security rules. Please verify firestore.rules are deployed.';
    case 'not-found':
      return 'Cloud Firestore database is not created yet in Firebase Console. Open Build -> Firestore Database -> Create database.';
    default:
      return error?.message || 'Authentication failed. Please try again.';
  }
}

function assertFirebaseReady() {
  if (!isFirebaseConfigured || !auth || !db) {
    throw new Error(
      firebaseInitError ||
        'Firebase is not configured yet. Please check your .env environment variables.'
    );
  }
}

export async function registerStudent({ name, fullName, email, password, department }) {
  assertFirebaseReady();

  const trimmedName = (fullName || name || '').trim();
  const trimmedEmail = email.trim().toLowerCase();

  if (trimmedName.length < 2) {
    throw new Error('Full Name must be at least 2 characters.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  const credential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
  const { user } = credential;

  await updateProfile(user, { displayName: trimmedName });

  const userDoc = {
    uid: user.uid,
    fullName: trimmedName,
    email: trimmedEmail,
    role: 'user',
    department: department || 'Computer Science & Engineering (CSE)',
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, 'users', user.uid), userDoc);

  return { user, profile: userDoc };
}

export async function loginUser({ email, password, expectedRole }) {
  assertFirebaseReady();

  const trimmedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password) {
    throw new Error('Please enter your password.');
  }

  const credential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
  const { user } = credential;

  const profileRef = doc(db, 'users', user.uid);
  const snapshot = await getDoc(profileRef);

  if (!snapshot.exists()) {
    if (expectedRole === 'admin') {
      await signOut(auth);
      throw new Error(
        'No administrator profile found for this account. In Firestore, set role: "admin" on users/{uid}.'
      );
    }

    const fallbackProfile = {
      uid: user.uid,
      fullName: user.displayName || trimmedEmail.split('@')[0],
      email: trimmedEmail,
      role: 'user',
      department: 'Computer Science & Engineering (CSE)',
      createdAt: serverTimestamp(),
    };
    await setDoc(profileRef, fallbackProfile);
    return { user, profile: fallbackProfile };
  }

  const profile = snapshot.data();

  if (expectedRole === 'admin' && profile.role !== 'admin') {
    await signOut(auth);
    throw new Error(
      'Access denied: This account does not have Administrator privileges. Please use User Login.'
    );
  }

  return { user, profile };
}

export async function resetPassword(email) {
  assertFirebaseReady();

  const trimmedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    throw new Error('Please enter a valid email address to reset your password.');
  }

  await sendPasswordResetEmail(auth, trimmedEmail);
}

export async function fetchUserProfile(uid) {
  if (!isFirebaseConfigured || !db || !uid) return null;
  const snapshot = await getDoc(doc(db, 'users', uid));
  return snapshot.exists() ? snapshot.data() : null;
}

export function subscribeToUsers({ onData, onError }) {
  if (!isFirebaseConfigured || !db) {
    onData([]);
    return () => {};
  }

  return onSnapshot(
    collection(db, 'users'),
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function logoutUser() {
  if (!isFirebaseConfigured || !auth) return;
  await signOut(auth);
}
