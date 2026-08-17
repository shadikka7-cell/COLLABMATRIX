import { collection, doc, getDoc, getDocs, setDoc, updateDoc, query, where, orderBy, limit, startAfter, DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { UserProfile, BusinessProfile, CreatorProfile } from '../../types/auth';
import { ActivityLog, PlatformSettings } from '../../types/admin';

// User Management
export async function getUsers(roleFilter?: string, statusFilter?: string) {
  let q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
  
  if (roleFilter) {
    q = query(collection(db, 'users'), where('role', '==', roleFilter), orderBy('createdAt', 'desc'));
  }
  // Simplified for this stage (Firestore requires composite indexes for multiple where + orderBy)
  // We'll filter status client-side or use a basic query if we just want all.
  
  const snapshot = await getDocs(q);
  let users = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
  
  if (statusFilter) {
    users = users.filter(u => u.status === statusFilter);
  }
  
  return users;
}

export async function updateUserStatus(userId: string, status: string, actorId: string, actorRole: string) {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { status, updatedAt: Date.now() });
  
  await logActivity(
    actorId, 
    actorRole, 
    status === 'suspended' ? 'user_suspended' : 'user_activated',
    'user',
    userId,
    `User ${userId}`,
    `Admin changed user status to ${status}`
  );
}

// Client Management
export async function getClients() {
  const snapshot = await getDocs(collection(db, 'businessProfiles'));
  return snapshot.docs.map(doc => ({ userId: doc.id, ...doc.data() } as BusinessProfile));
}

// Creator Management
export async function getCreators() {
  const snapshot = await getDocs(collection(db, 'creatorProfiles'));
  return snapshot.docs.map(doc => ({ userId: doc.id, ...doc.data() } as CreatorProfile));
}

export async function updateCreatorVerification(creatorId: string, status: 'verified' | 'rejected', actorId: string, actorRole: string) {
  const creatorRef = doc(db, 'creatorProfiles', creatorId);
  await updateDoc(creatorRef, { verificationStatus: status, updatedAt: Date.now() });
  
  // Also update the user's overall status
  const userRef = doc(db, 'users', creatorId);
  await updateDoc(userRef, { 
    status: status === 'verified' ? 'active' : 'suspended', 
    updatedAt: Date.now() 
  });

  await logActivity(
    actorId,
    actorRole,
    status === 'verified' ? 'creator_verified' : 'creator_rejected',
    'creator',
    creatorId,
    `Creator ${creatorId}`,
    `Admin ${status} creator profile`
  );
}

// Activity Logging
export async function logActivity(actorId: string, actorRole: string, action: string, targetType: string, targetId: string, targetName: string, description: string) {
  try {
    const logRef = doc(collection(db, 'activityLogs'));
    const log: ActivityLog = {
      id: logRef.id,
      actorId,
      actorRole,
      action,
      targetType,
      targetId,
      targetName,
      description,
      createdAt: Date.now()
    };
    await setDoc(logRef, log);
  } catch (error) {
    console.error("Failed to log activity:", error);
  }
}

export async function getActivityLogs(limitCount: number = 50) {
  const q = query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(limitCount));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as ActivityLog);
}

// Platform Settings
export async function getPlatformSettings(): Promise<PlatformSettings> {
  const docRef = doc(db, 'platformSettings', 'general');
  const snap = await getDoc(docRef);
  if (snap.exists()) {
    return snap.data() as PlatformSettings;
  }
  
  // Default fallback
  const defaultSettings: PlatformSettings = {
    companyName: 'COLLABMATRIX',
    tagline: 'Connect. Create. Grow.',
    currency: 'INR',
    country: 'India',
    timezone: 'Asia/Kolkata'
  };
  return defaultSettings;
}

export async function updatePlatformSettings(settings: PlatformSettings, actorId: string, actorRole: string) {
  const docRef = doc(db, 'platformSettings', 'general');
  await setDoc(docRef, { ...settings, updatedAt: Date.now() }, { merge: true });
  
  await logActivity(
    actorId,
    actorRole,
    'settings_updated',
    'system',
    'general',
    'Platform Settings',
    'Admin updated platform settings'
  );
}

// Dashboard Stats
export async function getDashboardStats() {
  const usersPromise = getDocs(collection(db, 'users'));
  const clientsPromise = getDocs(collection(db, 'businessProfiles'));
  const creatorsPromise = getDocs(collection(db, 'creatorProfiles'));
  
  const [usersSnap, clientsSnap, creatorsSnap] = await Promise.all([usersPromise, clientsPromise, creatorsPromise]);
  
  const users = usersSnap.docs.map(d => d.data() as UserProfile);
  const creators = creatorsSnap.docs.map(d => d.data() as CreatorProfile);
  
  return {
    totalUsers: users.length,
    activeAccounts: users.filter(u => u.status === 'active').length,
    suspendedAccounts: users.filter(u => u.status === 'suspended').length,
    businessClients: clientsSnap.size,
    totalCreators: creatorsSnap.size,
    pendingVerifications: creators.filter(c => c.verificationStatus === 'pending').length
  };
}
