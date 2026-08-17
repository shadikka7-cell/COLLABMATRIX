/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { RoleRoute } from './components/layout/RoleRoute';
import MainLayout from './components/layout/MainLayout';
import Home from './pages/Home';
import Solutions from './pages/Solutions';
import InfluencerMarketing from './pages/InfluencerMarketing';
import ForBusinesses from './pages/ForBusinesses';
import CreatorNetwork from './pages/CreatorNetwork';
import CreatorNetworkProfile from './pages/CreatorNetworkProfile';
import HowItWorks from './pages/HowItWorks';
import About from './pages/About';
import Contact from './pages/Contact';
import GrowthAudit from './pages/GrowthAudit';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import BusinessDashboard from './pages/BusinessDashboard';
import CreatorDashboard from './pages/CreatorDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminClients from './pages/admin/AdminClients';
import AdminClientDetails from './pages/admin/AdminClientDetails';
import AdminCreators from './pages/admin/AdminCreators';
import AdminCreatorNetwork from './pages/admin/creators/AdminCreatorNetwork';
import AdminCreatorDetails from './pages/admin/AdminCreatorDetails';
import AdminPendingCreators from './pages/admin/AdminPendingCreators';
import AdminActivity from './pages/admin/AdminActivity';
import AdminSettings from './pages/admin/AdminSettings';
import AdminProfile from './pages/admin/AdminProfile';
import AdminCrmDashboard from './pages/admin/crm/AdminCrmDashboard';
import AdminCrmLeads from './pages/admin/crm/AdminCrmLeads';
import AdminCrmPipeline from './pages/admin/crm/AdminCrmPipeline';
import AdminCrmLeadDetails from './pages/admin/crm/AdminCrmLeadDetails';
import AdminCrmTasks from './pages/admin/crm/AdminCrmTasks';
import AdminCrmAudits from './pages/admin/crm/AdminCrmAudits';
import AdminCrmProposals from './pages/admin/crm/AdminCrmProposals';
import BusinessOnboarding from './pages/BusinessOnboarding';
import CreatorOnboarding from './pages/CreatorOnboarding';
import CreatorProfileEdit from './pages/creator/CreatorProfileEdit';
import CreatorRates from './pages/creator/CreatorRates';
import CreatorPortfolioPage from './pages/creator/CreatorPortfolioPage';
import SelectRole from './pages/SelectRole';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="solutions" element={<Solutions />} />
            <Route path="influencer-marketing" element={<InfluencerMarketing />} />
            <Route path="for-businesses" element={<ForBusinesses />} />
            <Route path="creator-network" element={<CreatorNetwork />} />
            <Route path="creator-network/:creatorId" element={<CreatorNetworkProfile />} />
            <Route path="how-it-works" element={<HowItWorks />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="growth-audit" element={<GrowthAudit />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
          </Route>
          
          <Route path="/select-role" element={<ProtectedRoute><SelectRole /></ProtectedRoute>} />
          
          {/* Legacy generic dashboard redirecting or keeping for now */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

          {/* Business Routes */}
          <Route path="/business/onboarding" element={<RoleRoute allowedRoles={['business']}><BusinessOnboarding /></RoleRoute>} />
          <Route path="/business" element={<RoleRoute allowedRoles={['business']}><BusinessDashboard /></RoleRoute>} />
          
          {/* Creator Routes */}
          <Route path="/creator/onboarding" element={<RoleRoute allowedRoles={['creator']}><CreatorOnboarding /></RoleRoute>} />
          <Route path="/creator" element={<RoleRoute allowedRoles={['creator']}><CreatorDashboard /></RoleRoute>} />
          <Route path="/creator/profile" element={<RoleRoute allowedRoles={['creator']}><CreatorProfileEdit /></RoleRoute>} />
          <Route path="/creator/portfolio" element={<RoleRoute allowedRoles={['creator']}><CreatorPortfolioPage /></RoleRoute>} />
          <Route path="/creator/rates" element={<RoleRoute allowedRoles={['creator']}><CreatorRates /></RoleRoute>} />

          {/* Admin Routes */}
          <Route path="/admin" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminDashboard /></RoleRoute>} />
          <Route path="/admin/users" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminUsers /></RoleRoute>} />
          <Route path="/admin/clients" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminClients /></RoleRoute>} />
          <Route path="/admin/clients/:clientId" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminClientDetails /></RoleRoute>} />
          <Route path="/admin/creators" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminCreators /></RoleRoute>} />
          <Route path="/admin/creators/:creatorId" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminCreatorDetails /></RoleRoute>} />
          <Route path="/admin/creators/pending" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminPendingCreators /></RoleRoute>} />
          <Route path="/admin/creator-network" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminCreatorNetwork /></RoleRoute>} />
          <Route path="/admin/activity" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminActivity /></RoleRoute>} />
          <Route path="/admin/settings" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminSettings /></RoleRoute>} />
          <Route path="/admin/profile" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminProfile /></RoleRoute>} />

          {/* CRM Routes */}
          <Route path="/admin/crm" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminCrmDashboard /></RoleRoute>} />
          <Route path="/admin/crm/leads" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminCrmLeads /></RoleRoute>} />
          <Route path="/admin/crm/pipeline" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminCrmPipeline /></RoleRoute>} />
          <Route path="/admin/crm/leads/:leadId" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminCrmLeadDetails /></RoleRoute>} />
          <Route path="/admin/crm/tasks" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminCrmTasks /></RoleRoute>} />
          <Route path="/admin/crm/audits" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminCrmAudits /></RoleRoute>} />
          <Route path="/admin/crm/proposals" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminCrmProposals /></RoleRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
