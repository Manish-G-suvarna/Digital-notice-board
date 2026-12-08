import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { db, firebaseInitError, isFirebaseConfigured, storage } from '../firebase/config';
import { isNoticeExpired, parseDateValue } from '../utils/dateUtils';

const NOTICES_COLLECTION = 'notices';

function mapFirestoreError(error, fallbackMessage) {
  const code = error?.code || '';
  if (code === 'not-found') {
    return 'Cloud Firestore database is not created yet in Firebase Console. Open Build -> Firestore Database -> Create database.';
  }
  if (code === 'permission-denied') {
    return 'Permission denied by Firestore security rules. Verify that deployed rules allow reads of Active notices and that the app targets the intended Firebase project.';
  }
  if (code === 'unavailable') {
    return 'Cloud Firestore is currently unreachable. Please check your internet connection.';
  }
  return error?.message || fallbackMessage;
}

function sortNoticesDescending(items) {
  return [...items].sort((a, b) => {
    const aTime = (parseDateValue(a.publishedDate) || parseDateValue(a.createdAt) || new Date(0)).getTime();
    const bTime = (parseDateValue(b.publishedDate) || parseDateValue(b.createdAt) || new Date(0)).getTime();
    if (bTime !== aTime) return bTime - aTime;
    const aCreated = (parseDateValue(a.createdAt) || new Date(0)).getTime();
    const bCreated = (parseDateValue(b.createdAt) || new Date(0)).getTime();
    return bCreated - aCreated;
  });
}

export function getEffectiveNoticeStatus(notice) {
  if (!notice) return 'Expired';
  if (notice.status === 'Expired') return 'Expired';
  if (isNoticeExpired(notice.expiryDate)) return 'Expired';
  return 'Active';
}

export function subscribeToNotices({ includeAll = false, onData, onError }) {
  if (!isFirebaseConfigured || !db) {
    onData([]);
    return () => {};
  }

  const baseRef = collection(db, NOTICES_COLLECTION);
  const noticesQuery = includeAll
    ? baseRef
    : query(baseRef, where('status', '==', 'Active'));

  return onSnapshot(
    noticesQuery,
    (snapshot) => {
      const list = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          noticeId: docSnap.id,
          attachmentURL: data.attachmentURL || data.attachmentUrl || '',
          ...data,
        };
      });
      onData(sortNoticesDescending(list));
    },
    (error) => {
      if (import.meta.env.DEV) {
        console.error('[Firestore notices] Subscription failed.', {
          code: error?.code || 'unknown',
          message: error?.message || 'No error message provided.',
        });
      }
      if (onError) {
        const mappedError = new Error(
          mapFirestoreError(error, 'Failed to load notices from Firestore.')
        );
        mappedError.code = error?.code || 'unknown';
        onError(mappedError);
      }
    }
  );
}

export async function createNotice(noticeData, adminUser) {
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      firebaseInitError || 'Firebase is not configured. Please verify your .env file.'
    );
  }

  const computedStatus =
    noticeData.status === 'Expired' || isNoticeExpired(noticeData.expiryDate)
      ? 'Expired'
      : 'Active';

  const payload = {
    title: noticeData.title.trim(),
    description: noticeData.description.trim(),
    category: noticeData.category,
    priority: noticeData.priority,
    publishedDate: noticeData.publishedDate,
    expiryDate: noticeData.expiryDate,
    status: noticeData.status || computedStatus,
    attachmentURL: (noticeData.attachmentURL || noticeData.attachmentUrl || '').trim(),
    attachmentName: noticeData.attachmentName?.trim() || '',
    attachmentType: noticeData.attachmentType?.trim() || '',
    createdBy: adminUser?.fullName || adminUser?.name || adminUser?.email || 'Administrator',
    createdByUid: adminUser?.uid || adminUser?.userId || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, NOTICES_COLLECTION), payload);
    return docRef.id;
  } catch (error) {
    throw new Error(mapFirestoreError(error, 'Failed to create notice in Firestore.'));
  }
}

export async function updateNotice(noticeId, noticeData) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }

  try {
    const noticeRef = doc(db, NOTICES_COLLECTION, noticeId);
    await updateDoc(noticeRef, {
      title: noticeData.title.trim(),
      description: noticeData.description.trim(),
      category: noticeData.category,
      priority: noticeData.priority,
      publishedDate: noticeData.publishedDate,
      expiryDate: noticeData.expiryDate,
      status: noticeData.status || 'Active',
      attachmentURL: (noticeData.attachmentURL || noticeData.attachmentUrl || '').trim(),
      attachmentName: noticeData.attachmentName?.trim() || '',
      attachmentType: noticeData.attachmentType?.trim() || '',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    throw new Error(mapFirestoreError(error, 'Failed to update notice in Firestore.'));
  }
}

export async function toggleNoticeStatus(noticeId, currentStatus) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  const nextStatus = currentStatus === 'Active' ? 'Expired' : 'Active';
  try {
    await updateDoc(doc(db, NOTICES_COLLECTION, noticeId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    return nextStatus;
  } catch (error) {
    throw new Error(mapFirestoreError(error, 'Failed to change notice status.'));
  }
}

export async function deleteNoticeAttachmentByURL(fileUrl) {
  if (!isFirebaseConfigured || !storage || !fileUrl) return;
  // Only delete if it points to Firebase Storage for this bucket
  if (!fileUrl.includes('firebasestorage.googleapis.com')) return;
  try {
    const fileRef = ref(storage, fileUrl);
    await deleteObject(fileRef);
  } catch {
    // Ignore if already deleted or external URL
  }
}

export async function deleteNotice(notice) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  const id = typeof notice === 'string' ? notice : notice?.id;
  const attachmentURL = typeof notice === 'object' ? notice?.attachmentURL || notice?.attachmentUrl : '';

  try {
    await deleteDoc(doc(db, NOTICES_COLLECTION, id));
    if (attachmentURL) {
      await deleteNoticeAttachmentByURL(attachmentURL);
    }
  } catch (error) {
    throw new Error(mapFirestoreError(error, 'Failed to delete notice from Firestore.'));
  }
}

export function uploadNoticeAttachment(file, onProgress) {
  return new Promise((resolve, reject) => {
    if (!isFirebaseConfigured || !storage) {
      reject(new Error('Firebase Storage is not configured. You can paste a file/PDF URL instead.'));
      return;
    }

    const allowedExtensions = ['pdf', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'doc', 'docx'];
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!allowedExtensions.includes(ext)) {
      reject(new Error('Unsupported file type. Upload PDF, PNG, JPG, WEBP, GIF, DOC, or DOCX.'));
      return;
    }

    const maxBytes = 10 * 1024 * 1024; // 10 MB
    if (file.size > maxBytes) {
      reject(new Error('File size exceeds the 10 MB limit.'));
      return;
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(storage, `notices/${Date.now()}_${safeName}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress(pct);
        }
      },
      (error) => {
        reject(
          new Error(
            error?.code === 'storage/unauthorized'
              ? 'Storage upload blocked by security rules. Ensure your user has role "admin" and storage.rules are deployed.'
              : error?.message || 'Failed to upload attachment to Firebase Storage.'
          )
        );
      },
      async () => {
        try {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          resolve({
            url: downloadUrl,
            name: file.name,
            type: file.type || '',
          });
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}
