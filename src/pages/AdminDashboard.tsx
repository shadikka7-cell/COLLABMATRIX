import React from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { LayoutDashboard, Users, UserCheck, ShieldAlert, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { name: 'Overview', icon: LayoutDashboard, path: '/admin' },
  { name: 'Users', icon: Users, path: '/admin/users' },
  { name: 'Verifications', icon: UserCheck, path: '/admin/verifications' },
  { name: 'System Logs', icon: ShieldAlert, path: '/admin/logs' },
  { name: 'Settings', icon: Settings, path: '/admin/settings' },
];

export default function AdminDashboard() {
  const { userProfile } = useAuth();

  return (
    <DashboardLayout navItems={navItems} title="Admin Dashboard">
      <div className="max-w-6xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-[#0A192F]">Welcome back, {userProfile?.displayName}</h1>
        <p className="text-gray-600">This is the foundation of the Admin Dashboard. System overview, user management, and platform analytics will be built here.</p>
        
        <div className="grid md:grid-cols-4 gap-6 mt-8">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-gray-500 text-sm font-medium mb-1">Total Users</h3>
            <p className="text-3xl font-bold text-[#0A192F]">0</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-gray-500 text-sm font-medium mb-1">Businesses</h3>
            <p className="text-3xl font-bold text-[#0A192F]">0</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-gray-500 text-sm font-medium mb-1">Creators</h3>
            <p className="text-3xl font-bold text-[#0A192F]">0</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-gray-500 text-sm font-medium mb-1">Pending Verifications</h3>
            <p className="text-3xl font-bold text-yellow-600">0</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
