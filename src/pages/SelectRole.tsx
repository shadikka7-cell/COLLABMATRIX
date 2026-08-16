import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase/config';
import { doc, updateDoc, setDoc } from 'firebase/firestore';
import { Briefcase, UserCircle } from 'lucide-react';
import { handleFirestoreError, OperationType } from '../lib/firebase/error';
import { motion } from 'motion/react';

export default function SelectRole() {
  const { userProfile, role } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // If they already have a role, they shouldn't be here
  if (role !== 'unassigned') {
    return <Navigate to="/dashboard" replace />;
  }

  const handleRoleSelection = async (selectedRole: 'business' | 'creator') => {
    if (!userProfile?.uid) return;
    setLoading(true);
    setError('');

    try {
      const now = Date.now();
      
      // Update the user's role
      await updateDoc(doc(db, 'users', userProfile.uid), {
        role: selectedRole,
        status: selectedRole === 'creator' ? 'pending_verification' : 'active',
        updatedAt: now
      }).catch(e => handleFirestoreError(e, OperationType.UPDATE, `users/${userProfile.uid}`));

      // We don't have the full registration fields here, so we'll create the basic profiles
      // and they'll fill out the rest in their onboarding flow.
      if (selectedRole === 'business') {
        await setDoc(doc(db, 'businessProfiles', userProfile.uid), {
          userId: userProfile.uid,
          ownerName: userProfile.displayName || '',
          email: userProfile.email || '',
          createdAt: now,
          updatedAt: now
        }).catch(e => handleFirestoreError(e, OperationType.CREATE, `businessProfiles/${userProfile.uid}`));
      } else {
        await setDoc(doc(db, 'creatorProfiles', userProfile.uid), {
          userId: userProfile.uid,
          name: userProfile.displayName || '',
          email: userProfile.email || '',
          verificationStatus: 'pending',
          creatorScore: null,
          createdAt: now,
          updatedAt: now
        }).catch(e => handleFirestoreError(e, OperationType.CREATE, `creatorProfiles/${userProfile.uid}`));
      }

      // Navigate to the respective onboarding
      // Wait, we can just let the AuthContext update trigger the redirect, but to be safe:
      window.location.href = `/${selectedRole}/onboarding`;
    } catch (err: any) {
      setError(err.message || 'Failed to update role');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-4xl"
      >
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#0A192F] mb-4 tracking-tight">COMPLETE YOUR PROFILE</h1>
          <p className="text-lg text-gray-600">Choose your account type to continue</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-50 text-red-600 p-4 rounded-xl text-sm mb-8 text-center border border-red-100 max-w-xl mx-auto font-medium"
          >
            {error}
          </motion.div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* Business Card */}
          <button 
            disabled={loading}
            onClick={() => handleRoleSelection('business')}
            className="group flex flex-col items-center text-center bg-white p-10 rounded-[2rem] border border-gray-200 shadow-sm hover:shadow-xl hover:border-[#0A192F] transition-all duration-300 disabled:opacity-50"
          >
            <div className="w-20 h-20 rounded-2xl bg-blue-50 text-[#0A192F] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Briefcase size={40} strokeWidth={1.5} />
            </div>
            <h2 className="text-2xl font-bold text-[#0A192F] mb-4">BUSINESS</h2>
            <p className="text-gray-600 mb-8 font-medium">
              Grow your business with creators, digital marketing and AI.
            </p>
            <div className="mt-auto px-8 py-3 rounded-full border-2 border-[#0A192F] text-[#0A192F] font-bold group-hover:bg-[#0A192F] group-hover:text-white transition-colors">
              Continue as Business
            </div>
          </button>

          {/* Creator Card */}
          <button 
            disabled={loading}
            onClick={() => handleRoleSelection('creator')}
            className="group flex flex-col items-center text-center bg-white p-10 rounded-[2rem] border border-gray-200 shadow-sm hover:shadow-xl hover:border-[#D4AF37] transition-all duration-300 disabled:opacity-50"
          >
            <div className="w-20 h-20 rounded-2xl bg-yellow-50 text-[#D4AF37] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <UserCircle size={40} strokeWidth={1.5} />
            </div>
            <h2 className="text-2xl font-bold text-[#0A192F] mb-4">CREATOR</h2>
            <p className="text-gray-600 mb-8 font-medium">
              Join the COLLABMATRIX creator network and access paid brand campaigns.
            </p>
            <div className="mt-auto px-8 py-3 rounded-full border-2 border-[#D4AF37] text-[#D4AF37] font-bold group-hover:bg-[#D4AF37] group-hover:text-white transition-colors">
              Continue as Creator
            </div>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
