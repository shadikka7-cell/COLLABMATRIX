import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase/config';
import { doc, updateDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firebase/error';
import { Button } from '../components/ui/Button';
import { Briefcase } from 'lucide-react';

export default function BusinessOnboarding() {
  const { userProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [step, setStep] = useState(1);
  const [targetAudience, setTargetAudience] = useState('');
  const [campaignBudget, setCampaignBudget] = useState('');

  const handleComplete = async () => {
    if (!userProfile?.uid) return;
    
    setLoading(true);
    setError('');
    
    try {
      // Update business profile with additional info
      await updateDoc(doc(db, 'businessProfiles', userProfile.uid), {
        targetAudience,
        campaignBudget,
        updatedAt: Date.now()
      }).catch(e => handleFirestoreError(e, OperationType.UPDATE, `businessProfiles/${userProfile.uid}`));

      // Mark user onboarding as complete
      await updateDoc(doc(db, 'users', userProfile.uid), {
        onboardingStatus: 'complete',
        updatedAt: Date.now()
      }).catch(e => handleFirestoreError(e, OperationType.UPDATE, `users/${userProfile.uid}`));

      navigate('/business', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Failed to complete onboarding');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-gray-100">
        
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-blue-50 text-[#0A192F] rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Briefcase size={32} />
          </div>
          <h1 className="text-3xl font-bold text-[#0A192F] tracking-tight mb-2">Welcome to COLLABMATRIX</h1>
          <p className="text-gray-600">Let's set up your business profile to find the perfect creators.</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm mb-8 text-center border border-red-100">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Who is your target audience?</label>
              <textarea 
                value={targetAudience}
                onChange={e => setTargetAudience(e.target.value)}
                placeholder="e.g., Young adults in Bangalore interested in fitness and wellness..."
                className="w-full h-32 p-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none resize-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Monthly Influencer Marketing Budget</label>
              <select 
                value={campaignBudget}
                onChange={e => setCampaignBudget(e.target.value)}
                className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none bg-white"
              >
                <option value="">Select budget range</option>
                <option value="< ₹10,000">Less than ₹10,000</option>
                <option value="₹10,000 - ₹50,000">₹10,000 - ₹50,000</option>
                <option value="₹50,000 - ₹2,00,000">₹50,000 - ₹2,00,000</option>
                <option value="> ₹2,00,000">More than ₹2,00,000</option>
              </select>
            </div>
            
            <div className="flex justify-end pt-6">
              <Button onClick={handleComplete} disabled={loading || !targetAudience || !campaignBudget}>
                {loading ? 'Completing...' : 'COMPLETE ONBOARDING'}
              </Button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
