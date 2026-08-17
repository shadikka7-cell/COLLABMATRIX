import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { getCreatorRates, updateCreatorRates } from '../../lib/services/creatorNetworkService';
import { CreatorRate } from '../../types/creator';
import { Button } from '../../components/ui/Button';
import { LayoutDashboard, Briefcase, Settings, Edit3, Image as ImageIcon, DollarSign } from 'lucide-react';

const navItems = [
  { name: 'Overview', icon: LayoutDashboard, path: '/creator' },
  { name: 'My Profile', icon: Edit3, path: '/creator/profile' },
  { name: 'Portfolio', icon: ImageIcon, path: '/creator/portfolio' },
  { name: 'Rate Card', icon: DollarSign, path: '/creator/rates' },
  { name: 'Campaigns', icon: Briefcase, path: '/creator/campaigns' },
];

export default function CreatorRates() {
  const { userProfile } = useAuth();
  const [rates, setRates] = useState<Partial<CreatorRate>>({ currency: 'INR', rateVisibility: 'Private' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      if (!userProfile) return;
      try {
        const data = await getCreatorRates(userProfile.uid);
        if (data) setRates(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [userProfile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    setSaving(true);
    try {
      await updateCreatorRates(userProfile.uid, rates);
      alert('Rates updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to update rates.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <DashboardLayout navItems={navItems} title="Rate Card"><div className="p-8">Loading...</div></DashboardLayout>;
  }

  return (
    <DashboardLayout navItems={navItems} title="Rate Card">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
           <div className="border-b border-gray-100 pb-4">
             <h2 className="text-xl font-bold text-[#0A192F]">My Rate Card</h2>
             <p className="text-sm font-medium text-gray-500 mt-1">Rates are indicative and subject to campaign negotiation. They are NOT shared publicly by default.</p>
           </div>

           <form onSubmit={handleSave} className="space-y-8">
             <div className="grid md:grid-cols-2 gap-6">
               <div className="space-y-2">
                 <label className="text-sm font-bold text-[#0A192F]">Currency</label>
                 <select value={rates.currency || 'INR'} onChange={e => setRates({...rates, currency: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none">
                   <option value="INR">INR (₹)</option>
                   <option value="USD">USD ($)</option>
                   <option value="EUR">EUR (€)</option>
                 </select>
               </div>
               <div className="space-y-2">
                 <label className="text-sm font-bold text-[#0A192F]">Rate Visibility</label>
                 <select value={rates.rateVisibility || 'Private'} onChange={e => setRates({...rates, rateVisibility: e.target.value as any})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none">
                   <option value="Private">Private (Just for me)</option>
                   <option value="Admin Only">Admin Only (For platform matching)</option>
                   <option value="Negotiable">Negotiable (Show 'Contact for Rates')</option>
                   <option value="Public">Public (Display on profile)</option>
                 </select>
               </div>
               <div className="space-y-2">
                 <label className="text-sm font-bold text-[#0A192F]">Instagram Reel</label>
                 <input type="number" value={rates.instagramReel || ''} onChange={e => setRates({...rates, instagramReel: parseInt(e.target.value) || undefined})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
               </div>
               <div className="space-y-2">
                 <label className="text-sm font-bold text-[#0A192F]">Instagram Story</label>
                 <input type="number" value={rates.instagramStory || ''} onChange={e => setRates({...rates, instagramStory: parseInt(e.target.value) || undefined})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
               </div>
               <div className="space-y-2">
                 <label className="text-sm font-bold text-[#0A192F]">Instagram Post</label>
                 <input type="number" value={rates.instagramPost || ''} onChange={e => setRates({...rates, instagramPost: parseInt(e.target.value) || undefined})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
               </div>
               <div className="space-y-2">
                 <label className="text-sm font-bold text-[#0A192F]">YouTube Video</label>
                 <input type="number" value={rates.youtubeVideo || ''} onChange={e => setRates({...rates, youtubeVideo: parseInt(e.target.value) || undefined})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
               </div>
               <div className="space-y-2">
                 <label className="text-sm font-bold text-[#0A192F]">YouTube Short</label>
                 <input type="number" value={rates.youtubeShort || ''} onChange={e => setRates({...rates, youtubeShort: parseInt(e.target.value) || undefined})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
               </div>
               <div className="space-y-2">
                 <label className="text-sm font-bold text-[#0A192F]">UGC Video (Raw)</label>
                 <input type="number" value={rates.ugcVideo || ''} onChange={e => setRates({...rates, ugcVideo: parseInt(e.target.value) || undefined})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
               </div>
               <div className="space-y-2">
                 <label className="text-sm font-bold text-[#0A192F]">Event Appearance</label>
                 <input type="number" value={rates.eventAppearance || ''} onChange={e => setRates({...rates, eventAppearance: parseInt(e.target.value) || undefined})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
               </div>
               <div className="space-y-2">
                 <label className="text-sm font-bold text-[#0A192F]">Bundle Rate (Reel + 2 Stories)</label>
                 <input type="number" value={rates.bundleRate || ''} onChange={e => setRates({...rates, bundleRate: parseInt(e.target.value) || undefined})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
               </div>
             </div>

             <div className="flex justify-end pt-4">
               <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving...' : 'Save Rate Card'}</Button>
             </div>
           </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
