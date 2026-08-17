import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { LayoutDashboard, Briefcase, Settings, Edit3, Image as ImageIcon, DollarSign, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase/config';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { CreatorProfile } from '../types/auth';
import { Button } from '../components/ui/Button';
import { Link } from 'react-router-dom';

const navItems = [
  { name: 'Overview', icon: LayoutDashboard, path: '/creator' },
  { name: 'My Profile', icon: Edit3, path: '/creator/profile' },
  { name: 'Portfolio', icon: ImageIcon, path: '/creator/portfolio' },
  { name: 'Rate Card', icon: DollarSign, path: '/creator/rates' },
  { name: 'Campaigns', icon: Briefcase, path: '/creator/campaigns' },
];

export default function CreatorDashboard() {
  const { userProfile } = useAuth();
  const [profile, setProfile] = useState<CreatorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      if (!userProfile) return;
      const docSnap = await getDoc(doc(db, 'creatorProfiles', userProfile.uid));
      if (docSnap.exists()) {
        setProfile(docSnap.data() as CreatorProfile);
      }
      setLoading(false);
    }
    load();
  }, [userProfile]);

  const calculateCompletion = () => {
    if (!profile) return 0;
    const fields = ['name', 'profileImage', 'bio', 'location', 'primaryPlatform', 'niches', 'languages', 'followers', 'portfolioUrl', 'availability', 'collaborationPreferences'];
    let filled = 0;
    fields.forEach(f => {
      const val = profile[f as keyof CreatorProfile];
      if (val && (Array.isArray(val) ? val.length > 0 : true)) filled++;
    });
    return Math.round((filled / fields.length) * 100);
  };

  const handleTogglePublic = async () => {
    if (!profile || !userProfile) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'creatorProfiles', userProfile.uid), {
        publicProfile: !profile.publicProfile,
        updatedAt: Date.now()
      });
      setProfile({ ...profile, publicProfile: !profile.publicProfile });
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <DashboardLayout navItems={navItems} title="Creator Dashboard"><div className="p-8">Loading...</div></DashboardLayout>;
  }

  const completion = calculateCompletion();

  return (
    <DashboardLayout navItems={navItems} title="Creator Dashboard">
      <div className="max-w-6xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0A192F]">Welcome, {profile?.displayName || profile?.name || userProfile?.displayName}</h1>
            <p className="text-gray-500 font-medium mt-1">Manage your creator profile and discover opportunities.</p>
          </div>
          {profile?.verificationStatus === 'verified' && (
             <Button 
               variant={profile?.publicProfile ? "outline" : "primary"}
               onClick={handleTogglePublic}
               disabled={saving}
               className="rounded-xl"
             >
               {profile?.publicProfile ? 'Hide Public Profile' : 'Make Profile Public'}
             </Button>
          )}
        </div>

        {/* Verification Status Banner */}
        {profile?.verificationStatus === 'pending' ? (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-5 rounded-2xl flex items-start gap-4">
            <ShieldAlert className="mt-0.5 shrink-0" size={24} />
            <div>
              <p className="font-bold text-lg">Verification Pending</p>
              <p className="text-sm mt-1 font-medium opacity-90">Your profile has been submitted and is under review. You can continue updating your portfolio and rates.</p>
            </div>
          </div>
        ) : profile?.verificationStatus === 'verified' ? (
          <div className="bg-green-50 border border-green-200 text-green-800 p-5 rounded-2xl flex items-start gap-4">
            <CheckCircle2 className="mt-0.5 shrink-0" size={24} />
            <div>
              <p className="font-bold text-lg">Verified Creator</p>
              <p className="text-sm mt-1 font-medium opacity-90">Your account is verified. You are eligible for collaborations.</p>
            </div>
          </div>
        ) : profile?.verificationStatus === 'rejected' ? (
          <div className="bg-red-50 border border-red-200 text-red-800 p-5 rounded-2xl flex items-start gap-4">
            <ShieldAlert className="mt-0.5 shrink-0" size={24} />
            <div>
              <p className="font-bold text-lg">Verification Rejected</p>
              <p className="text-sm mt-1 font-medium opacity-90">Your profile verification was rejected. Please contact support or update your profile to meet our guidelines.</p>
            </div>
          </div>
        ) : null}

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col">
            <h3 className="text-gray-500 text-sm font-bold uppercase tracking-wider mb-2">Profile Completion</h3>
            <div className="flex items-end gap-2 mb-3 mt-auto">
              <span className="text-4xl font-bold text-[#0A192F]">{completion}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div className="bg-[#D4AF37] h-2 rounded-full" style={{ width: `${completion}%` }}></div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col">
            <h3 className="text-gray-500 text-sm font-bold uppercase tracking-wider mb-2">Availability</h3>
            <div className="flex items-center gap-3 mt-auto">
              <span className="text-2xl font-bold text-[#0A192F]">{profile?.availability || 'Not Set'}</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col">
             <h3 className="text-gray-500 text-sm font-bold uppercase tracking-wider mb-2">Public Status</h3>
             <div className="mt-auto">
               <span className={`inline-flex px-3 py-1 rounded-lg text-sm font-bold ${profile?.publicProfile ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                 {profile?.publicProfile ? 'Visible' : 'Hidden'}
               </span>
             </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-center items-center text-center">
             <h3 className="text-[#0A192F] font-bold mb-2">Profile Actions</h3>
             <div className="flex flex-col gap-2 w-full">
               <Link to="/creator/profile" className="w-full"><Button variant="outline" size="sm" className="w-full">Edit Profile</Button></Link>
               <Link to="/creator/rates" className="w-full"><Button variant="outline" size="sm" className="w-full">Manage Rates</Button></Link>
             </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
