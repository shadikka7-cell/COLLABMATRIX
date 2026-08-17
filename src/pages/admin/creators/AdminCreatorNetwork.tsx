import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../../components/layout/AdminLayout';
import { getCreators } from '../../../lib/services/adminService';
import { getShortlists, createShortlist, updateShortlist } from '../../../lib/services/creatorNetworkService';
import { CreatorProfile } from '../../../types/auth';
import { CreatorShortlist } from '../../../types/creator';
import { useAuth } from '../../../context/AuthContext';
import { Search, MapPin, BadgeCheck, Users, PlaySquare, Filter, BookmarkPlus, X, Plus } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export default function AdminCreatorNetwork() {
  const { userProfile } = useAuth();
  const [creators, setCreators] = useState<CreatorProfile[]>([]);
  const [shortlists, setShortlists] = useState<CreatorShortlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [nicheFilter, setNicheFilter] = useState('');
  const [tierFilter, setTierFilter] = useState('');

  // Modal State
  const [showShortlistModal, setShowShortlistModal] = useState(false);
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | null>(null);
  const [newShortlistName, setNewShortlistName] = useState('');
  const [shortlisting, setShortlisting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [data, lists] = await Promise.all([
          getCreators(),
          getShortlists()
        ]);
        setCreators(data);
        setShortlists(lists);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const allNiches = Array.from(new Set(creators.flatMap(c => c.niches || (c.niche ? [c.niche] : [])))).filter(Boolean);

  const getTier = (followers: string | number | undefined) => {
    if (!followers) return 'Unknown';
    let num = typeof followers === 'string' ? parseInt(followers.replace(/[^0-9]/g, '')) : followers;
    if (isNaN(num)) return 'Unknown';
    if (typeof followers === 'string' && followers.toLowerCase().includes('k')) num *= 1000;
    if (typeof followers === 'string' && followers.toLowerCase().includes('m')) num *= 1000000;
    
    if (num < 10000) return 'Nano';
    if (num < 100000) return 'Micro';
    if (num < 500000) return 'Mid-tier';
    if (num < 1000000) return 'Macro';
    return 'Mega';
  };

  const filteredCreators = creators.filter(c => {
    const matchesSearch = 
      (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
      (c.displayName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.location || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesNiche = nicheFilter ? (c.niches?.includes(nicheFilter) || c.niche === nicheFilter) : true;
    const matchesTier = tierFilter ? getTier(c.followers) === tierFilter : true;
    return matchesSearch && matchesNiche && matchesTier;
  });

  const handleOpenShortlist = (creatorId: string) => {
    setSelectedCreatorId(creatorId);
    setShowShortlistModal(true);
  };

  const handleAddToShortlist = async (shortlistId: string) => {
    if (!selectedCreatorId) return;
    setShortlisting(true);
    try {
      const list = shortlists.find(s => s.id === shortlistId);
      if (list) {
        if (!list.creatorIds.includes(selectedCreatorId)) {
          const updatedIds = [...list.creatorIds, selectedCreatorId];
          await updateShortlist(shortlistId, { creatorIds: updatedIds });
          setShortlists(shortlists.map(s => s.id === shortlistId ? { ...s, creatorIds: updatedIds } : s));
        }
      }
      setShowShortlistModal(false);
      setSelectedCreatorId(null);
    } catch (e) {
      console.error(e);
      alert('Failed to add to shortlist');
    } finally {
      setShortlisting(false);
    }
  };

  const handleCreateShortlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShortlistName.trim() || !userProfile) return;
    setShortlisting(true);
    try {
      const newList: Omit<CreatorShortlist, 'id' | 'createdAt' | 'updatedAt'> = {
        name: newShortlistName.trim(),
        createdBy: userProfile.uid,
        creatorIds: selectedCreatorId ? [selectedCreatorId] : []
      };
      const id = await createShortlist(newList);
      setShortlists([{ id, ...newList, createdAt: Date.now(), updatedAt: Date.now() }, ...shortlists]);
      setNewShortlistName('');
      setShowShortlistModal(false);
      setSelectedCreatorId(null);
    } catch (e) {
      console.error(e);
      alert('Failed to create shortlist');
    } finally {
      setShortlisting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0A192F]">Creator Discovery</h1>
            <p className="text-gray-500 font-medium text-sm mt-1">Search, filter and shortlist creators for campaigns.</p>
          </div>
          <div className="flex gap-3">
             <Link to="/admin/creators">
               <Button variant="outline" className="rounded-xl border-gray-200">Manage Database</Button>
             </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-[2rem] border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search creators by name, username or location..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-12 pl-12 pr-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none"
            />
          </div>
          <div className="relative">
             <select 
              value={nicheFilter}
              onChange={(e) => setNicheFilter(e.target.value)}
              className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] outline-none appearance-none"
             >
               <option value="">All Niches</option>
               {allNiches.map(niche => (
                 <option key={niche} value={niche}>{niche}</option>
               ))}
             </select>
          </div>
          <div className="relative">
             <select 
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] outline-none appearance-none"
             >
               <option value="">All Tiers</option>
               <option value="Nano">Nano (1K-10K)</option>
               <option value="Micro">Micro (10K-100K)</option>
               <option value="Mid-tier">Mid-tier (100K-500K)</option>
               <option value="Macro">Macro (500K-1M)</option>
               <option value="Mega">Mega (1M+)</option>
             </select>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="p-12 text-center text-gray-400 font-medium bg-white rounded-[2rem] border border-gray-100 shadow-sm">Loading creators...</div>
        ) : filteredCreators.length === 0 ? (
          <div className="p-12 text-center text-gray-500 font-medium bg-white rounded-[2rem] border border-gray-100 shadow-sm">No creators found matching your criteria.</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCreators.map(creator => (
              <div key={creator.userId} className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                <div className="h-24 bg-[#0A192F] relative">
                   {creator.coverImage && <img src={creator.coverImage} className="w-full h-full object-cover opacity-50" />}
                   <div className="absolute top-3 right-3">
                     {creator.verificationStatus === 'verified' && <BadgeCheck className="text-[#D4AF37]" size={20} />}
                   </div>
                </div>
                <div className="px-6 pb-6 relative flex-1 flex flex-col">
                   <div className="w-16 h-16 rounded-xl border-4 border-white bg-gray-100 overflow-hidden -mt-8 mb-3 shadow-sm shrink-0">
                     {creator.profileImage ? (
                       <img src={creator.profileImage} alt={creator.name} className="w-full h-full object-cover" />
                     ) : (
                       <div className="w-full h-full flex items-center justify-center text-gray-400"><Users size={24} /></div>
                     )}
                   </div>
                   <div className="mb-4">
                     <h3 className="font-bold text-[#0A192F] text-lg leading-tight">{creator.displayName || creator.name}</h3>
                     <p className="text-xs font-medium text-gray-500 flex items-center gap-1 mt-1">
                       <MapPin size={12} /> {creator.city || creator.location || 'Unknown Location'}
                     </p>
                   </div>
                   
                   <div className="flex flex-wrap gap-1.5 mb-4 mt-auto">
                     {(creator.niches || [creator.niche]).filter(Boolean).slice(0, 2).map((n, i) => (
                       <span key={i} className="px-2 py-1 bg-gray-50 border border-gray-100 text-gray-600 rounded text-[10px] font-bold uppercase tracking-wider">{n}</span>
                     ))}
                   </div>
                   
                   <div className="grid grid-cols-2 gap-2 p-3 bg-gray-50 rounded-xl mb-4">
                     <div>
                       <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Followers</div>
                       <div className="font-bold text-[#0A192F] text-sm">{creator.followers || '—'}</div>
                     </div>
                     <div>
                       <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tier</div>
                       <div className="font-bold text-[#0A192F] text-sm">{getTier(creator.followers)}</div>
                     </div>
                   </div>
                   
                   <div className="flex items-center gap-2">
                     <Link to={`/admin/creators/${creator.userId}`} className="flex-1">
                       <Button variant="outline" className="w-full rounded-lg h-10 text-xs">View Profile</Button>
                     </Link>
                     <Button variant="primary" className="w-10 h-10 p-0 rounded-lg shrink-0" title="Shortlist" onClick={() => handleOpenShortlist(creator.userId)}>
                       <BookmarkPlus size={16} />
                     </Button>
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Shortlist Modal */}
        {showShortlistModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden">
               <div className="flex items-center justify-between p-6 border-b border-gray-100">
                 <h2 className="text-xl font-bold text-[#0A192F]">Add to Shortlist</h2>
                 <button onClick={() => setShowShortlistModal(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
               </div>
               
               <div className="p-6">
                 {shortlists.length > 0 && (
                   <div className="mb-6 space-y-2 max-h-60 overflow-y-auto custom-scrollbar pr-2">
                     <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Existing Shortlists</p>
                     {shortlists.map(list => {
                       const isAdded = selectedCreatorId && list.creatorIds.includes(selectedCreatorId);
                       return (
                         <button
                           key={list.id}
                           onClick={() => !isAdded && handleAddToShortlist(list.id!)}
                           disabled={shortlisting || isAdded}
                           className={`w-full flex items-center justify-between p-3 rounded-xl border transition-colors ${isAdded ? 'bg-gray-50 border-gray-100 opacity-70 cursor-not-allowed' : 'bg-white border-gray-200 hover:border-[#0A192F]'}`}
                         >
                           <span className="font-bold text-[#0A192F]">{list.name}</span>
                           <span className="text-xs font-bold px-2 py-1 bg-gray-100 rounded text-gray-500">
                             {isAdded ? 'Added' : `${list.creatorIds.length} creators`}
                           </span>
                         </button>
                       );
                     })}
                   </div>
                 )}

                 <div className="pt-2 border-t border-gray-100">
                   <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Create New Shortlist</p>
                   <form onSubmit={handleCreateShortlist} className="flex gap-2">
                     <input
                       type="text"
                       value={newShortlistName}
                       onChange={e => setNewShortlistName(e.target.value)}
                       placeholder="Shortlist Name"
                       className="flex-1 h-10 px-3 rounded-lg border border-gray-200 bg-gray-50 outline-none"
                     />
                     <Button type="submit" disabled={shortlisting || !newShortlistName.trim()}>Create</Button>
                   </form>
                 </div>
               </div>
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}
