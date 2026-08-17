import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import { getCreators, logActivity } from '../../lib/services/adminService';
import { CreatorProfile } from '../../types/auth';
import { Search, ShieldCheck, ShieldAlert, XCircle, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase/config';
import { useAuth } from '../../context/AuthContext';

export default function AdminCreators() {
  const { userProfile } = useAuth();
  const [creators, setCreators] = useState<CreatorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCreator, setNewCreator] = useState({
    name: '', email: '', phone: '', niche: '', location: '', primaryPlatform: '',
    instagramUsername: '', youtubeChannel: '', followers: '', languages: '',
    portfolioUrl: '', bio: '', availability: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadCreators();
  }, []);

  async function loadCreators() {
    try {
      const data = await getCreators();
      setCreators(data);
    } catch (error) {
      console.error("Error loading creators", error);
    } finally {
      setLoading(false);
    }
  }

  const handleAddCreator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    setSaving(true);
    try {
      const creatorId = 'creator_' + Date.now().toString();
      
      const newProfile: CreatorProfile = {
        userId: creatorId,
        ...newCreator,
        verificationStatus: 'pending',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      
      await setDoc(doc(db, 'creatorProfiles', creatorId), newProfile);
      
      await setDoc(doc(db, 'users', creatorId), {
        uid: creatorId,
        email: newCreator.email,
        displayName: newCreator.name,
        role: 'creator',
        status: 'pending_verification',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        onboardingStatus: 'complete'
      });
      
      await logActivity(
        userProfile.uid, userProfile.role, 'creator_created', 'creator', creatorId, newCreator.name, 'Admin manually created creator profile'
      );
      
      setShowAddModal(false);
      setNewCreator({
        name: '', email: '', phone: '', niche: '', location: '', primaryPlatform: '',
        instagramUsername: '', youtubeChannel: '', followers: '', languages: '',
        portfolioUrl: '', bio: '', availability: ''
      });
      loadCreators();
    } catch (error) {
      console.error("Failed to add creator", error);
      alert("Failed to add creator.");
    } finally {
      setSaving(false);
    }
  };

  const filteredCreators = creators.filter(creator => {
    const matchesSearch = (creator.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
                          (creator.email?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter ? creator.verificationStatus === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0A192F]">Creators</h1>
            <p className="text-gray-500 font-medium text-sm mt-1">Manage the creator network and verify applications</p>
          </div>
          <Button variant="primary" className="rounded-full shadow-md shadow-[#0A192F]/10" onClick={() => setShowAddModal(true)}>
            + Add Creator
          </Button>
        </div>

        <div className="bg-white p-4 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search creators..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-12 pl-12 pr-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200"
            />
          </div>
          <div className="flex gap-4">
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none font-medium text-gray-700"
            >
              <option value="">All Verification Statuses</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs uppercase tracking-widest text-gray-500 font-bold">
                  <th className="p-4 pl-6">Creator</th>
                  <th className="p-4">Niche</th>
                  <th className="p-4">Platform</th>
                  <th className="p-4">Verification</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400 font-medium">Loading creators...</td>
                  </tr>
                ) : filteredCreators.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-gray-500 font-medium">No creators found matching your criteria.</td>
                  </tr>
                ) : (
                  filteredCreators.map(creator => (
                    <tr key={creator.userId} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold shrink-0">
                            {creator.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-[#0A192F]">{creator.name}</div>
                            <div className="text-sm text-gray-500">{creator.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm font-medium text-gray-700 capitalize">
                        {creator.niche || '—'}
                      </td>
                      <td className="p-4 text-sm font-medium text-gray-700 capitalize">
                        {creator.primaryPlatform || '—'}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold capitalize ${
                          creator.verificationStatus === 'verified' ? 'bg-green-100 text-green-700' :
                          creator.verificationStatus === 'rejected' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {creator.verificationStatus === 'verified' && <ShieldCheck size={14} />}
                          {creator.verificationStatus === 'pending' && <ShieldAlert size={14} />}
                          {creator.verificationStatus === 'rejected' && <XCircle size={14} />}
                          {creator.verificationStatus}
                        </span>
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <Link to={`/admin/creators/${creator.userId}`}>
                          <Button variant="outline" size="sm" className="rounded-lg">View</Button>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      {/* Add Creator Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-[#0A192F]">Add New Creator</h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              <form id="add-creator-form" onSubmit={handleAddCreator} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Name *</label>
                    <input required type="text" value={newCreator.name} onChange={(e) => setNewCreator({...newCreator, name: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Email *</label>
                    <input required type="email" value={newCreator.email} onChange={(e) => setNewCreator({...newCreator, email: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Phone</label>
                    <input type="text" value={newCreator.phone} onChange={(e) => setNewCreator({...newCreator, phone: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Location</label>
                    <input type="text" value={newCreator.location} onChange={(e) => setNewCreator({...newCreator, location: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Niche</label>
                    <input type="text" value={newCreator.niche} onChange={(e) => setNewCreator({...newCreator, niche: e.target.value})} placeholder="e.g. Technology, Fashion" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Primary Platform</label>
                    <select value={newCreator.primaryPlatform} onChange={(e) => setNewCreator({...newCreator, primaryPlatform: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none">
                      <option value="">Select Platform</option>
                      <option value="instagram">Instagram</option>
                      <option value="youtube">YouTube</option>
                      <option value="tiktok">TikTok</option>
                      <option value="linkedin">LinkedIn</option>
                    </select>
                  </div>
                </div>
                
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest pt-4 border-t border-gray-100">Social Accounts</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Instagram Username</label>
                    <input type="text" value={newCreator.instagramUsername} onChange={(e) => setNewCreator({...newCreator, instagramUsername: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">YouTube Channel URL</label>
                    <input type="url" value={newCreator.youtubeChannel} onChange={(e) => setNewCreator({...newCreator, youtubeChannel: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Follower Count</label>
                    <select value={newCreator.followers} onChange={(e) => setNewCreator({...newCreator, followers: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none">
                      <option value="">Select Range</option>
                      <option value="1k-10k">1K - 10K (Nano)</option>
                      <option value="10k-50k">10K - 50K (Micro)</option>
                      <option value="50k-500k">50K - 500K (Mid-Tier)</option>
                      <option value="500k+">500K+ (Macro)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Portfolio URL</label>
                    <input type="url" value={newCreator.portfolioUrl} onChange={(e) => setNewCreator({...newCreator, portfolioUrl: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                </div>
              </form>
            </div>
            
            <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-3 shrink-0">
              <Button variant="ghost" onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button type="submit" form="add-creator-form" variant="primary" disabled={saving}>
                {saving ? 'Creating...' : 'Create Creator'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
