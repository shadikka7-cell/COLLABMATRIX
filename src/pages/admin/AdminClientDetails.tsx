import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import { db } from '../../lib/firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import { BusinessProfile } from '../../types/auth';
import { Building2, ArrowLeft, Mail, Phone, MapPin, Target, ChevronRight } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export default function AdminClientDetails() {
  const { clientId } = useParams<{ clientId: string }>();
  const [client, setClient] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadClient() {
      if (!clientId) return;
      try {
        const snap = await getDoc(doc(db, 'businessProfiles', clientId));
        if (snap.exists()) {
          setClient({ userId: snap.id, ...snap.data() } as BusinessProfile);
        }
      } catch (error) {
        console.error("Error loading client", error);
      } finally {
        setLoading(false);
      }
    }
    loadClient();
  }, [clientId]);

  if (loading) {
    return <AdminLayout><div className="p-8 text-center text-gray-400">Loading client details...</div></AdminLayout>;
  }

  if (!client) {
    return (
      <AdminLayout>
        <div className="p-8 text-center">
          <h2 className="text-xl font-bold text-[#0A192F]">Client not found</h2>
          <Link to="/admin/clients"><Button className="mt-4">Back to Clients</Button></Link>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <Link to="/admin/clients" className="inline-flex items-center text-sm font-bold text-gray-400 hover:text-[#0A192F] mb-4">
            <ArrowLeft size={16} className="mr-1" /> Back to Clients
          </Link>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0">
                <Building2 size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-[#0A192F]">{client.businessName}</h1>
                <p className="text-gray-500 font-medium text-sm mt-1">{client.businessType || 'Business Profile'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="rounded-full">Edit Profile</Button>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-6">Business Information</h3>
              <div className="grid sm:grid-cols-2 gap-8">
                <div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Owner Name</p>
                  <p className="text-[#0A192F] font-semibold">{client.ownerName || '—'}</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Email</p>
                  <p className="text-[#0A192F] font-semibold flex items-center gap-2">
                    <Mail size={16} className="text-gray-400" /> {client.email || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Phone</p>
                  <p className="text-[#0A192F] font-semibold flex items-center gap-2">
                    <Phone size={16} className="text-gray-400" /> {client.phone || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Location</p>
                  <p className="text-[#0A192F] font-semibold flex items-center gap-2">
                    <MapPin size={16} className="text-gray-400" /> {client.location || '—'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-6">Marketing Information</h3>
              <div className="grid sm:grid-cols-2 gap-8">
                <div className="sm:col-span-2">
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Target Audience</p>
                  <p className="text-[#0A192F] font-semibold">{client.targetAudience || '—'}</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Marketing Objective</p>
                  <p className="text-[#0A192F] font-semibold flex items-center gap-2">
                    <Target size={16} className="text-gray-400" /> {client.marketingObjective || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Monthly Budget</p>
                  <p className="text-[#0A192F] font-semibold">{client.monthlyBudget || '—'}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-100 rounded-[2rem] border border-gray-200 border-dashed p-8 text-center">
              <h3 className="text-lg font-bold text-[#0A192F] mb-2">Campaigns & Reports</h3>
              <p className="text-gray-500 font-medium">Available in a future COLLABMATRIX stage.</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Account Status</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase">Created</p>
                  <p className="text-sm font-semibold">{new Date(client.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase">Profile Completion</p>
                  <div className="mt-2 h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#D4AF37] w-[78%]"></div>
                  </div>
                  <p className="text-xs text-right mt-1 font-bold text-[#D4AF37]">78%</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Digital Presence</h3>
              <div className="space-y-3">
                {client.website ? (
                  <a href={client.website} target="_blank" rel="noreferrer" className="flex items-center justify-between text-sm font-semibold text-[#0A192F] hover:text-[#D4AF37] p-2 hover:bg-gray-50 rounded-lg">
                    Website <ChevronRight size={16} />
                  </a>
                ) : <p className="text-sm text-gray-400 px-2">No website</p>}
                
                {client.instagram ? (
                  <a href={`https://instagram.com/${client.instagram}`} target="_blank" rel="noreferrer" className="flex items-center justify-between text-sm font-semibold text-[#0A192F] hover:text-[#D4AF37] p-2 hover:bg-gray-50 rounded-lg">
                    Instagram <ChevronRight size={16} />
                  </a>
                ) : <p className="text-sm text-gray-400 px-2">No Instagram</p>}
                
                {client.facebook ? (
                  <a href={client.facebook} target="_blank" rel="noreferrer" className="flex items-center justify-between text-sm font-semibold text-[#0A192F] hover:text-[#D4AF37] p-2 hover:bg-gray-50 rounded-lg">
                    Facebook <ChevronRight size={16} />
                  </a>
                ) : <p className="text-sm text-gray-400 px-2">No Facebook</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
