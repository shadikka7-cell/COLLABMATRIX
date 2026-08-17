import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPublicCreator, getCreatorPortfolio } from '../lib/services/creatorNetworkService';
import { CreatorProfile } from '../types/auth';
import { CreatorPortfolio } from '../types/creator';
import { BadgeCheck, MapPin, Instagram, Youtube, Users, Activity, PlaySquare, Calendar, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';

export default function CreatorNetworkProfile() {
  const { creatorId } = useParams();
  const [creator, setCreator] = useState<CreatorProfile | null>(null);
  const [portfolio, setPortfolio] = useState<CreatorPortfolio[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!creatorId) return;
      try {
        const profile = await getPublicCreator(creatorId);
        if (profile) {
          setCreator(profile);
          const port = await getCreatorPortfolio(creatorId);
          setPortfolio(port);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [creatorId]);

  if (loading) {
    return (
      <div className="pt-32 pb-32 flex justify-center items-center">
        <div className="w-8 h-8 border-4 border-[#0A192F] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="pt-32 pb-32 text-center">
        <h1 className="text-3xl font-bold text-[#0A192F]">Creator Not Found</h1>
        <p className="mt-4 text-gray-600">This creator profile may be private or pending verification.</p>
        <Link to="/creator-network">
          <Button className="mt-8">Back to Creator Network</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-32 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/creator-network" className="inline-flex items-center gap-2 text-gray-500 hover:text-[#0A192F] font-bold mb-8 transition-colors">
          <ArrowLeft size={20} /> Back to Network
        </Link>
        
        {/* Header Section */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8">
          <div className="h-48 bg-gradient-to-r from-blue-900 to-[#0A192F] relative">
             {creator.coverImage && <img src={creator.coverImage} alt="Cover" className="w-full h-full object-cover opacity-60" />}
          </div>
          <div className="px-8 pb-8 relative">
            <div className="flex flex-col md:flex-row gap-8 items-start md:items-end -mt-16 mb-6">
              <div className="w-32 h-32 rounded-2xl border-4 border-white overflow-hidden bg-gray-100 shrink-0 shadow-md">
                {creator.profileImage ? (
                  <img src={creator.profileImage} alt={creator.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Users size={40} />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-[#0A192F]">{creator.displayName || creator.name}</h1>
                  {creator.verificationStatus === 'verified' && (
                    <BadgeCheck className="text-[#D4AF37]" size={28} />
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-gray-500">
                  {(creator.city || creator.location) && (
                    <span className="flex items-center gap-1"><MapPin size={16} /> {creator.city || creator.location}</span>
                  )}
                  {creator.primaryPlatform && (
                    <span className="flex items-center gap-1"><PlaySquare size={16} /> {creator.primaryPlatform}</span>
                  )}
                  {creator.followers && (
                    <span className="flex items-center gap-1"><Users size={16} /> {creator.followers} Followers</span>
                  )}
                  {creator.availability && (
                    <span className="flex items-center gap-1"><Calendar size={16} /> {creator.availability}</span>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <Button variant="primary" size="lg">Request Collaboration</Button>
                {creator.portfolioUrl && (
                  <a href={creator.portfolioUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="w-full">View Full Media Kit</Button>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-xl font-bold text-[#0A192F] mb-4">About</h2>
              <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">{creator.bio || 'No bio provided.'}</p>
            </div>

            {portfolio.length > 0 && (
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                <h2 className="text-xl font-bold text-[#0A192F] mb-6">Portfolio</h2>
                <div className="grid sm:grid-cols-2 gap-6">
                  {portfolio.map(item => (
                    <a key={item.id} href={item.contentUrl} target="_blank" rel="noopener noreferrer" className="block group">
                      <div className="bg-gray-100 rounded-xl overflow-hidden aspect-video mb-3 relative">
                        {item.thumbnail ? (
                          <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <PlaySquare size={32} />
                          </div>
                        )}
                        <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-white text-xs font-bold uppercase tracking-wider">
                          {item.contentType}
                        </div>
                      </div>
                      <h3 className="font-bold text-[#0A192F] group-hover:text-blue-600 transition-colors">{item.title}</h3>
                      <p className="text-sm font-medium text-gray-500 mt-1">{item.platform} • {item.brandOrCategory}</p>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Expertise</h2>
              <div className="flex flex-wrap gap-2 mb-8">
                {(creator.niches || [creator.niche]).filter(Boolean).map((n, i) => (
                  <span key={i} className="px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-bold">
                    {n}
                  </span>
                ))}
              </div>

              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Languages</h2>
              <div className="flex flex-wrap gap-2">
                {(Array.isArray(creator.languages) ? creator.languages : creator.languages ? [creator.languages] : []).map((l, i) => (
                  <span key={i} className="px-4 py-2 bg-gray-50 border border-gray-200 text-gray-700 rounded-full text-sm font-bold">
                    {l}
                  </span>
                ))}
              </div>
            </div>

            {creator.platforms && creator.platforms.filter(p => p.public !== false).length > 0 && (
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">Social Platforms</h2>
                <div className="space-y-4">
                  {creator.platforms.filter(p => p.public !== false).map((p, i) => (
                    <a key={i} href={p.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-gray-300 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                           {p.name.toLowerCase() === 'instagram' ? <Instagram size={18} /> : p.name.toLowerCase() === 'youtube' ? <Youtube size={18} /> : <PlaySquare size={18} />}
                        </div>
                        <div>
                          <div className="font-bold text-[#0A192F]">{p.name}</div>
                          <div className="text-xs font-medium text-gray-500">{p.username}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-[#0A192F]">{p.followers >= 1000000 ? (p.followers/1000000).toFixed(1)+'M' : p.followers >= 1000 ? (p.followers/1000).toFixed(1)+'K' : p.followers}</div>
                        <div className="text-xs font-medium text-gray-500">Followers</div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
            
            {creator.collaborationPreferences && creator.collaborationPreferences.length > 0 && (
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Open To</h2>
                <ul className="space-y-2">
                  {creator.collaborationPreferences.map((pref, i) => (
                    <li key={i} className="flex items-center gap-2 font-bold text-gray-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></div>
                      {pref}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
