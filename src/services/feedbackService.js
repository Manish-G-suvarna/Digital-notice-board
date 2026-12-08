import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';
import { parseDateValue } from '../utils/dateUtils';

const FEEDBACK_COLLECTION = 'feedback';

export async function submitFeedback({ name, email, department, subject, message }) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured yet. Please configure .env to submit feedback.');
  }

  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedSubject = subject.trim();
  const trimmedMessage = message.trim();

  if (trimmedName.length < 2) throw new Error('Please enter your full name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (trimmedSubject.length < 3) throw new Error('Please enter a subject.');
  if (trimmedMessage.length < 5) throw new Error('Message must be at least 5 characters.');

  const docRef = await addDoc(collection(db, FEEDBACK_COLLECTION), {
    name: trimmedName,
    email: trimmedEmail,
    department: department || 'General',
    subject: trimmedSubject,
    message: trimmedMessage,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

export function subscribeToFeedback({ onData, onError }) {
  if (!isFirebaseConfigured || !db) {
    onData([]);
    return () => {};
  }

  return onSnapshot(
    collection(db, FEEDBACK_COLLECTION),
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      items.sort((a, b) => {
        const aTime = (parseDateValue(a.createdAt) || new Date(0)).getTime();
        const bTime = (parseDateValue(b.createdAt) || new Date(0)).getTime();
        return bTime - aTime;
      });
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function deleteFeedback(feedbackId) {
  if (!isFirebaseConfigured || !db) return;
  await deleteDoc(doc(db, FEEDBACK_COLLECTION, feedbackId));
}
