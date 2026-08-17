import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import { getUsers, updateUserStatus } from '../../lib/services/adminService';
import { UserProfile } from '../../types/auth';
import { useAuth } from '../../context/AuthContext';
import { Search, Filter, MoreVertical, ShieldAlert, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export default function AdminUsers() {
  const { userProfile } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      console.error("Error loading users", error);
    } finally {
      setLoading(false);
    }
  }

  const handleStatusChange = async (userId: string, newStatus: string) => {
    if (!userProfile) return;
    try {
      await updateUserStatus(userId, newStatus, userProfile.uid, userProfile.role);
      await loadUsers(); // reload to reflect changes
    } catch (error) {
      alert("Failed to update user status.");
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = (user.displayName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
                          (user.email?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter ? user.role === roleFilter : true;
    const matchesStatus = statusFilter ? user.status === statusFilter : true;
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0A192F]">Users Management</h1>
            <p className="text-gray-500 font-medium text-sm mt-1">Manage all accounts across the platform</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-12 pl-12 pr-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all duration-200"
            />
          </div>
          <div className="flex gap-4">
            <select 
              value={roleFilter} 
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none font-medium text-gray-700"
            >
              <option value="">All Roles</option>
              <option value="business">Business</option>
              <option value="creator">Creator</option>
              <option value="admin">Admin</option>
            </select>
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white outline-none font-medium text-gray-700"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="pending_verification">Pending</option>
            </select>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs uppercase tracking-widest text-gray-500 font-bold">
                  <th className="p-4 pl-6">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joined</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400 font-medium">Loading users...</td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-gray-500 font-medium">No users found matching your criteria.</td>
                  </tr>
                ) : (
                  filteredUsers.map(user => (
                    <tr key={user.uid} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="font-bold text-[#0A192F]">{user.displayName || 'Unnamed User'}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </td>
                      <td className="p-4">
                        <span className="px-3 py-1 rounded-full text-xs font-bold capitalize bg-gray-100 text-gray-600">
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                          user.status === 'active' ? 'bg-green-100 text-green-700' :
                          user.status === 'suspended' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {user.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-gray-500 font-medium">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {userProfile?.uid !== user.uid && (userProfile?.role === 'super_admin' || user.role !== 'super_admin') && (
                            user.status !== 'suspended' ? (
                              <button onClick={() => handleStatusChange(user.uid, 'suspended')} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Suspend User">
                                <XCircle size={18} />
                              </button>
                            ) : (
                              <button onClick={() => handleStatusChange(user.uid, 'active')} className="p-2 text-green-500 hover:bg-green-50 rounded-lg transition-colors" title="Activate User">
                                <CheckCircle size={18} />
                              </button>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
