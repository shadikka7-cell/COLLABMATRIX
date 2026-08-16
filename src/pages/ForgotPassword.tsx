import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      await resetPassword(email);
      setMessage('Password reset instructions have been sent if the email is associated with a COLLABMATRIX account.');
    } catch (err) {
      // Don't reveal if account exists or not
      setMessage('Password reset instructions have been sent if the email is associated with a COLLABMATRIX account.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-gray-100">
        <div className="text-center mb-8">
          <div className="inline-block mb-4">
            <span className="text-xl font-bold tracking-tighter text-[#0A192F]">COLLABMATRIX</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0A192F] mb-2 uppercase tracking-wide">Reset Password</h1>
          <p className="text-gray-600">Enter your email to receive reset instructions.</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-6 text-center border border-red-100">
            {error}
          </div>
        )}

        {message && (
          <div className="bg-green-50 text-green-700 p-4 rounded-lg text-sm mb-6 text-center border border-green-100">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address</label>
            <input 
              id="email"
              required 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hello@collabmatrix.example" 
              className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" 
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full h-12 text-base mt-2">
            {loading ? 'Sending...' : 'SEND RESET LINK'}
          </Button>

          <p className="text-center text-sm text-gray-600 mt-6">
            REMEMBERED YOUR PASSWORD? <Link to="/login" className="font-medium text-[#0A192F] hover:underline">SIGN IN</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
