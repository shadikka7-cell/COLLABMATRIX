import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import { getCreators, updateCreatorVerification } from '../../lib/services/adminService';
import { CreatorProfile } from '../../types/auth';
import { useAuth } from '../../context/AuthContext';
import { Search, ShieldAlert, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export default function AdminPendingCreators() {
  const { userProfile } = useAuth();
  const [creators, setCreators] = useState<CreatorProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPendingCreators();
  }, []);

  async function loadPendingCreators() {
    setLoading(true);
    try {
      const data = await getCreators();
      setCreators(data.filter(c => c.verificationStatus === 'pending'));
    } catch (error) {
      console.error("Error loading pending creators", error);
    } finally {
      setLoading(false);
    }
  }

  const handleVerification = async (creatorId: string, status: 'verified' | 'rejected') => {
    if (!userProfile) return;
    try {
      await updateCreatorVerification(creatorId, status, userProfile.uid, userProfile.role);
      await loadPendingCreators();
    } catch (error) {
      alert("Failed to update creator verification status.");
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0A192F]">Pending Verification</h1>
          <p className="text-gray-500 font-medium text-sm mt-1">Review and approve new creator applications</p>
        </div>

        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs uppercase tracking-widest text-gray-500 font-bold">
                  <th className="p-4 pl-6">Creator</th>
                  <th className="p-4">Niche & Platform</th>
                  <th className="p-4">Followers</th>
                  <th className="p-4">Social Links</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400 font-medium">Loading pending applications...</td>
                  </tr>
                ) : creators.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-16 text-center">
                      <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <CheckCircle size={24} />
                      </div>
                      <p className="text-gray-500 font-medium">All creator applications have been reviewed.</p>
                    </td>
                  </tr>
                ) : (
                  creators.map(creator => (
                    <tr key={creator.userId} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="font-bold text-[#0A192F]">{creator.name}</div>
                        <div className="text-sm text-gray-500">{creator.email}</div>
                      </td>
                      <td className="p-4 text-sm font-medium text-gray-700 capitalize">
                        {creator.niche || '—'}
                        <div className="text-xs text-gray-500 mt-0.5">{creator.primaryPlatform || '—'}</div>
                      </td>
                      <td className="p-4 text-sm font-medium text-gray-700">
                        {creator.followers || '—'}
                      </td>
                      <td className="p-4 text-sm">
                        <div className="flex flex-col gap-1">
                          {creator.instagramUsername && (
                            <a href={`https://instagram.com/${creator.instagramUsername}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">IG: @{creator.instagramUsername}</a>
                          )}
                          {creator.youtubeChannel && (
                            <a href={creator.youtubeChannel} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">YouTube</a>
                          )}
                        </div>
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/admin/creators/${creator.userId}`}>
                            <Button variant="outline" size="sm" className="rounded-lg">View</Button>
                          </Link>
                          <Button variant="outline" size="sm" className="rounded-lg text-green-600 border-green-200 hover:bg-green-50" onClick={() => handleVerification(creator.userId, 'verified')}>
                            Approve
                          </Button>
                          <Button variant="outline" size="sm" className="rounded-lg text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleVerification(creator.userId, 'rejected')}>
                            Reject
                          </Button>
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
