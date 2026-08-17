import React, { useEffect, useState } from 'react';
import AdminLayout from '../../../components/layout/AdminLayout';
import { getProposals, getLeads, createProposal, changeLeadStage } from '../../../lib/services/crmService';
import { Proposal, Lead } from '../../../types/crm';
import { useAuth } from '../../../context/AuthContext';
import { Plus, X, FileText, ChevronRight } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export default function AdminCrmProposals() {
  const { userProfile } = useAuth();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [newProp, setNewProp] = useState({
    title: '',
    leadId: '',
    services: '',
    investment: '',
    duration: '',
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [propsData, leadsData] = await Promise.all([
        getProposals(),
        getLeads()
      ]);
      setProposals(propsData);
      setLeads(leadsData.filter(l => l.status !== 'Won' && l.status !== 'Lost'));
    } catch (error) {
      console.error("Error loading proposals", error);
    } finally {
      setLoading(false);
    }
  }

  const handleAddProp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile || !newProp.leadId) return;
    setSaving(true);
    
    try {
      await createProposal({
        ...newProp,
        services: newProp.services.split(',').map(s => s.trim()).filter(s => s),
        createdBy: userProfile.uid,
        status: 'Draft',
      });
      
      // Update Lead Status to Proposal
      await changeLeadStage(newProp.leadId, 'Proposal', userProfile.uid);
      
      await loadData();
      setShowAddModal(false);
    } catch (error) {
      console.error(error);
      alert("Failed to create proposal");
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
            <h1 className="text-2xl font-bold text-[#0A192F]">Proposals</h1>
            <p className="text-gray-500 font-medium text-sm mt-1">Draft and manage business proposals</p>
          </div>
          <Button onClick={() => setShowAddModal(true)} className="gap-2 rounded-xl">
            <Plus size={18} /> New Proposal
          </Button>
        </div>

        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs uppercase tracking-widest text-gray-500 font-bold">
                  <th className="p-4 pl-6">Title & Lead</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Investment</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400 font-medium">Loading proposals...</td>
                  </tr>
                ) : proposals.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-gray-500 font-medium">No proposals found.</td>
                  </tr>
                ) : (
                  proposals.map(prop => (
                    <tr key={prop.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="font-bold text-[#0A192F]">{prop.title}</div>
                        <div className="text-sm text-gray-500">{prop.leadId ? getLeadName(prop.leadId) : 'Unknown'}</div>
                      </td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          prop.status === 'Sent' ? 'bg-blue-100 text-blue-700' :
                          prop.status === 'Accepted' ? 'bg-green-100 text-green-700' :
                          prop.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {prop.status}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-[#D4AF37]">
                        {prop.investment || '—'}
                      </td>
                      <td className="p-4 text-sm text-gray-500 font-medium">
                        {new Date(prop.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <Button variant="outline" size="sm" className="rounded-lg gap-1">
                          Edit <ChevronRight size={14} />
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
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-[#0A192F] flex items-center gap-2">
                <FileText size={20} className="text-[#D4AF37]" /> New Proposal Draft
              </h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <form id="add-prop-form" onSubmit={handleAddProp} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Proposal Title *</label>
                <input required type="text" placeholder="e.g. Q4 Marketing Growth Plan" value={newProp.title} onChange={(e) => setNewProp({...newProp, title: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Select Lead *</label>
                <select required value={newProp.leadId} onChange={(e) => setNewProp({...newProp, leadId: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none">
                  <option value="">Select a lead...</option>
                  {leads.map(l => <option key={l.id} value={l.id}>{l.businessName}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Services (comma separated)</label>
                <input type="text" placeholder="SEO, Paid Ads, Social Media" value={newProp.services} onChange={(e) => setNewProp({...newProp, services: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-[#0A192F]">Investment</label>
                  <input type="text" placeholder="e.g. $2000/mo" value={newProp.investment} onChange={(e) => setNewProp({...newProp, investment: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-[#0A192F]">Duration</label>
                  <input type="text" placeholder="e.g. 6 Months" value={newProp.duration} onChange={(e) => setNewProp({...newProp, duration: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                </div>
              </div>
            </form>
            
            <div className="p-6 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
              <Button variant="ghost" onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button type="submit" form="add-prop-form" variant="primary" disabled={saving}>
                {saving ? 'Creating...' : 'Create Draft'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
