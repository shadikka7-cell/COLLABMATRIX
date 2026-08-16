import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { auth, db } from '../lib/firebase/config';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firebase/error';
import { Briefcase, UserCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function Register() {
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState<'business' | 'creator' | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Business Fields
  const [bizFullName, setBizFullName] = useState('');
  const [bizName, setBizName] = useState('');
  const [bizEmail, setBizEmail] = useState('');
  const [bizPhone, setBizPhone] = useState('');
  const [bizPassword, setBizPassword] = useState('');
  const [bizConfirmPassword, setBizConfirmPassword] = useState('');
  const [bizType, setBizType] = useState('');
  const [bizLocation, setBizLocation] = useState('');
  const [bizWebsite, setBizWebsite] = useState('');
  const [bizInstagram, setBizInstagram] = useState('');
  const [bizObjective, setBizObjective] = useState('');

  // Creator Fields
  const [crFullName, setCrFullName] = useState('');
  const [crEmail, setCrEmail] = useState('');
  const [crPhone, setCrPhone] = useState('');
  const [crPassword, setCrPassword] = useState('');
  const [crConfirmPassword, setCrConfirmPassword] = useState('');
  const [crLocation, setCrLocation] = useState('');
  const [crPlatform, setCrPlatform] = useState('');
  const [crInstagram, setCrInstagram] = useState('');
  const [crYouTube, setCrYouTube] = useState('');
  const [crNiche, setCrNiche] = useState('');
  const [crFollowers, setCrFollowers] = useState('');
  const [crLanguages, setCrLanguages] = useState('');
  const [crPortfolio, setCrPortfolio] = useState('');

  const handleRegisterBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bizPassword !== bizConfirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setLoading(true);
    
    try {
      const { user } = await createUserWithEmailAndPassword(auth, bizEmail, bizPassword);
      
      const now = Date.now();
      
      // User doc
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: bizEmail,
        displayName: bizFullName,
        phone: bizPhone,
        role: 'business',
        status: 'active',
        createdAt: now,
        updatedAt: now,
        lastLoginAt: now,
        onboardingStatus: 'incomplete'
      }).catch(e => handleFirestoreError(e, OperationType.CREATE, `users/${user.uid}`));

      // Business Profile
      await setDoc(doc(db, 'businessProfiles', user.uid), {
        userId: user.uid,
        ownerName: bizFullName,
        businessName: bizName,
        email: bizEmail,
        phone: bizPhone,
        businessType: bizType,
        location: bizLocation,
        website: bizWebsite,
        instagram: bizInstagram,
        marketingObjective: bizObjective,
        createdAt: now,
        updatedAt: now
      }).catch(e => handleFirestoreError(e, OperationType.CREATE, `businessProfiles/${user.uid}`));

      navigate('/business/onboarding');
    } catch (err: any) {
      setError(err.message || 'Failed to create account.');
      setLoading(false);
    }
  };

  const handleRegisterCreator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (crPassword !== crConfirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const { user } = await createUserWithEmailAndPassword(auth, crEmail, crPassword);
      
      const now = Date.now();
      
      // User doc
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: crEmail,
        displayName: crFullName,
        phone: crPhone,
        role: 'creator',
        status: 'pending_verification',
        createdAt: now,
        updatedAt: now,
        lastLoginAt: now,
        onboardingStatus: 'incomplete'
      }).catch(e => handleFirestoreError(e, OperationType.CREATE, `users/${user.uid}`));

      // Creator Profile
      await setDoc(doc(db, 'creatorProfiles', user.uid), {
        userId: user.uid,
        name: crFullName,
        email: crEmail,
        phone: crPhone,
        location: crLocation,
        primaryPlatform: crPlatform,
        instagramUsername: crInstagram,
        youtubeChannel: crYouTube,
        niche: crNiche,
        followers: crFollowers,
        languages: crLanguages,
        portfolioUrl: crPortfolio,
        verificationStatus: 'pending',
        creatorScore: null,
        createdAt: now,
        updatedAt: now
      }).catch(e => handleFirestoreError(e, OperationType.CREATE, `creatorProfiles/${user.uid}`));

      navigate('/creator/onboarding');
    } catch (err: any) {
      setError(err.message || 'Failed to create account.');
      setLoading(false);
    }
  };

  if (!accountType) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 px-4 py-12">
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="w-full max-w-4xl"
        >
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold text-[#0A192F] mb-4 tracking-tight">JOIN COLLABMATRIX</h1>
            <p className="text-lg text-gray-600">Choose your account type to get started</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Business Card */}
            <button 
              onClick={() => setAccountType('business')}
              className="group flex flex-col items-center text-center bg-white p-10 rounded-3xl border border-gray-200 shadow-sm hover:shadow-xl hover:border-[#0A192F] transition-all duration-300"
            >
              <div className="w-20 h-20 rounded-2xl bg-blue-50 text-[#0A192F] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Briefcase size={40} strokeWidth={1.5} />
              </div>
              <h2 className="text-2xl font-bold text-[#0A192F] mb-4">BUSINESS</h2>
              <p className="text-gray-600 mb-8">
                Grow your business with creators, digital marketing and AI.
              </p>
              <div className="mt-auto px-8 py-3 rounded-full border-2 border-[#0A192F] text-[#0A192F] font-medium group-hover:bg-[#0A192F] group-hover:text-white transition-colors">
                Select Business
              </div>
            </button>

            {/* Creator Card */}
            <button 
              onClick={() => setAccountType('creator')}
              className="group flex flex-col items-center text-center bg-white p-10 rounded-3xl border border-gray-200 shadow-sm hover:shadow-xl hover:border-[#D4AF37] transition-all duration-300"
            >
              <div className="w-20 h-20 rounded-2xl bg-yellow-50 text-[#D4AF37] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <UserCircle size={40} strokeWidth={1.5} />
              </div>
              <h2 className="text-2xl font-bold text-[#0A192F] mb-4">CREATOR</h2>
              <p className="text-gray-600 mb-8">
                Join the COLLABMATRIX creator network and access paid brand campaigns.
              </p>
              <div className="mt-auto px-8 py-3 rounded-full border-2 border-[#D4AF37] text-[#D4AF37] font-medium group-hover:bg-[#D4AF37] group-hover:text-white transition-colors">
                Select Creator
              </div>
            </button>
          </div>
          
          <p className="text-center text-sm text-gray-600 mt-12 font-medium">
            ALREADY HAVE AN ACCOUNT? <Link to="/login" className="font-bold text-[#0A192F] hover:text-[#D4AF37] transition-colors ml-1">SIGN IN</Link>
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-2xl bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-gray-100"
      >
        
        <button onClick={() => setAccountType(null)} className="text-sm font-semibold text-gray-500 hover:text-[#0A192F] mb-6 flex items-center gap-1 transition-colors">
          &larr; Back to account types
        </button>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#0A192F] mb-2 uppercase tracking-wide">
            {accountType === 'business' ? 'Business Registration' : 'Creator Registration'}
          </h1>
          <p className="text-gray-600">Fill in the details below to create your account.</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-6 border border-red-100">
            {error}
          </div>
        )}

        {accountType === 'business' && (
          <form onSubmit={handleRegisterBusiness} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label htmlFor="bizFullName" className="text-sm font-semibold text-gray-700">Full Name</label>
                <input id="bizFullName" required value={bizFullName} onChange={e=>setBizFullName(e.target.value)} type="text" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="bizName" className="text-sm font-semibold text-gray-700">Business Name</label>
                <input id="bizName" required value={bizName} onChange={e=>setBizName(e.target.value)} type="text" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="bizEmail" className="text-sm font-semibold text-gray-700">Email Address</label>
                <input id="bizEmail" required value={bizEmail} onChange={e=>setBizEmail(e.target.value)} type="email" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="bizPhone" className="text-sm font-semibold text-gray-700">Phone</label>
                <input id="bizPhone" required value={bizPhone} onChange={e=>setBizPhone(e.target.value)} type="tel" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="bizPassword" className="text-sm font-semibold text-gray-700">Password</label>
                <input id="bizPassword" required minLength={6} value={bizPassword} onChange={e=>setBizPassword(e.target.value)} type="password" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="bizConfirmPassword" className="text-sm font-semibold text-gray-700">Confirm Password</label>
                <input id="bizConfirmPassword" required minLength={6} value={bizConfirmPassword} onChange={e=>setBizConfirmPassword(e.target.value)} type="password" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="bizType" className="text-sm font-semibold text-gray-700">Business Type</label>
                <select id="bizType" required value={bizType} onChange={e=>setBizType(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200">
                  <option value="">Select type</option>
                  <option value="SME">SME</option>
                  <option value="Restaurant">Restaurant</option>
                  <option value="Café">Café</option>
                  <option value="Retail">Retail</option>
                  <option value="Cooperative">Cooperative</option>
                  <option value="D2C Brand">D2C Brand</option>
                  <option value="Professional Service">Professional Service</option>
                  <option value="Education">Education</option>
                  <option value="Real Estate">Real Estate</option>
                  <option value="Automobile">Automobile</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Fitness">Fitness</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="bizLocation" className="text-sm font-semibold text-gray-700">Location (City)</label>
                <input id="bizLocation" required value={bizLocation} onChange={e=>setBizLocation(e.target.value)} type="text" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="bizWebsite" className="text-sm font-semibold text-gray-700">Website</label>
                <input id="bizWebsite" value={bizWebsite} onChange={e=>setBizWebsite(e.target.value)} type="url" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="bizInstagram" className="text-sm font-semibold text-gray-700">Instagram Handle</label>
                <input id="bizInstagram" value={bizInstagram} onChange={e=>setBizInstagram(e.target.value)} type="text" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
            </div>
            
            <div className="space-y-2">
              <label htmlFor="bizObjective" className="text-sm font-semibold text-gray-700">Marketing Objective</label>
              <input id="bizObjective" value={bizObjective} onChange={e=>setBizObjective(e.target.value)} type="text" placeholder="e.g., Increase local awareness, lead generation" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
            </div>

            <Button type="submit" disabled={loading} className="w-full h-12 text-base mt-6 shadow-lg shadow-[#0A192F]/10">
              {loading ? 'Creating...' : 'CREATE BUSINESS ACCOUNT'}
            </Button>
          </form>
        )}

        {accountType === 'creator' && (
          <form onSubmit={handleRegisterCreator} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label htmlFor="crFullName" className="text-sm font-semibold text-gray-700">Full Name</label>
                <input id="crFullName" required value={crFullName} onChange={e=>setCrFullName(e.target.value)} type="text" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="crEmail" className="text-sm font-semibold text-gray-700">Email Address</label>
                <input id="crEmail" required value={crEmail} onChange={e=>setCrEmail(e.target.value)} type="email" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="crPhone" className="text-sm font-semibold text-gray-700">Phone</label>
                <input id="crPhone" required value={crPhone} onChange={e=>setCrPhone(e.target.value)} type="tel" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="crLocation" className="text-sm font-semibold text-gray-700">Location (City)</label>
                <input id="crLocation" required value={crLocation} onChange={e=>setCrLocation(e.target.value)} type="text" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="crPassword" className="text-sm font-semibold text-gray-700">Password</label>
                <input id="crPassword" required minLength={6} value={crPassword} onChange={e=>setCrPassword(e.target.value)} type="password" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="crConfirmPassword" className="text-sm font-semibold text-gray-700">Confirm Password</label>
                <input id="crConfirmPassword" required minLength={6} value={crConfirmPassword} onChange={e=>setCrConfirmPassword(e.target.value)} type="password" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              
              <div className="space-y-2">
                <label htmlFor="crPlatform" className="text-sm font-semibold text-gray-700">Primary Platform</label>
                <select id="crPlatform" required value={crPlatform} onChange={e=>setCrPlatform(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200">
                  <option value="">Select platform</option>
                  <option value="Instagram">Instagram</option>
                  <option value="YouTube">YouTube</option>
                  <option value="TikTok">TikTok</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="crNiche" className="text-sm font-semibold text-gray-700">Niche</label>
                <select id="crNiche" required value={crNiche} onChange={e=>setCrNiche(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200">
                  <option value="">Select niche</option>
                  <option value="Food">Food</option>
                  <option value="Lifestyle">Lifestyle</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Beauty">Beauty</option>
                  <option value="Fitness">Fitness</option>
                  <option value="Travel">Travel</option>
                  <option value="Automobile">Automobile</option>
                  <option value="Technology">Technology</option>
                  <option value="Business">Business</option>
                  <option value="Education">Education</option>
                  <option value="Finance">Finance</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Local Bangalore">Local Bangalore</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="crFollowers" className="text-sm font-semibold text-gray-700">Follower Count</label>
                <input id="crFollowers" required value={crFollowers} onChange={e=>setCrFollowers(e.target.value)} type="text" placeholder="e.g., 50k" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="crLanguages" className="text-sm font-semibold text-gray-700">Languages</label>
                <input id="crLanguages" value={crLanguages} onChange={e=>setCrLanguages(e.target.value)} type="text" placeholder="e.g., English, Hindi, Kannada" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label htmlFor="crInstagram" className="text-sm font-semibold text-gray-700">Instagram Username (Optional)</label>
                <input id="crInstagram" value={crInstagram} onChange={e=>setCrInstagram(e.target.value)} type="text" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="crYouTube" className="text-sm font-semibold text-gray-700">YouTube Channel (Optional)</label>
                <input id="crYouTube" value={crYouTube} onChange={e=>setCrYouTube(e.target.value)} type="text" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
              </div>
            </div>
            
            <div className="space-y-2">
              <label htmlFor="crPortfolio" className="text-sm font-semibold text-gray-700">Portfolio URL (Optional)</label>
              <input id="crPortfolio" value={crPortfolio} onChange={e=>setCrPortfolio(e.target.value)} type="url" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200" />
            </div>

            <Button type="submit" disabled={loading} className="w-full h-12 text-base mt-6 shadow-lg shadow-[#0A192F]/10">
              {loading ? 'Creating...' : 'CREATE CREATOR ACCOUNT'}
            </Button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
