import { collection, doc, getDoc, getDocs, query, where, updateDoc, setDoc, addDoc, deleteDoc, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase/config';
import { CreatorProfile } from '../../types/auth';
import { CreatorRate, CreatorPortfolio, CreatorPerformance, CreatorShortlist, CreatorNote } from '../../types/creator';

export async function getPublicCreators(): Promise<CreatorProfile[]> {
  const q = query(
    collection(db, 'creatorProfiles'),
    where('verificationStatus', '==', 'verified'),
    where('publicProfile', '==', true)
  );
  const snap = await getDocs(q);
  return snap.docs.map(doc => ({ userId: doc.id, ...doc.data() } as CreatorProfile));
}

export async function getPublicCreator(creatorId: string): Promise<CreatorProfile | null> {
  const docRef = doc(db, 'creatorProfiles', creatorId);
  const snap = await getDoc(docRef);
  if (!snap.exists()) return null;
  const data = snap.data() as CreatorProfile;
  if (data.verificationStatus === 'verified' && data.publicProfile) {
    return { userId: snap.id, ...data };
  }
  return null;
}

export async function updateCreatorProfile(creatorId: string, updates: Partial<CreatorProfile>): Promise<void> {
  const ref = doc(db, 'creatorProfiles', creatorId);
  await updateDoc(ref, {
    ...updates,
    updatedAt: Date.now()
  });
}

// Portfolio
export async function getCreatorPortfolio(creatorId: string): Promise<CreatorPortfolio[]> {
  const q = query(collection(db, 'creatorPortfolio'), where('creatorId', '==', creatorId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as CreatorPortfolio));
}

export async function addPortfolioItem(item: Omit<CreatorPortfolio, 'id' | 'createdAt'>): Promise<string> {
  const newRef = doc(collection(db, 'creatorPortfolio'));
  await setDoc(newRef, {
    ...item,
    createdAt: Date.now()
  });
  return newRef.id;
}

export async function deletePortfolioItem(id: string): Promise<void> {
  await deleteDoc(doc(db, 'creatorPortfolio', id));
}

export async function updatePortfolioItem(id: string, updates: Partial<CreatorPortfolio>): Promise<void> {
  await updateDoc(doc(db, 'creatorPortfolio', id), {
    ...updates,
    updatedAt: Date.now()
  });
}

// Rates
export async function getCreatorRates(creatorId: string): Promise<CreatorRate | null> {
  const q = query(collection(db, 'creatorRates'), where('creatorId', '==', creatorId));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() } as CreatorRate;
}

export async function updateCreatorRates(creatorId: string, rates: Partial<CreatorRate>): Promise<void> {
  const existing = await getCreatorRates(creatorId);
  if (existing && existing.id) {
    await updateDoc(doc(db, 'creatorRates', existing.id), {
      ...rates,
      updatedAt: Date.now()
    });
  } else {
    const newRef = doc(collection(db, 'creatorRates'));
    await setDoc(newRef, {
      ...rates,
      creatorId,
      updatedAt: Date.now()
    });
  }
}

// Shortlists
export async function getShortlists(): Promise<CreatorShortlist[]> {
  const q = query(collection(db, 'creatorShortlists'), orderBy('updatedAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as CreatorShortlist));
}

export async function createShortlist(shortlist: Omit<CreatorShortlist, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const newRef = doc(collection(db, 'creatorShortlists'));
  await setDoc(newRef, {
    ...shortlist,
    createdAt: Date.now(),
    updatedAt: Date.now()
  });
  return newRef.id;
}

export async function updateShortlist(id: string, updates: Partial<CreatorShortlist>): Promise<void> {
  await updateDoc(doc(db, 'creatorShortlists', id), {
    ...updates,
    updatedAt: Date.now()
  });
}

// Notes
export async function getCreatorNotes(creatorId: string): Promise<CreatorNote[]> {
  const q = query(collection(db, 'creatorNotes'), where('creatorId', '==', creatorId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as CreatorNote));
}

export async function addCreatorNote(note: Omit<CreatorNote, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
  const newRef = doc(collection(db, 'creatorNotes'));
  await setDoc(newRef, {
    ...note,
    createdAt: Date.now(),
    updatedAt: Date.now()
  });
}
