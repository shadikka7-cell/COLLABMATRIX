import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../../components/layout/AdminLayout';
import { getGrowthAudits, getLeads, createGrowthAudit, changeLeadStage } from '../../../lib/services/crmService';
import { GrowthAudit, Lead } from '../../../types/crm';
import { useAuth } from '../../../context/AuthContext';
import { Search, Plus, X, BarChart, ChevronRight } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export default function AdminCrmAudits() {
  const { userProfile } = useAuth();
  const [audits, setAudits] = useState<GrowthAudit[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [newAudit, setNewAudit] = useState({
    leadId: '',
    socialScore: 0,
    seoScore: 0,
    localSeoScore: 0,
    websiteScore: 0,
    aiVisibilityScore: 0,
    influencerPotentialScore: 0,
    paidAdsScore: 0,
    contentScore: 0,
    strengths: '',
    weaknesses: '',
    recommendations: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [auditsData, leadsData] = await Promise.all([
        getGrowthAudits(),
        getLeads()
      ]);
      setAudits(auditsData);
      setLeads(leadsData.filter(l => l.status !== 'Won' && l.status !== 'Lost'));
    } catch (error) {
      console.error("Error loading audits", error);
    } finally {
      setLoading(false);
    }
  }

  const handleCreateAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile || !newAudit.leadId) return;
    setSaving(true);
    
    // Calculate overall score (equal weights for 8 categories)
    const overallScore = Math.round(
      (newAudit.socialScore + newAudit.seoScore + newAudit.localSeoScore + 
       newAudit.websiteScore + newAudit.aiVisibilityScore + newAudit.influencerPotentialScore + 
       newAudit.paidAdsScore + newAudit.contentScore) / 8
    );

    try {
      await createGrowthAudit({
        leadId: newAudit.leadId,
        createdBy: userProfile.uid,
        status: 'Completed',
        overallScore,
        socialScore: newAudit.socialScore,
        seoScore: newAudit.seoScore,
        localSeoScore: newAudit.localSeoScore,
        websiteScore: newAudit.websiteScore,
        aiVisibilityScore: newAudit.aiVisibilityScore,
        influencerPotentialScore: newAudit.influencerPotentialScore,
        paidAdsScore: newAudit.paidAdsScore,
        contentScore: newAudit.contentScore,
        strengths: newAudit.strengths.split('\n').filter(s => s.trim()),
        weaknesses: newAudit.weaknesses.split('\n').filter(s => s.trim()),
        recommendations: newAudit.recommendations.split('\n').filter(s => s.trim()),
      });
      
      // Also update the lead status to Growth Audit
      await changeLeadStage(newAudit.leadId, 'Growth Audit', userProfile.uid);
      
      await loadData();
      setShowAddModal(false);
    } catch (error) {
      console.error(error);
      alert("Failed to create audit");
    } finally {
      setSaving(false);
    }
  };

  const getLeadName = (leadId: string) => leads.find(l => l.id === leadId)?.businessName || leadId;

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0A192F]">Growth Audits</h1>
            <p className="text-gray-500 font-medium text-sm mt-1">Manage and perform business assessments</p>
          </div>
          <Button onClick={() => setShowAddModal(true)} className="gap-2 rounded-xl">
            <Plus size={18} /> New Audit
          </Button>
        </div>

        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs uppercase tracking-widest text-gray-500 font-bold">
                  <th className="p-4 pl-6">Business / Lead</th>
                  <th className="p-4">Overall Score</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400 font-medium">Loading audits...</td>
                  </tr>
                ) : audits.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-gray-500 font-medium">No growth audits found.</td>
                  </tr>
                ) : (
                  audits.map(audit => (
                    <tr key={audit.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 pl-6 font-bold text-[#0A192F]">
                        {audit.leadId ? getLeadName(audit.leadId) : 'Unknown'}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-extrabold text-sm border-2 border-blue-100">
                            {audit.overallScore}
                          </div>
                          <span className="text-xs text-gray-500 font-bold uppercase">/ 100</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                          {audit.status}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-gray-500 font-medium">
                        {new Date(audit.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <Button variant="outline" size="sm" className="rounded-lg gap-1">
                          View Report <ChevronRight size={14} />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 shrink-0">
              <h2 className="text-xl font-bold text-[#0A192F] flex items-center gap-2">
                <BarChart size={20} className="text-[#D4AF37]" /> New Growth Audit
              </h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              <form id="add-audit-form" onSubmit={handleCreateAudit} className="space-y-8">
                
                <div className="space-y-2">
                  <label className="text-sm font-bold text-[#0A192F]">Select Lead *</label>
                  <select required value={newAudit.leadId} onChange={(e) => setNewAudit({...newAudit, leadId: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none">
                    <option value="">Select an active lead...</option>
                    {leads.map(l => <option key={l.id} value={l.id}>{l.businessName} ({l.contactName})</option>)}
                  </select>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Category Scores (0-100)</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { key: 'socialScore', label: 'Social Media' },
                      { key: 'seoScore', label: 'SEO' },
                      { key: 'localSeoScore', label: 'Local SEO' },
                      { key: 'websiteScore', label: 'Website UX' },
                      { key: 'aiVisibilityScore', label: 'AI Visibility' },
                      { key: 'influencerPotentialScore', label: 'Influencer Pot.' },
                      { key: 'paidAdsScore', label: 'Paid Ads' },
                      { key: 'contentScore', label: 'Content Quality' },
                    ].map(field => (
                      <div key={field.key} className="space-y-1">
                        <label className="text-xs font-bold text-gray-500">{field.label}</label>
                        <input 
                          type="number" min="0" max="100" required
                          value={(newAudit as any)[field.key]} 
                          onChange={(e) => setNewAudit({...newAudit, [field.key]: parseInt(e.target.value) || 0})} 
                          className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none font-bold" 
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Assessment Notes (One per line)</h3>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-green-600">Strengths</label>
                      <textarea rows={4} value={newAudit.strengths} onChange={(e) => setNewAudit({...newAudit, strengths: e.target.value})} className="w-full p-3 rounded-xl border border-green-200 bg-green-50/30 focus:bg-white focus:ring-2 focus:ring-green-500/20 outline-none custom-scrollbar text-sm" placeholder="- Strong brand identity&#10;- Active Instagram" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-red-600">Weaknesses</label>
                      <textarea rows={4} value={newAudit.weaknesses} onChange={(e) => setNewAudit({...newAudit, weaknesses: e.target.value})} className="w-full p-3 rounded-xl border border-red-200 bg-red-50/30 focus:bg-white focus:ring-2 focus:ring-red-500/20 outline-none custom-scrollbar text-sm" placeholder="- No local SEO map pack&#10;- Slow website loading" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#D4AF37]">Recommendations</label>
                      <textarea rows={4} value={newAudit.recommendations} onChange={(e) => setNewAudit({...newAudit, recommendations: e.target.value})} className="w-full p-3 rounded-xl border border-yellow-200 bg-yellow-50/30 focus:bg-white focus:ring-2 focus:ring-yellow-500/20 outline-none custom-scrollbar text-sm" placeholder="- Optimize Google Business Profile&#10;- Setup retargeting pixels" />
                    </div>
                  </div>
                </div>

              </form>
            </div>
            
            <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-3 shrink-0">
              <Button variant="ghost" onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button type="submit" form="add-audit-form" variant="primary" disabled={saving}>
                {saving ? 'Saving...' : 'Generate Audit Report'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
