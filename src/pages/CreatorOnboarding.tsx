import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase/config';
import { doc, updateDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firebase/error';
import { Button } from '../components/ui/Button';
import { UserCircle } from 'lucide-react';

export default function CreatorOnboarding() {
  const { userProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [bio, setBio] = useState('');
  const [contentFormats, setContentFormats] = useState('');

  const handleComplete = async () => {
    if (!userProfile?.uid) return;
    
    setLoading(true);
    setError('');
    
    try {
      // Update creator profile with additional info
      await updateDoc(doc(db, 'creatorProfiles', userProfile.uid), {
        bio,
        contentFormats,
        updatedAt: Date.now()
      }).catch(e => handleFirestoreError(e, OperationType.UPDATE, `creatorProfiles/${userProfile.uid}`));

      // Mark user onboarding as complete
      await updateDoc(doc(db, 'users', userProfile.uid), {
        onboardingStatus: 'complete',
        updatedAt: Date.now()
      }).catch(e => handleFirestoreError(e, OperationType.UPDATE, `users/${userProfile.uid}`));

      navigate('/creator', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Failed to complete onboarding');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-gray-100">
        
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-yellow-50 text-[#D4AF37] rounded-2xl flex items-center justify-center mx-auto mb-6">
            <UserCircle size={32} />
          </div>
          <h1 className="text-3xl font-bold text-[#0A192F] tracking-tight mb-2">Welcome to COLLABMATRIX</h1>
          <p className="text-gray-600">Let's complete your creator profile to start getting brand deals.</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm mb-8 text-center border border-red-100">
            {error}
          </div>
        )}

        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Short Bio</label>
            <textarea 
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="Tell brands about yourself, your content style, and your audience..."
              className="w-full h-32 p-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none resize-none"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Content Formats Offered</label>
            <input 
              type="text"
              value={contentFormats}
              onChange={e => setContentFormats(e.target.value)}
              placeholder="e.g., Reels, Shorts, Dedicated Videos, Stories"
              className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none"
            />
          </div>
          
          <div className="flex justify-end pt-6">
            <Button onClick={handleComplete} disabled={loading || !bio || !contentFormats}>
              {loading ? 'Completing...' : 'COMPLETE PROFILE'}
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
}
