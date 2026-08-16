import React from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { LayoutDashboard, Megaphone, Users, Target, Receipt, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { name: 'Overview', icon: LayoutDashboard, path: '/business' },
  { name: 'Campaigns', icon: Megaphone, path: '/business/campaigns' },
  { name: 'Creators', icon: Users, path: '/business/creators' },
  { name: 'Leads', icon: Target, path: '/business/leads' },
  { name: 'Billing', icon: Receipt, path: '/business/billing' },
  { name: 'Settings', icon: Settings, path: '/business/settings' },
];

export default function BusinessDashboard() {
  const { userProfile } = useAuth();

  return (
    <DashboardLayout navItems={navItems} title="Business Dashboard">
      <div className="max-w-6xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-[#0A192F]">Welcome back, {userProfile?.displayName}</h1>
        <p className="text-gray-600">This is the foundation of your Business Dashboard. Modules for campaigns, analytics, and creator matching will be built here in subsequent stages.</p>
        
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-gray-500 text-sm font-medium mb-1">Active Campaigns</h3>
            <p className="text-3xl font-bold text-[#0A192F]">0</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-gray-500 text-sm font-medium mb-1">Creators Engaged</h3>
            <p className="text-3xl font-bold text-[#0A192F]">0</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-gray-500 text-sm font-medium mb-1">Total Leads Generated</h3>
            <p className="text-3xl font-bold text-[#0A192F]">0</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
