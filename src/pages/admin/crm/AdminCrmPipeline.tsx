import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../../components/layout/AdminLayout';
import { getLeads, changeLeadStage } from '../../../lib/services/crmService';
import { Lead } from '../../../types/crm';
import { useAuth } from '../../../context/AuthContext';
import { Building2, Phone, AlertCircle, ChevronRight, GripVertical } from 'lucide-react';

const PIPELINE_STAGES = [
  'New', 'Contacted', 'Qualified', 'Discovery Call', 
  'Growth Audit', 'Proposal', 'Negotiation', 'Won', 'Lost'
];

export default function AdminCrmPipeline() {
  const { userProfile } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);

  useEffect(() => {
    loadLeads();
  }, []);

  async function loadLeads() {
    try {
      const data = await getLeads();
      setLeads(data);
    } catch (error) {
      console.error("Error loading pipeline", error);
    } finally {
      setLoading(false);
    }
  }

  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    setDraggedLeadId(leadId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = async (e: React.DragEvent, newStage: string) => {
    e.preventDefault();
    if (!draggedLeadId || !userProfile) return;

    const leadToMove = leads.find(l => l.id === draggedLeadId);
    if (!leadToMove || leadToMove.status === newStage) {
      setDraggedLeadId(null);
      return;
    }

    // Optimistic UI update
    setLeads(prev => prev.map(l => l.id === draggedLeadId ? { ...l, status: newStage as any } : l));
    
    try {
      await changeLeadStage(draggedLeadId, newStage, userProfile.uid);
    } catch (error) {
      alert("Failed to move lead. Reverting.");
      await loadLeads(); // Revert
    }
    setDraggedLeadId(null);
  };

  const handleStatusSelect = async (leadId: string, newStage: string) => {
    if (!userProfile) return;
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: newStage as any } : l));
    try {
      await changeLeadStage(leadId, newStage, userProfile.uid);
    } catch (error) {
      alert("Failed to move lead.");
      await loadLeads();
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-8 text-center text-gray-400 font-medium animate-pulse">Loading Pipeline...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="flex flex-col h-[calc(100vh-6rem)]">
        <div className="mb-6 shrink-0">
          <h1 className="text-2xl font-bold text-[#0A192F]">Sales Pipeline</h1>
          <p className="text-gray-500 font-medium text-sm mt-1">Drag and drop leads through the conversion funnel</p>
        </div>

        <div className="flex-1 overflow-x-auto pb-6 custom-scrollbar">
          <div className="flex gap-4 h-full min-w-max">
            {PIPELINE_STAGES.map(stage => {
              const stageLeads = leads.filter(l => l.status === stage);
              return (
                <div 
                  key={stage} 
                  className="w-80 flex flex-col bg-gray-100/50 rounded-2xl border border-gray-200 shrink-0"
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, stage)}
                >
                  <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gray-100 rounded-t-2xl">
                    <h3 className="font-bold text-[#0A192F] uppercase tracking-wide text-sm">{stage}</h3>
                    <span className="bg-gray-200 text-gray-600 text-xs font-bold px-2 py-1 rounded-full">
                      {stageLeads.length}
                    </span>
                  </div>
                  
                  <div className="flex-1 p-3 overflow-y-auto custom-scrollbar space-y-3">
                    {stageLeads.map(lead => (
                      <div 
                        key={lead.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, lead.id)}
                        className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow group relative"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="font-bold text-[#0A192F] text-sm flex items-center gap-2">
                            <GripVertical size={14} className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                            {lead.businessName}
                          </div>
                          <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            lead.priority === 'Urgent' ? 'bg-red-50 text-red-600' :
                            lead.priority === 'High' ? 'bg-orange-50 text-orange-500' :
                            lead.priority === 'Medium' ? 'bg-blue-50 text-blue-500' :
                            'bg-gray-50 text-gray-500'
                          }`}>
                            {(lead.priority === 'Urgent' || lead.priority === 'High') && <AlertCircle size={10} />}
                            {lead.priority}
                          </span>
                        </div>
                        
                        <div className="text-xs text-gray-500 mb-3 line-clamp-1">{lead.contactName}</div>
                        
                        <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                          <span className="text-xs font-bold text-[#D4AF37]">
                            {lead.estimatedBudget ? lead.estimatedBudget : '--'}
                          </span>
                          
                          <div className="flex items-center gap-1">
                            <select 
                              className="text-[10px] bg-gray-50 border border-gray-100 rounded px-1 py-1 lg:hidden focus:outline-none"
                              value={lead.status}
                              onChange={(e) => handleStatusSelect(lead.id, e.target.value)}
                            >
                              {PIPELINE_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <Link to={`/admin/crm/leads/${lead.id}`} className="text-gray-400 hover:text-[#0A192F]">
                              <ChevronRight size={16} />
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                    {stageLeads.length === 0 && (
                      <div className="h-24 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center text-xs font-medium text-gray-400">
                        Drop here
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
