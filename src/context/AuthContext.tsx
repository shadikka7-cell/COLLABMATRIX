import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signOut, sendPasswordResetEmail, signInWithPopup } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase/config';
import { UserProfile, UserRole } from '../types/auth';
import { handleFirestoreError, OperationType } from '../lib/firebase/error';

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  role: UserRole | null;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);
          
          if (userDocSnap.exists()) {
            const profile = userDocSnap.data() as UserProfile;
            if (profile.status === 'suspended') {
              // Sign out suspended users
              await signOut(auth);
              setUserProfile(null);
              setCurrentUser(null);
            } else {
              setUserProfile(profile);
              // Update last login
              await setDoc(userDocRef, { lastLoginAt: Date.now() }, { merge: true });
            }
          } else {
            // Document doesn't exist, maybe this is a new Google user.
            // We'll handle this in signInWithGoogle or onboarding flow, but here we set to null.
            setUserProfile(null);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    await signOut(auth);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const signInWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Check if user profile exists
    try {
      const userDocRef = doc(db, 'users', user.uid);
      const userDocSnap = await getDoc(userDocRef);
      
      if (!userDocSnap.exists()) {
        const newUserProfile: UserProfile = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          phone: user.phoneNumber,
          role: 'unassigned', // User must pick business or creator
          status: 'active',
          photoURL: user.photoURL,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          lastLoginAt: Date.now(),
          onboardingStatus: 'incomplete',
        };
        await setDoc(userDocRef, newUserProfile);
        setUserProfile(newUserProfile);
      }
    } catch (error) {
       handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
    }
  };

  const value = {
    currentUser,
    userProfile,
    loading,
    isAuthenticated: !!currentUser && !!userProfile && userProfile.status !== 'suspended',
    role: userProfile?.role || null,
    logout,
    resetPassword,
    signInWithGoogle,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
