import React from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { User, Shield, Mail, Calendar } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export default function AdminProfile() {
  const { userProfile } = useAuth();

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0A192F]">Admin Profile</h1>
          <p className="text-gray-500 font-medium text-sm mt-1">Manage your administrative account details</p>
        </div>

        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
          <div className="flex items-start gap-8">
            <div className="w-32 h-32 rounded-full bg-[#0A192F] text-white flex items-center justify-center font-bold text-4xl shadow-xl shadow-[#0A192F]/20 shrink-0">
              {userProfile?.displayName?.charAt(0).toUpperCase() || <User size={48} />}
            </div>
            
            <div className="flex-1 space-y-6">
              <div>
                <h2 className="text-3xl font-extrabold text-[#0A192F]">{userProfile?.displayName || 'Administrator'}</h2>
                <div className="flex items-center gap-2 mt-2 text-sm font-bold text-[#D4AF37] uppercase tracking-wider">
                  <Shield size={16} />
                  {userProfile?.role.replace('_', ' ')}
                </div>
              </div>
              
              <div className="grid sm:grid-cols-2 gap-6 pt-6 border-t border-gray-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    <Mail size={14} /> Email Address
                  </div>
                  <p className="text-[#0A192F] font-medium">{userProfile?.email}</p>
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    <Calendar size={14} /> Member Since
                  </div>
                  <p className="text-[#0A192F] font-medium">
                    {userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString() : '—'}
                  </p>
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    <Shield size={14} /> Account Status
                  </div>
                  <p className="text-[#0A192F] font-medium capitalize">{userProfile?.status}</p>
                </div>
              </div>
              
              <div className="pt-6 border-t border-gray-100">
                <Button variant="outline" className="rounded-full">Edit Profile</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
