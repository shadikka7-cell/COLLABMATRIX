import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/firebase/config';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { CreatorProfile, PlatformData } from '../../types/auth';
import { Button } from '../../components/ui/Button';
import { LayoutDashboard, Briefcase, Settings, Edit3, Image as ImageIcon, DollarSign } from 'lucide-react';

const navItems = [
  { name: 'Overview', icon: LayoutDashboard, path: '/creator' },
  { name: 'My Profile', icon: Edit3, path: '/creator/profile' },
  { name: 'Portfolio', icon: ImageIcon, path: '/creator/portfolio' },
  { name: 'Rate Card', icon: DollarSign, path: '/creator/rates' },
  { name: 'Campaigns', icon: Briefcase, path: '/creator/campaigns' },
];

const AVAILABLE_NICHES = [
  'Food', 'Restaurant', 'Café', 'Lifestyle', 'Fashion', 'Beauty', 'Fitness', 'Travel', 'Automobile', 'Technology', 'Business', 'Education', 'Finance', 'Real Estate', 'Healthcare', 'Parenting', 'Entertainment', 'Gaming', 'Comedy', 'Music', 'Photography', 'Luxury', 'Local Bangalore', 'Local Karnataka', 'Local Kerala', 'Other'
];

export default function CreatorProfileEdit() {
  const { userProfile } = useAuth();
  const [profile, setProfile] = useState<Partial<CreatorProfile>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [platforms, setPlatforms] = useState<PlatformData[]>([]);
  const [selectedNiches, setSelectedNiches] = useState<string[]>([]);
  const [newLanguage, setNewLanguage] = useState('');
  const [languages, setLanguages] = useState<string[]>([]);

  useEffect(() => {
    async function load() {
      if (!userProfile) return;
      const docSnap = await getDoc(doc(db, 'creatorProfiles', userProfile.uid));
      if (docSnap.exists()) {
        const data = docSnap.data() as CreatorProfile;
        setProfile(data);
        setPlatforms(data.platforms || []);
        setSelectedNiches(data.niches || (data.niche ? [data.niche] : []));
        setLanguages(Array.isArray(data.languages) ? data.languages : data.languages ? [data.languages] : []);
      }
      setLoading(false);
    }
    load();
  }, [userProfile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'creatorProfiles', userProfile.uid), {
        ...profile,
        platforms,
        niches: selectedNiches,
        languages,
        updatedAt: Date.now()
      });
      alert('Profile updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const toggleNiche = (niche: string) => {
    setSelectedNiches(prev => prev.includes(niche) ? prev.filter(n => n !== niche) : [...prev, niche]);
  };

  const addLanguage = () => {
    if (newLanguage && !languages.includes(newLanguage)) {
      setLanguages([...languages, newLanguage]);
      setNewLanguage('');
    }
  };

  const removeLanguage = (lang: string) => {
    setLanguages(languages.filter(l => l !== lang));
  };

  const addPlatform = () => {
    setPlatforms([...platforms, { name: 'Instagram', username: '', url: '', followers: 0, public: true }]);
  };

  const updatePlatform = (index: number, field: keyof PlatformData, value: any) => {
    const newP = [...platforms];
    newP[index] = { ...newP[index], [field]: value };
    setPlatforms(newP);
  };

  const removePlatform = (index: number) => {
    setPlatforms(platforms.filter((_, i) => i !== index));
  };

  if (loading) {
    return <DashboardLayout navItems={navItems} title="My Profile"><div className="p-8">Loading...</div></DashboardLayout>;
  }

  return (
    <DashboardLayout navItems={navItems} title="My Profile">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <form onSubmit={handleSave} className="space-y-8">
          
          <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
            <h2 className="text-xl font-bold text-[#0A192F] border-b border-gray-100 pb-4">Basic Information</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Display Name *</label>
                <input required type="text" value={profile.displayName || profile.name || ''} onChange={e => setProfile({...profile, displayName: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">City *</label>
                <input required type="text" value={profile.city || profile.location || ''} onChange={e => setProfile({...profile, city: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">State</label>
                <input type="text" value={profile.state || ''} onChange={e => setProfile({...profile, state: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Total Followers</label>
                <input type="number" value={profile.followers || ''} onChange={e => setProfile({...profile, followers: parseInt(e.target.value) || 0})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Primary Platform</label>
                <select value={profile.primaryPlatform || ''} onChange={e => setProfile({...profile, primaryPlatform: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none">
                  <option value="">Select Platform</option>
                  <option value="Instagram">Instagram</option>
                  <option value="YouTube">YouTube</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="TikTok">TikTok</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Availability</label>
                <select value={profile.availability || ''} onChange={e => setProfile({...profile, availability: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none">
                  <option value="">Select Availability</option>
                  <option value="Available">Available</option>
                  <option value="Limited Availability">Limited Availability</option>
                  <option value="Unavailable">Unavailable</option>
                </select>
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Bio</label>
                <textarea rows={4} value={profile.bio || ''} onChange={e => setProfile({...profile, bio: e.target.value})} className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
             <h2 className="text-xl font-bold text-[#0A192F] border-b border-gray-100 pb-4">Niches & Expertise</h2>
             <div className="flex flex-wrap gap-3">
               {AVAILABLE_NICHES.map(niche => (
                 <button
                   key={niche}
                   type="button"
                   onClick={() => toggleNiche(niche)}
                   className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors ${selectedNiches.includes(niche) ? 'bg-[#0A192F] text-[#D4AF37] border-[#0A192F]' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-300'}`}
                 >
                   {niche}
                 </button>
               ))}
             </div>
          </div>

          <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
             <h2 className="text-xl font-bold text-[#0A192F] border-b border-gray-100 pb-4">Languages</h2>
             <div className="flex items-center gap-4">
               <input type="text" value={newLanguage} onChange={e => setNewLanguage(e.target.value)} placeholder="e.g. English, Kannada" className="flex-1 h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
               <Button type="button" onClick={addLanguage} variant="outline">Add</Button>
             </div>
             <div className="flex flex-wrap gap-2">
               {languages.map(lang => (
                 <span key={lang} className="px-3 py-1.5 bg-gray-100 text-[#0A192F] rounded-lg text-sm font-bold flex items-center gap-2">
                   {lang}
                   <button type="button" onClick={() => removeLanguage(lang)} className="text-red-500 hover:text-red-700">&times;</button>
                 </span>
               ))}
             </div>
          </div>

          <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
             <div className="flex items-center justify-between border-b border-gray-100 pb-4">
               <h2 className="text-xl font-bold text-[#0A192F]">Social Platforms</h2>
               <Button type="button" onClick={addPlatform} variant="outline" size="sm">+ Add Platform</Button>
             </div>
             <div className="space-y-6">
               {platforms.map((p, index) => (
                 <div key={index} className="grid md:grid-cols-2 gap-4 p-4 border border-gray-100 rounded-xl bg-gray-50 relative">
                   <button type="button" onClick={() => removePlatform(index)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500">&times;</button>
                   <div className="space-y-2">
                     <label className="text-xs font-bold text-gray-500">Platform</label>
                     <select value={p.name} onChange={e => updatePlatform(index, 'name', e.target.value)} className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white outline-none">
                       <option value="Instagram">Instagram</option>
                       <option value="YouTube">YouTube</option>
                       <option value="LinkedIn">LinkedIn</option>
                       <option value="TikTok">TikTok</option>
                       <option value="X">X (Twitter)</option>
                     </select>
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold text-gray-500">Username</label>
                     <input type="text" value={p.username} onChange={e => updatePlatform(index, 'username', e.target.value)} className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white outline-none" />
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold text-gray-500">Profile URL</label>
                     <input type="url" value={p.url} onChange={e => updatePlatform(index, 'url', e.target.value)} className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white outline-none" />
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold text-gray-500">Followers</label>
                     <input type="number" value={p.followers} onChange={e => updatePlatform(index, 'followers', parseInt(e.target.value) || 0)} className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white outline-none" />
                   </div>
                 </div>
               ))}
               {platforms.length === 0 && <p className="text-sm text-gray-500">No platforms added yet.</p>}
             </div>
          </div>

          <div className="flex justify-end gap-4 pt-4">
            <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving...' : 'Save Profile Changes'}</Button>
          </div>
          
        </form>

      </div>
    </DashboardLayout>
  );
}
