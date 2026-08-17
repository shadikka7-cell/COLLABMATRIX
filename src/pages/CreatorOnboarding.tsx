import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase/config';
import { doc, setDoc, updateDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';

export default function CreatorOnboarding() {
  const { userProfile, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    name: '',
    location: '',
    platforms: [{ name: 'Instagram', url: '', followers: 0, username: '' }],
    audienceAge: '',
    audienceGender: '',
    targetLocations: '',
    niche: '',
    formats: '',
    rates: { instagramReel: '', instagramStory: '' },
    portfolioUrl: ''
  });

  const nextStep = () => setStep(s => Math.min(s + 1, 9));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const handleComplete = async () => {
    if (!userProfile) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', userProfile.uid), {
        onboardingStatus: 'complete',
        status: 'pending_verification',
        updatedAt: Date.now()
      });

      await setDoc(doc(db, 'creatorProfiles', userProfile.uid), {
        userId: userProfile.uid,
        name: data.name,
        displayName: data.name,
        location: data.location,
        platforms: data.platforms,
        niche: data.niche,
        niches: [data.niche],
        portfolioUrl: data.portfolioUrl,
        verificationStatus: 'pending',
        publicProfile: false,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }, { merge: true });

      await setDoc(doc(db, 'creatorRates', userProfile.uid), {
        creatorId: userProfile.uid,
        currency: 'INR',
        rateVisibility: 'Private',
        instagramReel: parseInt(data.rates.instagramReel) || 0,
        instagramStory: parseInt(data.rates.instagramStory) || 0,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }, { merge: true });

      await updateProfile();
      navigate('/creator');
    } catch (error) {
      console.error(error);
      alert('Failed to complete onboarding');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { title: "Basics", content: (
        <div className="space-y-4">
          <input type="text" placeholder="Full Name" value={data.name} onChange={e => setData({...data, name: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200" />
          <input type="text" placeholder="City" value={data.location} onChange={e => setData({...data, location: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200" />
        </div>
      )
    },
    { title: "Connect Socials", content: (
        <div className="space-y-4">
          <input type="text" placeholder="Instagram URL" value={data.platforms[0].url} onChange={e => { const p = [...data.platforms]; p[0].url = e.target.value; setData({...data, platforms: p})}} className="w-full h-12 px-4 rounded-xl border border-gray-200" />
          <input type="number" placeholder="Follower Count" value={data.platforms[0].followers || ''} onChange={e => { const p = [...data.platforms]; p[0].followers = parseInt(e.target.value) || 0; setData({...data, platforms: p})}} className="w-full h-12 px-4 rounded-xl border border-gray-200" />
        </div>
      )
    },
    { title: "Audience Demographics", content: (
        <div className="space-y-4">
          <input type="text" placeholder="Main Age Group (e.g. 18-24)" value={data.audienceAge} onChange={e => setData({...data, audienceAge: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200" />
          <input type="text" placeholder="Main Gender Split" value={data.audienceGender} onChange={e => setData({...data, audienceGender: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200" />
        </div>
      )
    },
    { title: "Location Targeting", content: (
        <div className="space-y-4">
          <input type="text" placeholder="Top Audience Cities/States" value={data.targetLocations} onChange={e => setData({...data, targetLocations: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200" />
        </div>
      )
    },
    { title: "Define Niche", content: (
        <div className="space-y-4">
          <input type="text" placeholder="Primary Niche (e.g. Food, Fashion)" value={data.niche} onChange={e => setData({...data, niche: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200" />
        </div>
      )
    },
    { title: "Content Formats", content: (
        <div className="space-y-4">
          <input type="text" placeholder="e.g. Reels, Vlogs, Static Posts" value={data.formats} onChange={e => setData({...data, formats: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200" />
        </div>
      )
    },
    { title: "Base Rate Card", content: (
        <div className="space-y-4">
          <input type="number" placeholder="Instagram Reel Rate (₹)" value={data.rates.instagramReel} onChange={e => setData({...data, rates: {...data.rates, instagramReel: e.target.value}})} className="w-full h-12 px-4 rounded-xl border border-gray-200" />
          <input type="number" placeholder="Instagram Story Rate (₹)" value={data.rates.instagramStory} onChange={e => setData({...data, rates: {...data.rates, instagramStory: e.target.value}})} className="w-full h-12 px-4 rounded-xl border border-gray-200" />
        </div>
      )
    },
    { title: "Portfolio Uploads", content: (
        <div className="space-y-4">
          <input type="url" placeholder="Link to Portfolio or Media Kit" value={data.portfolioUrl} onChange={e => setData({...data, portfolioUrl: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200" />
        </div>
      )
    },
    { title: "Submission for Review", content: (
        <div className="text-center space-y-4">
          <p className="text-gray-600">Your profile is ready to be submitted to COLLABMATRIX. Once submitted, our team will review your application.</p>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
        <h1 className="text-2xl font-bold text-[#0A192F] mb-2">Creator Onboarding</h1>
        <p className="text-gray-500 mb-8 font-medium">Step {step} of 9: {steps[step-1].title}</p>
        
        <div className="mb-8">
          {steps[step-1].content}
        </div>

        <div className="flex justify-between mt-8">
          <Button variant="outline" onClick={prevStep} disabled={step === 1}>Back</Button>
          {step < 9 ? (
            <Button variant="primary" onClick={nextStep}>Next</Button>
          ) : (
            <Button variant="primary" onClick={handleComplete} disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Profile'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
