import React, { useEffect, useState } from 'react';
import AdminLayout from '../../../components/layout/AdminLayout';
import { getTasks, createTask, updateTask, getLeads } from '../../../lib/services/crmService';
import { CRMTask, Lead } from '../../../types/crm';
import { useAuth } from '../../../context/AuthContext';
import { Plus, X, Calendar, CheckCircle } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export default function AdminCrmTasks() {
  const { userProfile } = useAuth();
  const [tasks, setTasks] = useState<CRMTask[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    leadId: '',
    dueDate: '',
    dueTime: '',
    priority: 'Medium' as any
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [tasksData, leadsData] = await Promise.all([
        getTasks(),
        getLeads()
      ]);
      setTasks(tasksData);
      setLeads(leadsData);
    } catch (error) {
      console.error("Error loading tasks", error);
    } finally {
      setLoading(false);
    }
  }

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    setSaving(true);
    
    try {
      await createTask({
        ...newTask,
        dueDate: new Date(newTask.dueDate).getTime(),
        assignedTo: userProfile.uid,
        status: 'Pending',
      });
      await loadData();
      setShowAddModal(false);
    } catch (error) {
      console.error(error);
      alert("Failed to create task");
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await updateTask(id, { status: 'Completed' });
      await loadData();
    } catch (error) {
      alert("Failed to update task");
    }
  };

  const pendingTasks = tasks.filter(t => t.status === 'Pending').sort((a, b) => a.dueDate - b.dueDate);
  const completedTasks = tasks.filter(t => t.status === 'Completed').sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 10);

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0A192F]">Tasks & Follow-ups</h1>
            <p className="text-gray-500 font-medium text-sm mt-1">Manage your pipeline activities and reminders</p>
          </div>
          <Button onClick={() => setShowAddModal(true)} className="gap-2 rounded-xl">
            <Plus size={18} /> New Task
          </Button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col h-[600px]">
            <div className="p-6 border-b border-gray-50 bg-gray-50/50">
              <h2 className="font-bold text-[#0A192F] uppercase tracking-widest text-sm flex items-center gap-2">
                <Calendar size={18} className="text-blue-500" /> Pending Tasks
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {loading ? (
                <div className="text-center text-gray-400">Loading...</div>
              ) : pendingTasks.length === 0 ? (
                <div className="text-center text-gray-400 py-8">No pending tasks.</div>
              ) : (
                pendingTasks.map(task => {
                  const lead = leads.find(l => l.id === task.leadId);
                  const isOverdue = task.dueDate < new Date().setHours(0,0,0,0);
                  
                  return (
                    <div key={task.id} className="p-4 rounded-2xl border border-gray-100 bg-white hover:shadow-md transition-shadow flex items-start gap-4">
                      <button onClick={() => handleComplete(task.id)} className="mt-1 w-6 h-6 rounded-full border-2 border-gray-300 hover:border-green-500 hover:text-green-500 flex items-center justify-center transition-colors text-transparent">
                        <CheckCircle size={16} />
                      </button>
                      <div className="flex-1">
                        <h4 className="font-bold text-[#0A192F] text-sm">{task.title}</h4>
                        {task.description && <p className="text-xs text-gray-500 mt-1">{task.description}</p>}
                        
                        <div className="flex flex-wrap items-center gap-3 mt-3">
                          {lead && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-600">
                              Lead: {lead.businessName}
                            </span>
                          )}
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            isOverdue ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {new Date(task.dueDate).toLocaleDateString()} {task.dueTime && `@ ${task.dueTime}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col h-[600px]">
            <div className="p-6 border-b border-gray-50 bg-gray-50/50">
              <h2 className="font-bold text-[#0A192F] uppercase tracking-widest text-sm flex items-center gap-2">
                <CheckCircle size={18} className="text-green-500" /> Recently Completed
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {loading ? (
                <div className="text-center text-gray-400">Loading...</div>
              ) : completedTasks.length === 0 ? (
                <div className="text-center text-gray-400 py-8">No completed tasks.</div>
              ) : (
                completedTasks.map(task => (
                  <div key={task.id} className="p-4 rounded-2xl border border-gray-100 bg-gray-50 opacity-70">
                    <h4 className="font-bold text-gray-500 text-sm line-through">{task.title}</h4>
                    <p className="text-xs text-gray-400 mt-2 font-medium">Completed: {new Date(task.updatedAt).toLocaleDateString()}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-[#0A192F]">New Task</h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <form id="add-task-form" onSubmit={handleAddTask} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Task Title *</label>
                <input required type="text" value={newTask.title} onChange={(e) => setNewTask({...newTask, title: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Related Lead</label>
                <select value={newTask.leadId} onChange={(e) => setNewTask({...newTask, leadId: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none">
                  <option value="">None (General Task)</option>
                  {leads.map(l => <option key={l.id} value={l.id}>{l.businessName}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-[#0A192F]">Due Date *</label>
                  <input required type="date" value={newTask.dueDate} onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-[#0A192F]">Time</label>
                  <input type="time" value={newTask.dueTime} onChange={(e) => setNewTask({...newTask, dueTime: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Notes</label>
                <textarea rows={3} value={newTask.description} onChange={(e) => setNewTask({...newTask, description: e.target.value})} className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#0A192F]/20 outline-none custom-scrollbar" />
              </div>
            </form>
            
            <div className="p-6 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
              <Button variant="ghost" onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button type="submit" form="add-task-form" variant="primary" disabled={saving}>
                {saving ? 'Saving...' : 'Create Task'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
