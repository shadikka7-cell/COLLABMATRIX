import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { role, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      navigate('/login', { replace: true });
      return;
    }

    if (role === 'business') {
      navigate('/business', { replace: true });
    } else if (role === 'creator') {
      navigate('/creator', { replace: true });
    } else if (role === 'admin' || role === 'super_admin') {
      navigate('/admin', { replace: true });
    } else {
      // Fallback or unknown role
      navigate('/', { replace: true });
    }
  }, [role, isAuthenticated, loading, navigate]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-gray-50">
      <div className="w-8 h-8 border-4 border-[#0A192F] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
}
