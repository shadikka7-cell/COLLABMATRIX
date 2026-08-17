import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../../components/layout/AdminLayout';
import { getLeads, createLead } from '../../../lib/services/crmService';
import { Lead } from '../../../types/crm';
import { useAuth } from '../../../context/AuthContext';
import { Search, Plus, X, Phone, Mail, Building2, ChevronRight, AlertCircle } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

const BUSINESS_TYPES = [
  'SME', 'Restaurant', 'Café', 'Retail', 'Cooperative', 'D2C Brand', 
  'Professional Service', 'Education', 'Real Estate', 'Automobile', 
  'Healthcare', 'Fitness', 'Technology', 'Other'
];

const LEAD_SOURCES = [
  'Website', 'Growth Audit', 'Instagram', 'Facebook', 'LinkedIn', 
  'WhatsApp', 'Google', 'Referral', 'Cold Outreach', 'Creator Referral', 
  'Event', 'Walk-in', 'Existing Network', 'Other'
];

export default function AdminCrmLeads() {
  const { userProfile } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [newLead, setNewLead] = useState({
    businessName: '',
    contactName: '',
    phone: '',
    whatsapp: '',
    email: '',
    website: '',
    instagram: '',
    facebook: '',
    businessType: '',
    location: '',
    source: '',
    marketingObjective: '',
    estimatedBudget: '',
    priority: 'Medium' as 'Low' | 'Medium' | 'High' | 'Urgent',
    notes: ''
  });

  const [sortOption, setSortOption] = useState('newest');

  useEffect(() => {
    loadLeads();
  }, []);

  async function loadLeads() {
    try {
      const data = await getLeads();
      setLeads(data);
    } catch (error) {
      console.error("Error loading leads", error);
    } finally {
      setLoading(false);
    }
  }

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    setSaving(true);
    try {
      await createLead({
        ...newLead,
        status: 'New',
        assignedTo: userProfile.uid
      }, userProfile.uid);
      await loadLeads();
      setShowAddModal(false);
      setNewLead({
        businessName: '', contactName: '', phone: '', whatsapp: '', email: '',
        website: '', instagram: '', facebook: '', businessType: '', location: '',
        source: '', marketingObjective: '', estimatedBudget: '', priority: 'Medium', notes: ''
      });
    } catch (error) {
      console.error("Error adding lead", error);
      alert("Failed to add lead");
    } finally {
      setSaving(false);
    }
  };

  let filteredLeads = leads.filter(lead => {
    const matchesSearch = (lead.businessName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
                          (lead.contactName?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter ? lead.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  filteredLeads = filteredLeads.sort((a, b) => {
    if (sortOption === 'newest') return b.createdAt - a.createdAt;
    if (sortOption === 'oldest') return a.createdAt - b.createdAt;
    if (sortOption === 'name') return (a.businessName || '').localeCompare(b.businessName || '');
    if (sortOption === 'priority') {
      const p = { 'Urgent': 4, 'High': 3, 'Medium': 2, 'Low': 1 };
      return (p[b.priority as keyof typeof p] || 0) - (p[a.priority as keyof typeof p] || 0);
    }
    return 0;
  });

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0A192F]">Leads</h1>
            <p className="text-gray-500 font-medium text-sm mt-1">Manage all prospective clients</p>
          </div>
          <Button onClick={() => setShowAddModal(true)} className="gap-2 rounded-xl">
            <Plus size={18} /> Add Lead
          </Button>
        </div>

        <div className="bg-white p-4 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by business or contact name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-12 pl-12 pr-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200"
            />
          </div>
          <div className="flex gap-4">
            <select 
              value={sortOption} 
              onChange={(e) => setSortOption(e.target.value)}
              className="h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none font-medium text-gray-700"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="priority">Priority</option>
              <option value="name">Business Name</option>
            </select>
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none font-medium text-gray-700"
            >
              <option value="">All Statuses</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Qualified">Qualified</option>
              <option value="Discovery Call">Discovery Call</option>
              <option value="Growth Audit">Growth Audit</option>
              <option value="Proposal">Proposal</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Won">Won</option>
              <option value="Lost">Lost</option>
            </select>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs uppercase tracking-widest text-gray-500 font-bold">
                  <th className="p-4 pl-6">Business</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Stage</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Created</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400 font-medium">Loading leads...</td>
                  </tr>
                ) : filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-12 text-center text-gray-500 font-medium">No leads found matching your criteria.</td>
                  </tr>
                ) : (
                  filteredLeads.map(lead => (
                    <tr key={lead.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="font-bold text-[#0A192F] flex items-center gap-2">
                          <Building2 size={16} className="text-gray-400" /> {lead.businessName}
                        </div>
                        <div className="text-sm text-gray-500">{lead.businessType} • {lead.location}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-medium text-gray-800">{lead.contactName}</div>
                        <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><Phone size={10} /> {lead.phone}</div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                          lead.status === 'Won' ? 'bg-green-100 text-green-700' :
                          lead.status === 'Lost' ? 'bg-red-100 text-red-700' :
                          lead.status === 'New' ? 'bg-blue-100 text-blue-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {lead.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 text-xs font-bold ${
                          lead.priority === 'Urgent' ? 'text-red-600' :
                          lead.priority === 'High' ? 'text-orange-500' :
                          lead.priority === 'Medium' ? 'text-blue-500' :
                          'text-gray-500'
                        }`}>
                          {(lead.priority === 'Urgent' || lead.priority === 'High') && <AlertCircle size={12} />}
                          {lead.priority}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-gray-500 font-medium">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <Link to={`/admin/crm/leads/${lead.id}`}>
                          <Button variant="outline" size="sm" className="rounded-lg gap-1">
                            View <ChevronRight size={14} />
                          </Button>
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

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-[#0A192F]">Add New Lead</h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              <form id="add-lead-form" onSubmit={handleAddLead} className="space-y-8">
                
                {/* Business Info */}
                <div>
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Business Information</h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#0A192F]">Business Name *</label>
                      <input required type="text" value={newLead.businessName} onChange={(e) => setNewLead({...newLead, businessName: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#0A192F]">Business Type *</label>
                      <select required value={newLead.businessType} onChange={(e) => setNewLead({...newLead, businessType: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none">
                        <option value="">Select Type</option>
                        {BUSINESS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#0A192F]">Location *</label>
                      <input required type="text" value={newLead.location} onChange={(e) => setNewLead({...newLead, location: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#0A192F]">Website</label>
                      <input type="url" value={newLead.website} onChange={(e) => setNewLead({...newLead, website: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                    </div>
                  </div>
                </div>

                {/* Contact Info */}
                <div>
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Contact Information</h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#0A192F]">Contact Name *</label>
                      <input required type="text" value={newLead.contactName} onChange={(e) => setNewLead({...newLead, contactName: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#0A192F]">Email</label>
                      <input type="email" value={newLead.email} onChange={(e) => setNewLead({...newLead, email: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#0A192F]">Phone *</label>
                      <input required type="text" value={newLead.phone} onChange={(e) => setNewLead({...newLead, phone: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#0A192F]">WhatsApp</label>
                      <input type="text" value={newLead.whatsapp} onChange={(e) => setNewLead({...newLead, whatsapp: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                    </div>
                  </div>
                </div>

                {/* Sales & Marketing */}
                <div>
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Sales Details</h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#0A192F]">Lead Source *</label>
                      <select required value={newLead.source} onChange={(e) => setNewLead({...newLead, source: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none">
                        <option value="">Select Source</option>
                        {LEAD_SOURCES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-[#0A192F]">Priority</label>
                      <select value={newLead.priority} onChange={(e) => setNewLead({...newLead, priority: e.target.value as any})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none">
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Urgent">Urgent</option>
                      </select>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-sm font-bold text-[#0A192F]">Estimated Monthly Budget</label>
                      <input type="text" placeholder="e.g. $1,000" value={newLead.estimatedBudget} onChange={(e) => setNewLead({...newLead, estimatedBudget: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-sm font-bold text-[#0A192F]">Initial Notes</label>
                      <textarea rows={3} value={newLead.notes} onChange={(e) => setNewLead({...newLead, notes: e.target.value})} className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none custom-scrollbar" />
                    </div>
                  </div>
                </div>

              </form>
            </div>
            
            <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-3 shrink-0">
              <Button variant="ghost" onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button type="submit" form="add-lead-form" variant="primary" disabled={saving}>
                {saving ? 'Creating...' : 'Create Lead'}
              </Button>
            </div>
          </div>
        </div>
      )}

    </AdminLayout>
  );
}
