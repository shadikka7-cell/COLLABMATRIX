import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import { db } from '../../lib/firebase/config';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { CreatorProfile } from '../../types/auth';
import { CreatorRate, CreatorPortfolio, CreatorNote } from '../../types/creator';
import { getCreatorRates, getCreatorPortfolio, getCreatorNotes, addCreatorNote } from '../../lib/services/creatorNetworkService';
import { useAuth } from '../../context/AuthContext';
import { User, ArrowLeft, Mail, Phone, MapPin, ChevronRight, ShieldCheck, ShieldAlert, XCircle, Users, Layout, PlaySquare, FileText, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export default function AdminCreatorDetails() {
  const { creatorId } = useParams<{ creatorId: string }>();
  const { userProfile } = useAuth();
  
  const [creator, setCreator] = useState<CreatorProfile | null>(null);
  const [rates, setRates] = useState<CreatorRate | null>(null);
  const [portfolio, setPortfolio] = useState<CreatorPortfolio[]>([]);
  const [notes, setNotes] = useState<CreatorNote[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [newNote, setNewNote] = useState('');
  const [noteSaving, setNoteSaving] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);

  useEffect(() => {
    async function loadAll() {
      if (!creatorId) return;
      try {
        const snap = await getDoc(doc(db, 'creatorProfiles', creatorId));
        const userSnap = await getDoc(doc(db, 'users', creatorId));
        
        if (snap.exists()) {
          const userData = userSnap.exists() ? userSnap.data() : {};
          setCreator({ 
            userId: snap.id, 
            ...snap.data(),
            email: userData.email || snap.data().email,
            phone: userData.phone || snap.data().phone,
            createdAt: snap.data().createdAt || userData.createdAt
          } as CreatorProfile);
        }
        const [r, p, n] = await Promise.all([
          getCreatorRates(creatorId),
          getCreatorPortfolio(creatorId),
          getCreatorNotes(creatorId)
        ]);
        setRates(r);
        setPortfolio(p);
        setNotes(n);
      } catch (error) {
        console.error("Error loading creator", error);
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, [creatorId]);

  const handleUpdateStatus = async (status: 'verified' | 'rejected') => {
    if (!creatorId || !creator || !userProfile) return;
    setStatusSaving(true);
    try {
      await updateDoc(doc(db, 'creatorProfiles', creatorId), {
        verificationStatus: status,
        verifiedBy: userProfile.uid,
        verifiedAt: Date.now(),
        updatedAt: Date.now()
      });
      
      await updateDoc(doc(db, 'users', creatorId), {
        status: status === 'verified' ? 'active' : 'suspended',
        updatedAt: Date.now()
      });

      setCreator({ ...creator, verificationStatus: status });
      alert(`Creator marked as ${status}`);
    } catch (e) {
      console.error(e);
      alert('Failed to update status.');
    } finally {
      setStatusSaving(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim() || !creatorId || !userProfile) return;
    setNoteSaving(true);
    try {
      await addCreatorNote({
        creatorId,
        createdBy: userProfile.uid,
        note: newNote.trim()
      });
      setNewNote('');
      const n = await getCreatorNotes(creatorId);
      setNotes(n);
    } catch (e) {
      console.error(e);
      alert('Failed to add note');
    } finally {
      setNoteSaving(false);
    }
  };

  if (loading) {
    return <AdminLayout><div className="p-8 text-center text-gray-400">Loading creator details...</div></AdminLayout>;
  }

  if (!creator) {
    return (
      <AdminLayout>
        <div className="p-8 text-center">
          <h2 className="text-xl font-bold text-[#0A192F]">Creator not found</h2>
          <Link to="/admin/creators"><Button className="mt-4">Back to Creators</Button></Link>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <Link to="/admin/creator-network" className="inline-flex items-center text-sm font-bold text-gray-400 hover:text-[#0A192F] mb-4">
            <ArrowLeft size={16} className="mr-1" /> Back to Creator Network
          </Link>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl border-2 border-gray-100 bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0 font-bold text-2xl overflow-hidden shadow-sm">
                {creator.profileImage ? <img src={creator.profileImage} className="w-full h-full object-cover" /> : creator.displayName?.charAt(0).toUpperCase() || creator.name?.charAt(0).toUpperCase() || <User size={32} />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-3xl font-extrabold text-[#0A192F]">{creator.displayName || creator.name}</h1>
                  {creator.verificationStatus === 'verified' && <BadgeCheck className="text-[#D4AF37]" size={24} />}
                </div>
                <p className="text-gray-500 font-medium text-sm mt-1">{creator.niches?.[0] || creator.niche || 'Creator Profile'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {creator.verificationStatus === 'pending' && (
                <>
                  <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" onClick={() => handleUpdateStatus('rejected')} disabled={statusSaving}>Reject</Button>
                  <Button variant="primary" className="bg-green-600 hover:bg-green-700 border-none" onClick={() => handleUpdateStatus('verified')} disabled={statusSaving}>Verify Creator</Button>
                </>
              )}
              {creator.verificationStatus === 'verified' && (
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" onClick={() => handleUpdateStatus('rejected')} disabled={statusSaving}>Revoke Verification</Button>
              )}
              {creator.verificationStatus === 'rejected' && (
                <Button variant="primary" className="bg-green-600 hover:bg-green-700 border-none" onClick={() => handleUpdateStatus('verified')} disabled={statusSaving}>Verify Creator</Button>
              )}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            
            {/* Personal & Reach */}
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Profile Details</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${creator.publicProfile ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                  {creator.publicProfile ? 'Public Profile' : 'Private Profile'}
                </span>
              </div>
              
              <div className="grid sm:grid-cols-2 gap-8 mb-8">
                <div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Email</p>
                  <p className="text-[#0A192F] font-semibold flex items-center gap-2">
                    <Mail size={16} className="text-gray-400" /> {creator.email || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Phone</p>
                  <p className="text-[#0A192F] font-semibold flex items-center gap-2">
                    <Phone size={16} className="text-gray-400" /> {creator.phone || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Location</p>
                  <p className="text-[#0A192F] font-semibold flex items-center gap-2">
                    <MapPin size={16} className="text-gray-400" /> {creator.city || creator.location || '—'} {creator.state && `, ${creator.state}`}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Primary Platform</p>
                  <p className="text-[#0A192F] font-semibold flex items-center gap-2 capitalize">
                    <PlaySquare size={16} className="text-gray-400" /> {creator.primaryPlatform || '—'}
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 mb-8">
                <div className="bg-gray-50 p-4 rounded-xl">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Total Followers</p>
                  <p className="text-xl font-bold text-[#0A192F]">{creator.followers || '—'}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Availability</p>
                  <p className="text-xl font-bold text-[#0A192F]">{creator.availability || '—'}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Languages</p>
                  <p className="text-sm font-bold text-[#0A192F] truncate">
                    {Array.isArray(creator.languages) ? creator.languages.join(', ') : creator.languages || '—'}
                  </p>
                </div>
              </div>
              
              {creator.bio && (
                <div className="pt-6 border-t border-gray-100">
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">Bio</p>
                  <p className="text-[#0A192F] font-medium leading-relaxed whitespace-pre-wrap">{creator.bio}</p>
                </div>
              )}
            </div>

            {/* Rates & Portfolio */}
            <div className="grid md:grid-cols-2 gap-6">
               <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 flex flex-col">
                 <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Rate Card</h3>
                 {rates ? (
                   <div className="space-y-3 flex-1">
                     <div className="flex justify-between items-center bg-gray-50 p-2 rounded-lg">
                       <span className="text-sm font-bold text-gray-600">Currency</span>
                       <span className="font-bold text-[#0A192F]">{rates.currency}</span>
                     </div>
                     {rates.instagramReel !== undefined && (
                       <div className="flex justify-between items-center bg-gray-50 p-2 rounded-lg">
                         <span className="text-sm font-bold text-gray-600">IG Reel</span>
                         <span className="font-bold text-[#0A192F]">{rates.instagramReel}</span>
                       </div>
                     )}
                     {rates.youtubeVideo !== undefined && (
                       <div className="flex justify-between items-center bg-gray-50 p-2 rounded-lg">
                         <span className="text-sm font-bold text-gray-600">YT Video</span>
                         <span className="font-bold text-[#0A192F]">{rates.youtubeVideo}</span>
                       </div>
                     )}
                     <div className="mt-auto pt-4 flex justify-between items-center text-xs text-gray-400 font-bold uppercase">
                       <span>Visibility</span>
                       <span>{rates.rateVisibility}</span>
                     </div>
                   </div>
                 ) : (
                   <div className="flex-1 flex items-center justify-center text-sm font-medium text-gray-400 text-center">No rates configured.</div>
                 )}
               </div>

               <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 flex flex-col">
                 <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Portfolio ({portfolio.length})</h3>
                 {portfolio.length > 0 ? (
                   <div className="space-y-3 flex-1">
                     {portfolio.slice(0, 3).map(p => (
                       <div key={p.id} className="flex items-center gap-3 bg-gray-50 p-2 rounded-lg">
                         <div className="w-10 h-10 bg-gray-200 rounded text-gray-400 flex items-center justify-center shrink-0 overflow-hidden">
                           {p.thumbnail ? <img src={p.thumbnail} className="w-full h-full object-cover" /> : <PlaySquare size={16} />}
                         </div>
                         <div className="flex-1 min-w-0">
                           <div className="text-sm font-bold text-[#0A192F] truncate">{p.title}</div>
                           <div className="text-xs font-medium text-gray-500">{p.platform} • {p.contentType}</div>
                         </div>
                       </div>
                     ))}
                   </div>
                 ) : (
                   <div className="flex-1 flex items-center justify-center text-sm font-medium text-gray-400 text-center">No portfolio items added.</div>
                 )}
               </div>
            </div>

            {/* Admin Notes */}
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                <FileText size={16} /> Internal CRM Notes
              </h3>
              
              <div className="space-y-4 mb-6">
                {notes.length === 0 ? (
                  <p className="text-sm text-gray-400 italic">No internal notes yet.</p>
                ) : (
                  notes.map(note => (
                    <div key={note.id} className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <p className="text-sm text-[#0A192F] whitespace-pre-wrap">{note.note}</p>
                      <div className="text-xs text-gray-400 font-medium mt-2 flex justify-between">
                        <span>Admin ID: {note.createdBy.slice(0,6)}...</span>
                        <span>{new Date(note.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddNote} className="flex gap-3">
                <input 
                  type="text" 
                  value={newNote} 
                  onChange={e => setNewNote(e.target.value)} 
                  placeholder="Add an internal note..." 
                  className="flex-1 h-10 px-4 rounded-lg border border-gray-200 bg-gray-50 outline-none focus:border-[#0A192F]"
                />
                <Button type="submit" disabled={noteSaving || !newNote.trim()}>Add Note</Button>
              </form>
            </div>
            
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Status & History</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase">Verification</p>
                  <div className="mt-1">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold capitalize ${
                      creator.verificationStatus === 'verified' ? 'bg-green-100 text-green-700' :
                      creator.verificationStatus === 'rejected' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {creator.verificationStatus === 'verified' && <ShieldCheck size={16} />}
                      {creator.verificationStatus === 'pending' && <ShieldAlert size={16} />}
                      {creator.verificationStatus === 'rejected' && <XCircle size={16} />}
                      {creator.verificationStatus}
                    </span>
                  </div>
                </div>
                {creator.verifiedAt && (
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase">Verified On</p>
                    <p className="text-sm font-semibold mt-1">{new Date(creator.verifiedAt).toLocaleDateString()}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase">Joined Platform</p>
                  <p className="text-sm font-semibold mt-1">{new Date(creator.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Platforms & Links</h3>
              <div className="space-y-3">
                {creator.portfolioUrl ? (
                  <a href={creator.portfolioUrl} target="_blank" rel="noreferrer" className="flex items-center justify-between text-sm font-semibold text-[#0A192F] hover:text-[#D4AF37] p-2 hover:bg-gray-50 rounded-lg">
                    Media Kit <ChevronRight size={16} />
                  </a>
                ) : <p className="text-sm text-gray-400 px-2">No media kit</p>}
                
                {creator.platforms && creator.platforms.length > 0 ? (
                  creator.platforms.map((p, i) => (
                    <a key={i} href={p.url} target="_blank" rel="noreferrer" className="flex items-center justify-between text-sm font-semibold text-[#0A192F] hover:text-[#D4AF37] p-2 hover:bg-gray-50 rounded-lg">
                      {p.name} ({p.followers >= 1000 ? (p.followers/1000).toFixed(1)+'K' : p.followers}) <ChevronRight size={16} />
                    </a>
                  ))
                ) : (
                  <>
                    {creator.instagramUsername ? (
                      <a href={`https://instagram.com/${creator.instagramUsername}`} target="_blank" rel="noreferrer" className="flex items-center justify-between text-sm font-semibold text-[#0A192F] hover:text-[#D4AF37] p-2 hover:bg-gray-50 rounded-lg">
                        Instagram <ChevronRight size={16} />
                      </a>
                    ) : null}
                    {creator.youtubeChannel ? (
                      <a href={creator.youtubeChannel} target="_blank" rel="noreferrer" className="flex items-center justify-between text-sm font-semibold text-[#0A192F] hover:text-[#D4AF37] p-2 hover:bg-gray-50 rounded-lg">
                        YouTube <ChevronRight size={16} />
                      </a>
                    ) : null}
                  </>
                )}
              </div>
            </div>
            
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Niches</h3>
              <div className="flex flex-wrap gap-2">
                {(creator.niches || [creator.niche]).filter(Boolean).map((n, i) => (
                  <span key={i} className="px-3 py-1 bg-gray-50 text-gray-600 border border-gray-200 rounded-lg text-xs font-bold">
                    {n}
                  </span>
                ))}
                {(!creator.niches || creator.niches.length === 0) && !creator.niche && (
                  <span className="text-sm text-gray-400">None set</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

