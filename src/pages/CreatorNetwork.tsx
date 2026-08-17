import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPublicCreators } from '../lib/services/creatorNetworkService';
import { CreatorProfile } from '../types/auth';
import { Button } from '../components/ui/Button';
import { Search, MapPin, BadgeCheck, Users, PlaySquare, Filter } from 'lucide-react';

export default function CreatorNetwork() {
  const [creators, setCreators] = useState<CreatorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [nicheFilter, setNicheFilter] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await getPublicCreators();
        setCreators(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Compute unique niches for filter
  const allNiches = Array.from(new Set(creators.flatMap(c => c.niches || (c.niche ? [c.niche] : [])))).filter(Boolean);

  const filteredCreators = creators.filter(c => {
    const matchesSearch = 
      (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
      (c.displayName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.location || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesNiche = nicheFilter ? (c.niches?.includes(nicheFilter) || c.niche === nicheFilter) : true;
    return matchesSearch && matchesNiche;
  });

  return (
    <div className="pt-24 pb-32 bg-gray-50 min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-[#0A192F] mb-6 tracking-tight">COLLABMATRIX CREATOR NETWORK</h1>
          <p className="text-xl font-medium text-gray-500 max-w-2xl mx-auto leading-relaxed">
            Connect your brand with creators who influence the right audience. Curated, data-informed matching starting in Bangalore.
          </p>
        </div>
        
        {/* Search & Filter */}
        <div className="bg-white rounded-[2rem] p-4 shadow-sm border border-gray-100 mb-12 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search creators by name or location..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-14 pl-12 pr-4 rounded-xl border border-transparent bg-gray-50 focus:bg-white focus:border-gray-200 outline-none font-medium text-[#0A192F]"
            />
          </div>
          <div className="relative md:w-64">
             <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
             <select 
              value={nicheFilter}
              onChange={(e) => setNicheFilter(e.target.value)}
              className="w-full h-14 pl-12 pr-4 rounded-xl border border-transparent bg-gray-50 focus:bg-white focus:border-gray-200 outline-none font-medium text-[#0A192F] appearance-none"
             >
               <option value="">All Niches</option>
               {allNiches.map(niche => (
                 <option key={niche} value={niche}>{niche}</option>
               ))}
             </select>
          </div>
        </div>

        {/* Creators Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="w-8 h-8 border-4 border-[#0A192F] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredCreators.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[2rem] border border-gray-100 shadow-sm">
             <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
               <Users size={32} />
             </div>
             <h3 className="text-2xl font-bold text-[#0A192F] mb-2">No creators found</h3>
             <p className="font-medium text-gray-500">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCreators.map(creator => (
              <Link key={creator.userId} to={`/creator-network/${creator.userId}`} className="group block">
                <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:border-blue-100 transition-all duration-300">
                  <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
                    {creator.profileImage ? (
                      <img src={creator.profileImage} alt={creator.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <Users size={48} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A192F]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                  <div className="p-8">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-bold text-[#0A192F]">{creator.displayName || creator.name}</h3>
                      {creator.verificationStatus === 'verified' && (
                        <BadgeCheck className="text-[#D4AF37]" size={20} />
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1.5 font-bold text-gray-400 text-sm mb-6">
                      {(creator.city || creator.location) && (
                        <span className="flex items-center gap-1"><MapPin size={14} /> {creator.city || creator.location}</span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {(creator.niches || [creator.niche]).slice(0, 2).filter(Boolean).map((n, i) => (
                        <span key={i} className="px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg text-xs font-bold">
                          {n}
                        </span>
                      ))}
                      {((creator.niches?.length || 0) > 2) && (
                         <span className="px-3 py-1.5 bg-gray-50 text-gray-400 rounded-lg text-xs font-bold">
                           +{(creator.niches?.length || 0) - 2}
                         </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                       <div className="flex items-center gap-4">
                         {creator.followers && (
                           <div>
                             <div className="font-bold text-[#0A192F]">{
                               typeof creator.followers === 'number' 
                                 ? (creator.followers >= 1000000 ? (creator.followers/1000000).toFixed(1)+'M' : creator.followers >= 1000 ? (creator.followers/1000).toFixed(1)+'K' : creator.followers) 
                                 : creator.followers
                             }</div>
                             <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Followers</div>
                           </div>
                         )}
                         {creator.primaryPlatform && (
                           <div>
                             <div className="font-bold text-[#0A192F] capitalize">{creator.primaryPlatform}</div>
                             <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Platform</div>
                           </div>
                         )}
                       </div>
                       <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                         <PlaySquare size={16} />
                       </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
