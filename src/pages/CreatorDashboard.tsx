import React from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { LayoutDashboard, Briefcase, DollarSign, BarChart3, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { name: 'Overview', icon: LayoutDashboard, path: '/creator' },
  { name: 'Campaigns', icon: Briefcase, path: '/creator/campaigns' },
  { name: 'Earnings', icon: DollarSign, path: '/creator/earnings' },
  { name: 'Analytics', icon: BarChart3, path: '/creator/analytics' },
  { name: 'Settings', icon: Settings, path: '/creator/settings' },
];

export default function CreatorDashboard() {
  const { userProfile } = useAuth();

  return (
    <DashboardLayout navItems={navItems} title="Creator Dashboard">
      <div className="max-w-6xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-[#0A192F]">Welcome back, {userProfile?.displayName}</h1>
        <p className="text-gray-600">This is the foundation of your Creator Dashboard. Features for finding campaigns, tracking performance, and managing payments will be available soon.</p>
        
        {userProfile?.status === 'pending_verification' && (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-xl mt-4">
            <p className="font-medium">Verification Pending</p>
            <p className="text-sm mt-1">Your account is currently under review by our team. You will be notified once verified and eligible for paid campaigns.</p>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-gray-500 text-sm font-medium mb-1">Active Collaborations</h3>
            <p className="text-3xl font-bold text-[#0A192F]">0</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-gray-500 text-sm font-medium mb-1">Pending Invitations</h3>
            <p className="text-3xl font-bold text-[#0A192F]">0</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-gray-500 text-sm font-medium mb-1">Total Earnings</h3>
            <p className="text-3xl font-bold text-[#0A192F]">₹0</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
