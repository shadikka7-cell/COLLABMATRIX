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
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import BusinessOnboarding from './pages/BusinessOnboarding';
import CreatorOnboarding from './pages/CreatorOnboarding';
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

          {/* Admin Routes */}
          <Route path="/admin" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminDashboard /></RoleRoute>} />
          <Route path="/admin/users" element={<RoleRoute allowedRoles={['super_admin', 'admin']}><AdminUsers /></RoleRoute>} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
