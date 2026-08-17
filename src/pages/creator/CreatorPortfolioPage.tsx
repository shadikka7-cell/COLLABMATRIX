import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { getCreatorPortfolio, addPortfolioItem, updatePortfolioItem, deletePortfolioItem } from '../../lib/services/creatorNetworkService';
import { CreatorPortfolio } from '../../types/creator';
import { Button } from '../../components/ui/Button';
import { LayoutDashboard, Briefcase, Settings, Edit3, Image as ImageIcon, DollarSign, Plus, Link, Calendar, CheckCircle2, X } from 'lucide-react';

const navItems = [
  { name: 'Overview', icon: LayoutDashboard, path: '/creator' },
  { name: 'My Profile', icon: Edit3, path: '/creator/profile' },
  { name: 'Portfolio', icon: ImageIcon, path: '/creator/portfolio' },
  { name: 'Rate Card', icon: DollarSign, path: '/creator/rates' },
  { name: 'Campaigns', icon: Briefcase, path: '/creator/campaigns' },
];

export default function CreatorPortfolioPage() {
  const { userProfile } = useAuth();
  const [items, setItems] = useState<CreatorPortfolio[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newItem, setNewItem] = useState<Partial<CreatorPortfolio>>({
    title: '', description: '', platform: 'Instagram', metrics: {}, contentType: 'Image'
  });

  useEffect(() => {
    async function load() {
      if (!userProfile) return;
      try {
        const data = await getCreatorPortfolio(userProfile.uid);
        setItems(data);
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
      if (newItem.id) {
        await updatePortfolioItem(newItem.id, newItem);
      } else {
        await addPortfolioItem({ ...newItem, creatorId: userProfile.uid } as Omit<CreatorPortfolio, 'id' | 'createdAt'>);
      }
      setShowModal(false);
      setNewItem({ title: '', description: '', platform: 'Instagram', metrics: {}, contentType: 'Image' });
      // Reload
      const data = await getCreatorPortfolio(userProfile.uid);
      setItems(data);
    } catch (err) {
      console.error(err);
      alert('Failed to save portfolio item.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this portfolio item?')) return;
    try {
      await deletePortfolioItem(id);
      setItems(items.filter(i => i.id !== id));
    } catch (e) {
      console.error(e);
      alert('Failed to delete.');
    }
  };

  if (loading) {
    return <DashboardLayout navItems={navItems} title="Portfolio"><div className="p-8">Loading...</div></DashboardLayout>;
  }

  return (
    <DashboardLayout navItems={navItems} title="Portfolio">
      <div className="max-w-5xl mx-auto space-y-8">
        
        <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
           <div>
             <h2 className="text-xl font-bold text-[#0A192F]">My Portfolio</h2>
             <p className="text-sm font-medium text-gray-500 mt-1">Showcase your best campaigns, metrics, and content.</p>
           </div>
           <Button onClick={() => setShowModal(true)} variant="primary" className="rounded-xl flex items-center gap-2">
             <Plus size={18} /> Add Project
           </Button>
        </div>

        {items.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-[2rem] border border-gray-100 shadow-sm">
            <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ImageIcon size={32} />
            </div>
            <p className="text-gray-500 font-medium">Your portfolio is empty.</p>
            <p className="text-sm text-gray-400 mt-1 mb-6">Add past campaigns to show brands what you can do.</p>
            <Button onClick={() => setShowModal(true)} variant="outline">Add First Project</Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map(item => (
              <div key={item.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col group">
                <div className="h-40 bg-gray-100 relative">
                  {item.mediaUrl ? (
                    <img src={item.mediaUrl} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <ImageIcon size={32} />
                    </div>
                  )}
                  <div className="absolute top-3 right-3 flex gap-2">
                    {item.verifiedCollaboration && (
                      <div className="bg-green-100 text-green-700 px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm">
                        <CheckCircle2 size={12} /> Verified
                      </div>
                    )}
                    <div className="bg-black/50 backdrop-blur-sm text-white px-2 py-1 rounded-lg text-xs font-bold shadow-sm capitalize">
                      {item.platform}
                    </div>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-bold text-[#0A192F] mb-1">{item.title}</h3>
                  <p className="text-sm text-gray-500 font-medium line-clamp-2 mb-4 flex-1">{item.description}</p>
                  
                  {item.metrics && Object.keys(item.metrics).length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4 pt-4 border-t border-gray-100">
                      {Object.entries(item.metrics).slice(0,3).map(([key, value]) => (
                        <div key={key} className="bg-gray-50 px-2 py-1 rounded-lg text-xs">
                          <span className="text-gray-400 font-bold uppercase tracking-wider">{key}:</span> <span className="font-bold text-[#0A192F]">{value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => {
                      setNewItem(item);
                      setShowModal(true);
                    }}>Edit</Button>
                    <Button variant="outline" size="sm" className="flex-none text-red-500 border-red-100 hover:bg-red-50" onClick={() => handleDelete(item.id!)}>Delete</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
             <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                  <h2 className="text-xl font-bold text-[#0A192F]">{newItem.id ? 'Edit Project' : 'Add Project'}</h2>
                  <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
                </div>
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                  <form id="portfolio-form" onSubmit={handleSave} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#0A192F]">Project Title *</label>
                      <input required type="text" value={newItem.title} onChange={e => setNewItem({...newItem, title: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#0A192F]">Description</label>
                      <textarea rows={3} value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})} className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" />
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-[#0A192F]">Platform *</label>
                        <select required value={newItem.platform} onChange={e => setNewItem({...newItem, platform: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none">
                          <option value="Instagram">Instagram</option>
                          <option value="YouTube">YouTube</option>
                          <option value="TikTok">TikTok</option>
                          <option value="LinkedIn">LinkedIn</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-[#0A192F]">Content Type *</label>
                        <select required value={newItem.contentType} onChange={e => setNewItem({...newItem, contentType: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none">
                          <option value="Image">Image</option>
                          <option value="Video">Video</option>
                          <option value="Carousel">Carousel</option>
                          <option value="Story">Story</option>
                          <option value="Article">Article</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#0A192F]">Media URL / Thumbnail URL</label>
                      <input type="url" value={newItem.mediaUrl || ''} onChange={e => setNewItem({...newItem, mediaUrl: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" placeholder="https://" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#0A192F]">Link to Live Post</label>
                      <input type="url" value={newItem.linkUrl || ''} onChange={e => setNewItem({...newItem, linkUrl: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 outline-none" placeholder="https://" />
                    </div>
                    
                    <div className="pt-4 border-t border-gray-100">
                      <h3 className="text-sm font-bold text-[#0A192F] mb-4">Performance Metrics (Optional)</h3>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-gray-500 uppercase">Views</label>
                          <input type="text" value={newItem.metrics?.views || ''} onChange={e => setNewItem({...newItem, metrics: {...newItem.metrics, views: e.target.value}})} className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white outline-none" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-gray-500 uppercase">Likes</label>
                          <input type="text" value={newItem.metrics?.likes || ''} onChange={e => setNewItem({...newItem, metrics: {...newItem.metrics, likes: e.target.value}})} className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white outline-none" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-gray-500 uppercase">Comments</label>
                          <input type="text" value={newItem.metrics?.comments || ''} onChange={e => setNewItem({...newItem, metrics: {...newItem.metrics, comments: e.target.value}})} className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white outline-none" />
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
                <div className="p-6 border-t border-gray-100 flex justify-end gap-3 shrink-0">
                  <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
                  <Button type="submit" form="portfolio-form" variant="primary" disabled={saving}>{saving ? 'Saving...' : 'Save Project'}</Button>
                </div>
             </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
