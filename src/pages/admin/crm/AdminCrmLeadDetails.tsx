import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../../../components/layout/AdminLayout';
import { getLead, getCRMActivities, updateLead, convertLeadToClient, createCRMActivity, checkDuplicateClient } from '../../../lib/services/crmService';
import { Lead, CRMActivity } from '../../../types/crm';
import { useAuth } from '../../../context/AuthContext';
import { Building2, ArrowLeft, Mail, Phone, MapPin, Target, ChevronRight, Activity, DollarSign, CheckCircle, XCircle, Clock, Video } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export default function AdminCrmLeadDetails() {
  const { leadId } = useParams<{ leadId: string }>();
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  
  const [lead, setLead] = useState<Lead | null>(null);
  const [activities, setActivities] = useState<CRMActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Note Form
  const [noteContent, setNoteContent] = useState('');
  const [activityType, setActivityType] = useState('note_added');
  
  // Edit Form
  const [showEditModal, setShowEditModal] = useState(false);
  const [editLead, setEditLead] = useState<Lead | null>(null);

  useEffect(() => {
    loadData();
  }, [leadId]);

  async function loadData() {
    if (!leadId) return;
    try {
      const [leadData, actsData] = await Promise.all([
        getLead(leadId),
        getCRMActivities(leadId)
      ]);
      setLead(leadData);
      setActivities(actsData);
    } catch (error) {
      console.error("Error loading lead details", error);
    } finally {
      setLoading(false);
    }
  }

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile || !leadId || !noteContent.trim()) return;
    setSaving(true);
    
    let title = 'Note Added';
    if (activityType === 'call_logged') title = 'Call Logged';
    if (activityType === 'meeting_logged') title = 'Meeting Logged';

    try {
      await createCRMActivity({
        leadId,
        actorId: userProfile.uid,
        type: activityType as any,
        title,
        description: noteContent.trim()
      });
      setNoteContent('');
      await loadData();
    } catch (error) {
      alert("Failed to log activity");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadId || !editLead || !userProfile) return;
    setSaving(true);
    try {
      await updateLead(leadId, editLead, userProfile.uid);
      await loadData();
      setShowEditModal(false);
    } catch (error) {
      alert("Failed to update lead");
    } finally {
      setSaving(false);
    }
  };

  const handleConvert = async () => {
    if (!leadId || !userProfile || !lead) return;
    
    setSaving(true);
    try {
      let existingId: string | undefined = undefined;
      
      const duplicate = await checkDuplicateClient(lead);
      if (duplicate) {
        const useExisting = window.confirm(`Potential existing client found: ${duplicate.businessName}.\n\nClick OK to Use Existing Client, or Cancel to Continue as New Client.`);
        if (useExisting) {
          existingId = duplicate.userId;
        }
      } else {
        const confirmNew = window.confirm("Are you sure you want to convert this lead to a Client? This will create a Business Profile and User Account.");
        if (!confirmNew) {
          setSaving(false);
          return;
        }
      }

      const newClientId = await convertLeadToClient(leadId, userProfile.uid, existingId);
      navigate(`/admin/clients/${newClientId}`);
    } catch (error) {
      console.error(error);
      alert("Failed to convert lead.");
      setSaving(false);
    }
  };

  const handleMarkLost = async () => {
    if (!leadId || !userProfile) return;
    const reason = window.prompt("Reason for losing this lead (Budget, Competitor, Not Interested, etc.):");
    if (reason !== null) {
      setSaving(true);
      try {
        await updateLead(leadId, { status: 'Lost', lostReason: reason }, userProfile.uid);
        await createCRMActivity({
          leadId,
          actorId: userProfile.uid,
          type: 'lead_lost',
          title: 'Lead Lost',
          description: `Lead marked as lost. Reason: ${reason || 'Not provided'}`
        });
        await loadData();
      } catch (error) {
        alert("Failed to mark lost");
      } finally {
        setSaving(false);
      }
    }
  };

  const handleReopen = async () => {
    if (!leadId || !userProfile) return;
    if (window.confirm("Are you sure you want to reopen this lead?")) {
      setSaving(true);
      try {
        await updateLead(leadId, { status: 'New', lostReason: '' }, userProfile.uid);
        await createCRMActivity({
          leadId,
          actorId: userProfile.uid,
          type: 'stage_changed',
          title: 'Lead Reopened',
          description: 'Lead was reopened and moved back to New.'
        });
        await loadData();
      } catch (error) {
        alert("Failed to reopen");
      } finally {
        setSaving(false);
      }
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-8 text-center text-gray-400 font-medium animate-pulse">Loading Lead Profile...</div>
      </AdminLayout>
    );
  }

  if (!lead) {
    return (
      <AdminLayout>
        <div className="p-8 text-center text-gray-400 font-medium">Lead not found.</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <Link to="/admin/crm/leads" className="inline-flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-[#0A192F] transition-colors">
          <ArrowLeft size={16} /> Back to Leads
        </Link>

        {/* Header Header */}
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8 flex flex-col md:flex-row gap-8 justify-between items-start md:items-center">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Building2 size={32} />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-extrabold text-[#0A192F] tracking-tight">{lead.businessName}</h1>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${
                  lead.status === 'Won' ? 'bg-green-100 text-green-700' :
                  lead.status === 'Lost' ? 'bg-red-100 text-red-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {lead.status}
                </span>
              </div>
              <p className="text-gray-500 font-medium flex items-center gap-2">
                {lead.contactName} <span className="w-1 h-1 rounded-full bg-gray-300"></span> {lead.businessType}
                <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                Lead Age: {Math.max(0, Math.floor((Date.now() - lead.createdAt) / (1000 * 60 * 60 * 24)))} days
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto flex-wrap">
            {lead.status === 'Won' ? (
              <div className="flex gap-3">
                <div className="px-6 py-3 bg-green-50 text-green-700 rounded-xl font-bold flex items-center gap-2">
                  <CheckCircle size={20} /> Converted to Client
                </div>
                <Link to="/admin/clients" className="px-6 py-3 bg-[#0A192F] text-white rounded-xl font-bold hover:bg-[#0A192F]/90 transition-colors">
                  Start Client Onboarding
                </Link>
              </div>
            ) : lead.status === 'Lost' ? (
              <div className="flex gap-3">
                <div className="px-6 py-3 bg-red-50 text-red-700 rounded-xl font-bold flex items-center gap-2">
                  <XCircle size={20} /> Lead Lost
                </div>
                <Button variant="outline" className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50" onClick={handleReopen} disabled={saving}>
                  Reopen Lead
                </Button>
              </div>
            ) : (
              <>
                <Button variant="outline" className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50" onClick={() => { setEditLead(lead); setShowEditModal(true); }} disabled={saving}>
                  Edit Lead
                </Button>
                <Button variant="outline" className="rounded-xl border-red-200 text-red-600 hover:bg-red-50" onClick={handleMarkLost} disabled={saving}>
                  Mark as Lost
                </Button>
                <Button variant="primary" className="rounded-xl gap-2" onClick={handleConvert} disabled={saving}>
                  <CheckCircle size={18} /> Convert to Client
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column: Details */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 space-y-6">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50 pb-4">Contact Info</h3>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center shrink-0">
                    <Phone size={14} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Phone</p>
                    <p className="text-sm font-bold text-[#0A192F]">{lead.phone}</p>
                  </div>
                </div>

                {lead.email && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center shrink-0">
                      <Mail size={14} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Email</p>
                      <p className="text-sm font-bold text-[#0A192F]">{lead.email}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center shrink-0">
                    <MapPin size={14} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Location</p>
                    <p className="text-sm font-bold text-[#0A192F]">{lead.location}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 space-y-6">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50 pb-4">Sales Info</h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Estimated Budget</p>
                  <p className="text-sm font-bold text-[#0A192F] flex items-center gap-1">
                    <DollarSign size={14} className="text-[#D4AF37]" /> {lead.estimatedBudget || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Source</p>
                  <p className="text-sm font-bold text-[#0A192F]">{lead.source}</p>
                </div>
                {lead.marketingObjective && (
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Objective</p>
                    <p className="text-sm font-medium text-gray-600">{lead.marketingObjective}</p>
                  </div>
                )}
                {lead.notes && (
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Initial Notes</p>
                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">{lead.notes}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Timeline & Notes */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Add Note / Log Activity */}
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6">
              <form onSubmit={handleAddNote}>
                <div className="flex gap-4 mb-4 border-b border-gray-100 pb-2">
                  <button type="button" onClick={() => setActivityType('note_added')} className={`text-sm font-bold pb-2 border-b-2 transition-colors ${activityType === 'note_added' ? 'border-[#0A192F] text-[#0A192F]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>Note</button>
                  <button type="button" onClick={() => setActivityType('call_logged')} className={`text-sm font-bold pb-2 border-b-2 transition-colors flex items-center gap-1 ${activityType === 'call_logged' ? 'border-[#0A192F] text-[#0A192F]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}><Phone size={14}/> Call</button>
                  <button type="button" onClick={() => setActivityType('meeting_logged')} className={`text-sm font-bold pb-2 border-b-2 transition-colors flex items-center gap-1 ${activityType === 'meeting_logged' ? 'border-[#0A192F] text-[#0A192F]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}><Video size={14}/> Meeting</button>
                </div>
                <textarea 
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder={
                    activityType === 'note_added' ? "Add a general note..." :
                    activityType === 'call_logged' ? "Log call details, outcomes, and next steps..." :
                    "Log meeting minutes, participants, and decisions..."
                  }
                  className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none custom-scrollbar mb-3"
                  rows={3}
                  required
                />
                <div className="flex justify-end">
                  <Button type="submit" variant="primary" size="sm" className="rounded-lg" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Activity'}
                  </Button>
                </div>
              </form>
            </div>

            {/* Timeline */}
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0A192F] uppercase tracking-widest flex items-center gap-2">
                  <Activity size={16} className="text-[#D4AF37]" /> Activity Timeline
                </h3>
              </div>
              <div className="p-6">
                {activities.length === 0 ? (
                  <div className="text-center text-gray-400 py-8">No activities recorded yet.</div>
                ) : (
                  <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[19px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
                    {activities.map((act) => (
                      <div key={act.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                        {/* Icon */}
                        <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-blue-50 text-blue-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                          {act.type === 'call_logged' ? <Phone size={16} /> :
                           act.type === 'meeting_logged' ? <Video size={16} /> :
                           act.type === 'stage_changed' ? <ChevronRight size={16} /> :
                           act.type === 'lead_lost' ? <XCircle size={16} className="text-red-500" /> :
                           <Activity size={16} />}
                        </div>
                        {/* Card */}
                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{new Date(act.createdAt).toLocaleString()}</span>
                          </div>
                          <h4 className="text-sm font-bold text-[#0A192F] mb-1">{act.title}</h4>
                          <p className="text-sm text-gray-600">{act.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      {showEditModal && editLead && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-[#0A192F]">Edit Lead</h2>
              <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              <form id="edit-lead-form" onSubmit={handleSaveEdit} className="space-y-8">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Business Name *</label>
                    <input required type="text" value={editLead.businessName} onChange={(e) => setEditLead({...editLead, businessName: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Contact Name *</label>
                    <input required type="text" value={editLead.contactName} onChange={(e) => setEditLead({...editLead, contactName: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Phone *</label>
                    <input required type="text" value={editLead.phone} onChange={(e) => setEditLead({...editLead, phone: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Email</label>
                    <input type="email" value={editLead.email || ''} onChange={(e) => setEditLead({...editLead, email: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Estimated Budget</label>
                    <input type="text" value={editLead.estimatedBudget || ''} onChange={(e) => setEditLead({...editLead, estimatedBudget: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-[#0A192F]">Location</label>
                    <input type="text" value={editLead.location} onChange={(e) => setEditLead({...editLead, location: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-bold text-[#0A192F]">Initial Notes</label>
                    <textarea rows={3} value={editLead.notes || ''} onChange={(e) => setEditLead({...editLead, notes: e.target.value})} className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none custom-scrollbar" />
                  </div>
                </div>
              </form>
            </div>
            
            <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-3 shrink-0">
              <Button variant="ghost" onClick={() => setShowEditModal(false)}>Cancel</Button>
              <Button type="submit" form="edit-lead-form" variant="primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
