import React, { useEffect, useState } from 'react';
import AdminLayout from '../../../components/layout/AdminLayout';
import { getDashboardMetrics } from '../../../lib/services/crmService';
import { CRMDashboardMetrics } from '../../../types/crm';
import { Target, Users, Phone, FileText, CheckCircle, XCircle, TrendingUp, DollarSign } from 'lucide-react';

export default function AdminCrmDashboard() {
  const [metrics, setMetrics] = useState<CRMDashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getDashboardMetrics();
        setMetrics(data);
      } catch (error) {
        console.error("Error loading CRM metrics", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const statCards = metrics ? [
    { label: 'TOTAL LEADS', value: metrics.totalLeads, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
    { label: 'NEW LEADS', value: metrics.newLeads, icon: Target, color: 'text-indigo-500', bg: 'bg-indigo-50' },
    { label: 'OPEN OPPORTUNITIES', value: metrics.openOpportunities, icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-50' },
    { label: 'DISCOVERY CALLS', value: metrics.discoveryCalls, icon: Phone, color: 'text-amber-500', bg: 'bg-amber-50' },
    { label: 'PROPOSALS SENT', value: metrics.proposalsSent, icon: FileText, color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { label: 'WON DEALS', value: metrics.wonDeals, icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50' },
    { label: 'LOST DEALS', value: metrics.lostDeals, icon: XCircle, color: 'text-red-500', bg: 'bg-red-50' },
    { label: 'CONVERSION RATE', value: `${metrics.conversionRate.toFixed(1)}%`, icon: Target, color: 'text-blue-500', bg: 'bg-blue-50' },
  ] : [];

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0A192F]">CRM Overview</h1>
          <p className="text-gray-500 font-medium mt-1">Client acquisition system metrics and pipeline status.</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-100 rounded-[2rem] animate-pulse"></div>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {statCards.map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
                    <p className="text-3xl font-extrabold text-[#0A192F]">{stat.value || 0}</p>
                  </div>
                  <div className={`w-14 h-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                    <stat.icon size={28} />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div className="bg-[#0A192F] p-8 rounded-[2rem] text-white flex flex-col justify-center">
                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">Estimated Pipeline Value</p>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center text-[#D4AF37]">
                    <DollarSign size={32} />
                  </div>
                  <p className="text-4xl sm:text-5xl font-extrabold tracking-tight">${(metrics?.pipelineValue || 0).toLocaleString()}</p>
                </div>
                <p className="text-sm text-gray-400 mt-4">Based on estimated budget of open opportunities.</p>
              </div>

              <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-center">
                 <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">Growth Audits Completed</p>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-500">
                    <TrendingUp size={32} />
                  </div>
                  <p className="text-4xl sm:text-5xl font-extrabold text-[#0A192F]">{metrics?.growthAudits || 0}</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
