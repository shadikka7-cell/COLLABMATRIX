import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import { getClients, logActivity } from '../../lib/services/adminService';
import { BusinessProfile } from '../../types/auth';
import { Search, Building2, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase/config';
import { useAuth } from '../../context/AuthContext';

export default function AdminClients() {
  const { userProfile } = useAuth();
  const [clients, setClients] = useState<BusinessProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClient, setNewClient] = useState({
    businessName: '', ownerName: '', email: '', phone: '',
    businessType: '', location: '', website: '', instagram: '',
    facebook: '', googleBusinessProfile: '', targetAudience: '',
    marketingObjective: '', monthlyBudget: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadClients();
  }, []);

  async function loadClients() {
    try {
      const data = await getClients();
      setClients(data);
    } catch (error) {
      console.error("Error loading clients", error);
    } finally {
      setLoading(false);
    }
  }

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    setSaving(true);
    try {
      // Create a dummy user auth record in 'users' collection to attach the profile to?
      // Or just create a business profile without an associated login for now
      // The requirement says: "If authentication credentials are needed, do not create or expose passwords manually... Design the architecture so an invitation system can be added later."
      const clientId = 'client_' + Date.now().toString(); // placeholder ID
      
      const newProfile: BusinessProfile = {
        userId: clientId,
        ...newClient,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      
      await setDoc(doc(db, 'businessProfiles', clientId), newProfile);
      
      // We also need to create a stub user record so that 'users' table works properly?
      // "Create the required Firestore profile."
      await setDoc(doc(db, 'users', clientId), {
        uid: clientId,
        email: newClient.email,
        displayName: newClient.businessName,
        role: 'business',
        status: 'active',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        onboardingStatus: 'complete'
      });
      
      await logActivity(
        userProfile.uid, userProfile.role, 'client_created', 'business', clientId, newClient.businessName, 'Admin manually created business client'
      );
      
      setShowAddModal(false);
      setNewClient({
        businessName: '', ownerName: '', email: '', phone: '',
        businessType: '', location: '', website: '', instagram: '',
        facebook: '', googleBusinessProfile: '', targetAudience: '',
        marketingObjective: '', monthlyBudget: ''
      });
      loadClients();
    } catch (error) {
      console.error("Failed to add client", error);
      alert("Failed to add client.");
    } finally {
      setSaving(false);
    }
  };

  const filteredClients = clients.filter(client => 
    (client.businessName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
    (client.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0A192F]">Business Clients</h1>
            <p className="text-gray-500 font-medium text-sm mt-1">Manage brand and business profiles</p>
          </div>
          <Button variant="primary" className="rounded-full shadow-md shadow-[#0A192F]/10" onClick={() => setShowAddModal(true)}>
            + Add Client
          </Button>
        </div>

        <div className="bg-white p-4 rounded-[2rem] border border-gray-100 shadow-sm">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search clients..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-12 pl-12 pr-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200"
            />
          </div>
        </div>

        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs uppercase tracking-widest text-gray-500 font-bold">
                  <th className="p-4 pl-6">Business</th>
                  <th className="p-4">Owner</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Joined</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400 font-medium">Loading clients...</td>
                  </tr>
                ) : filteredClients.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-gray-500 font-medium">No business clients have been added yet.</td>
                  </tr>
                ) : (
                  filteredClients.map(client => (
                    <tr key={client.userId} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="font-bold text-[#0A192F]">{client.businessName}</div>
                        <div className="text-sm text-gray-500">{client.email}</div>
                      </td>
                      <td className="p-4 text-sm font-medium text-gray-700">
                        {client.ownerName || '—'}
                      </td>
                      <td className="p-4 text-sm font-medium text-gray-700">
                        {client.location || '—'}
                      </td>
                      <td className="p-4 text-sm text-gray-500 font-medium">
                        {new Date(client.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <Link to={`/admin/clients/${client.userId}`}>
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
      
      {/* Add Client Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-[#0A192F]">Add New Client</h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              <form id="add-client-form" onSubmit={handleAddClient} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Business Name *</label>
                    <input required type="text" value={newClient.businessName} onChange={(e) => setNewClient({...newClient, businessName: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Owner Name</label>
                    <input type="text" value={newClient.ownerName} onChange={(e) => setNewClient({...newClient, ownerName: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Email *</label>
                    <input required type="email" value={newClient.email} onChange={(e) => setNewClient({...newClient, email: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Phone</label>
                    <input type="text" value={newClient.phone} onChange={(e) => setNewClient({...newClient, phone: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Business Type</label>
                    <input type="text" value={newClient.businessType} onChange={(e) => setNewClient({...newClient, businessType: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Location</label>
                    <input type="text" value={newClient.location} onChange={(e) => setNewClient({...newClient, location: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                </div>
                
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest pt-4 border-t border-gray-100">Digital Presence</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Website</label>
                    <input type="url" value={newClient.website} onChange={(e) => setNewClient({...newClient, website: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Instagram</label>
                    <input type="text" value={newClient.instagram} onChange={(e) => setNewClient({...newClient, instagram: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Facebook</label>
                    <input type="text" value={newClient.facebook} onChange={(e) => setNewClient({...newClient, facebook: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Google Business</label>
                    <input type="text" value={newClient.googleBusinessProfile} onChange={(e) => setNewClient({...newClient, googleBusinessProfile: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                </div>
                
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest pt-4 border-t border-gray-100">Marketing Information</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-bold text-[#0A192F]">Target Audience</label>
                    <input type="text" value={newClient.targetAudience} onChange={(e) => setNewClient({...newClient, targetAudience: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Marketing Objective</label>
                    <input type="text" value={newClient.marketingObjective} onChange={(e) => setNewClient({...newClient, marketingObjective: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Monthly Budget</label>
                    <select value={newClient.monthlyBudget} onChange={(e) => setNewClient({...newClient, monthlyBudget: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none">
                      <option value="">Select Budget</option>
                      <option value="Under ₹50,000">Under ₹50,000</option>
                      <option value="₹50,000 - ₹2,00,000">₹50,000 - ₹2,00,000</option>
                      <option value="₹2,00,000+">₹2,00,000+</option>
                    </select>
                  </div>
                </div>
              </form>
            </div>
            
            <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-3 shrink-0">
              <Button variant="ghost" onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button type="submit" form="add-client-form" variant="primary" disabled={saving}>
                {saving ? 'Creating...' : 'Create Client'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
