import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { getDashboardStats, getActivityLogs } from '../../lib/services/adminService';
import { ActivityLog } from '../../types/admin';
import { Users, Building2, UserCircle, ShieldAlert, CheckCircle, XCircle, Activity, Plus, User } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export default function AdminDashboard() {
  const { userProfile } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [dashboardStats, recentLogs] = await Promise.all([
          getDashboardStats(),
          getActivityLogs(5)
        ]);
        setStats(dashboardStats);
        setLogs(recentLogs);
      } catch (error) {
        console.error("Error loading dashboard", error);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const statCards = stats ? [
    { label: 'TOTAL USERS', value: stats.totalUsers, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
    { label: 'BUSINESS CLIENTS', value: stats.businessClients, icon: Building2, color: 'text-indigo-500', bg: 'bg-indigo-50' },
    { label: 'CREATORS', value: stats.totalCreators, icon: UserCircle, color: 'text-purple-500', bg: 'bg-purple-50' },
    { label: 'PENDING VERIFICATIONS', value: stats.pendingVerifications, icon: ShieldAlert, color: 'text-yellow-500', bg: 'bg-yellow-50' },
    { label: 'ACTIVE ACCOUNTS', value: stats.activeAccounts, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { label: 'SUSPENDED', value: stats.suspendedAccounts, icon: XCircle, color: 'text-red-500', bg: 'bg-red-50' },
  ] : [];

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0A192F]">Good morning, {userProfile?.displayName || 'Admin'}</h1>
          <p className="text-gray-500 font-medium mt-1">Here's what's happening across COLLABMATRIX.</p>
        </div>

        {/* Quick Actions */}
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex flex-wrap gap-4 items-center">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest w-full md:w-auto md:mr-4">Quick Actions</h2>
          <Link to="/admin/clients">
            <Button size="sm" variant="outline" className="gap-2 rounded-xl">
              <Plus size={16} /> Add Client
            </Button>
          </Link>
          <Link to="/admin/creators">
            <Button size="sm" variant="outline" className="gap-2 rounded-xl">
              <Plus size={16} /> Add Creator
            </Button>
          </Link>
          <Link to="/admin/creators/pending">
            <Button size="sm" variant="outline" className="gap-2 rounded-xl border-yellow-200 text-yellow-700 hover:bg-yellow-50">
              <ShieldAlert size={16} /> Review Creators
            </Button>
          </Link>
          <Link to="/admin/users">
            <Button size="sm" variant="ghost" className="gap-2 rounded-xl">
              <Users size={16} /> View Users
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-100 rounded-[2rem] animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {statCards.map((stat, i) => (
              <div key={i} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
                  <p className="text-3xl font-extrabold text-[#0A192F]">{stat.value}</p>
                </div>
                <div className={`w-14 h-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                  <stat.icon size={28} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Recent Activity */}
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-50 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0A192F] flex items-center gap-2">
              <Activity size={20} className="text-[#D4AF37]" /> Recent Activity
            </h2>
            <Link to="/admin/activity" className="text-sm font-bold text-[#D4AF37] hover:text-[#C5A028]">View All</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {loading ? (
              <div className="p-8 text-center text-gray-400">Loading activity...</div>
            ) : logs.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Activity size={24} />
                </div>
                <p className="text-gray-500 font-medium">No recent administrative activity.</p>
              </div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="p-6 flex items-start gap-4 hover:bg-gray-50/50 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center shrink-0">
                    <User size={18} />
                  </div>
                  <div>
                    <p className="text-sm text-[#0A192F] font-medium">{log.description}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 font-semibold">
                      <span className="capitalize">{log.actorRole}</span>
                      <span>•</span>
                      <span>{new Date(log.createdAt).toLocaleString()}</span>
                    </div>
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
