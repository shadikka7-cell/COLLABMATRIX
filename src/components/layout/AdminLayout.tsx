import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Menu, X, Bell, LogOut, User, 
  LayoutDashboard, Users, Building2, UserCheck, 
  Activity, Shield, Settings,
  Megaphone, Target, FileText, Receipt, BarChart
} from 'lucide-react';
import { motion } from 'motion/react';

interface NavItem {
  name: string;
  icon: React.ElementType;
  path: string;
  disabled?: boolean;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout, userProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navSections: NavSection[] = [
    {
      title: 'OVERVIEW',
      items: [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
        { name: 'Users', icon: Users, path: '/admin/users' },
        { name: 'Clients', icon: Building2, path: '/admin/clients' },
        { name: 'Creators', icon: User, path: '/admin/creators' },
        { name: 'Pending Verification', icon: UserCheck, path: '/admin/creators/pending' },
        { name: 'Activity', icon: Activity, path: '/admin/activity' },
      ]
    },
    {
      title: 'OPERATIONS',
      items: [
        { name: 'CRM Dashboard', icon: Target, path: '/admin/crm' },
        { name: 'Leads', icon: Target, path: '/admin/crm/leads' },
        { name: 'Pipeline', icon: Target, path: '/admin/crm/pipeline' },
        { name: 'Tasks', icon: Activity, path: '/admin/crm/tasks' },
        { name: 'Growth Audits', icon: Activity, path: '/admin/crm/audits' },
        { name: 'Proposals', icon: FileText, path: '/admin/crm/proposals' },
        { name: 'Campaigns', icon: Megaphone, path: '/admin/campaigns', disabled: true },
        { name: 'Invoices', icon: Receipt, path: '/admin/invoices', disabled: true },
        { name: 'Analytics', icon: BarChart, path: '/admin/analytics', disabled: true },
      ]
    },
    {
      title: 'SYSTEM',
      items: [
        { name: 'Profile', icon: Shield, path: '/admin/profile' },
        { name: 'Settings', icon: Settings, path: '/admin/settings' },
      ]
    }
  ];

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans text-[#0A192F]">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/50 lg:hidden backdrop-blur-sm" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-[#0A192F] text-white transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
        <div className="flex items-center justify-between h-20 px-6 border-b border-gray-800 shrink-0">
          <span className="text-xl font-extrabold tracking-tighter text-[#D4AF37]">COLLAB<span className="text-white">MATRIX</span></span>
          <button className="lg:hidden text-gray-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
          {navSections.map((section, idx) => (
            <div key={idx} className="mb-6">
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 px-6">{section.title}</p>
              <nav className="space-y-1 px-3">
                {section.items.map((item) => (
                  item.disabled ? (
                    <div
                      key={item.name}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 opacity-60 cursor-not-allowed"
                    >
                      <div className="flex items-center gap-3">
                        <item.icon size={18} />
                        {item.name}
                      </div>
                      <span className="text-[9px] font-bold bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded uppercase tracking-wider">Soon</span>
                    </div>
                  ) : (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path)) ? 'bg-[#D4AF37] text-[#0A192F] font-bold' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                    >
                      <item.icon size={18} />
                      {item.name}
                    </Link>
                  )
                ))}
              </nav>
            </div>
          ))}
        </div>
        
        <div className="p-4 border-t border-gray-800 shrink-0">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button className="lg:hidden text-gray-500 hover:text-[#0A192F]" onClick={() => setSidebarOpen(true)}>
              <Menu size={24} />
            </button>
            <h1 className="text-xl font-bold text-[#0A192F] hidden sm:block">Admin Command Center</h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-[#0A192F]">{userProfile?.displayName || 'Admin'}</p>
                <p className="text-xs font-semibold text-gray-500 capitalize">{userProfile?.role}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#0A192F] text-white flex items-center justify-center font-bold shadow-md shadow-[#0A192F]/20">
                {userProfile?.displayName?.charAt(0).toUpperCase() || <User size={18} />}
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 bg-gray-50">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
