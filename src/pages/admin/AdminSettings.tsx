import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import { getPlatformSettings, updatePlatformSettings } from '../../lib/services/adminService';
import { PlatformSettings } from '../../types/admin';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';

export default function AdminSettings() {
  const { userProfile } = useAuth();
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const data = await getPlatformSettings();
      setSettings(data);
    } catch (error) {
      console.error("Error loading settings", error);
    } finally {
      setLoading(false);
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings || !userProfile) return;
    
    setSaving(true);
    try {
      await updatePlatformSettings(settings, userProfile.uid, userProfile.role);
      alert("Settings saved successfully.");
    } catch (error) {
      alert("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <AdminLayout><div className="p-8 text-center">Loading settings...</div></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0A192F]">Platform Settings</h1>
          <p className="text-gray-500 font-medium text-sm mt-1">Manage global configuration for COLLABMATRIX</p>
        </div>

        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Company Name</label>
                <input 
                  type="text" 
                  value={settings?.companyName || ''}
                  onChange={(e) => setSettings(s => s ? {...s, companyName: e.target.value} : null)}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Tagline</label>
                <input 
                  type="text" 
                  value={settings?.tagline || ''}
                  onChange={(e) => setSettings(s => s ? {...s, tagline: e.target.value} : null)}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Default Currency</label>
                <input 
                  type="text" 
                  value={settings?.currency || ''}
                  onChange={(e) => setSettings(s => s ? {...s, currency: e.target.value} : null)}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Timezone</label>
                <input 
                  type="text" 
                  value={settings?.timezone || ''}
                  onChange={(e) => setSettings(s => s ? {...s, timezone: e.target.value} : null)}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0A192F]">Default Country</label>
                <input 
                  type="text" 
                  value={settings?.country || ''}
                  onChange={(e) => setSettings(s => s ? {...s, country: e.target.value} : null)}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#0A192F] focus:ring-2 focus:ring-[#0A192F]/20 outline-none transition-all"
                />
              </div>
            </div>
            
            <div className="pt-6 border-t border-gray-100 flex justify-end">
              <Button type="submit" variant="primary" className="rounded-full px-8" disabled={saving}>
                {saving ? 'Saving...' : 'Save Settings'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
