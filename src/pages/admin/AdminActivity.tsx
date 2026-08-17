import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import { getActivityLogs } from '../../lib/services/adminService';
import { ActivityLog } from '../../types/admin';
import { Activity, User } from 'lucide-react';

export default function AdminActivity() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLogs();
  }, []);

  async function loadLogs() {
    try {
      const data = await getActivityLogs(100);
      setLogs(data);
    } catch (error) {
      console.error("Error loading activity logs", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0A192F]">Recent Activity</h1>
          <p className="text-gray-500 font-medium text-sm mt-1">Audit log of all administrative actions</p>
        </div>

        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="divide-y divide-gray-50">
            {loading ? (
              <div className="p-8 text-center text-gray-400 font-medium">Loading activity...</div>
            ) : logs.length === 0 ? (
              <div className="p-16 text-center">
                <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Activity size={24} />
                </div>
                <p className="text-gray-500 font-medium">No recent administrative activity.</p>
              </div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="p-6 flex items-start gap-4 hover:bg-gray-50/50 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center shrink-0 mt-1">
                    <User size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600">
                        {log.action.replace('_', ' ')}
                      </span>
                      <span className="text-sm font-medium text-gray-500">{new Date(log.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-base text-[#0A192F] font-medium">{log.description}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Target: <span className="font-semibold">{log.targetName}</span> ({log.targetType})
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
