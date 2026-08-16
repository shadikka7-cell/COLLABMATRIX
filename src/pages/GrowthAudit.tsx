import React, { useState } from 'react';
import { Button } from '../components/ui/Button';

export default function GrowthAudit() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full text-center bg-white p-10 rounded-2xl shadow-xl border border-gray-100">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-[#0A192F] mb-4">Request Received</h2>
          <p className="text-gray-600 mb-8">
            Your Growth Audit request has been received. Our team will review your digital presence and get back to you shortly.
          </p>
          <Button onClick={() => setSubmitted(false)} variant="outline">
            Submit Another Request
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-20 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-[#0A192F] mb-4">Business Growth Audit</h1>
          <p className="text-lg text-gray-600">
            Get a quick assessment of your digital presence and discover where your business can improve visibility.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Business Name</label>
                <input required type="text" className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Industry / Category</label>
                <input required type="text" className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Website (Optional)</label>
                <input type="url" className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Instagram Handle</label>
                <input type="text" className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Google Business Profile URL</label>
                <input type="text" className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Location (Area in Bangalore)</label>
                <input required type="text" className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Phone</label>
                <input required type="tel" className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Email</label>
                <input required type="email" className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Primary Marketing Objective</label>
              <select className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all bg-white">
                <option value="">Select an objective</option>
                <option value="awareness">Brand Awareness & Reach</option>
                <option value="leads">Lead Generation</option>
                <option value="sales">Direct Sales / Conversions</option>
                <option value="local">Local Footfall (Store/Restaurant)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Estimated Monthly Marketing Budget</label>
              <select className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all bg-white">
                <option value="">Select a range</option>
                <option value="under_15k">Under ₹15,000</option>
                <option value="15k_50k">₹15,000 - ₹50,000</option>
                <option value="50k_1l">₹50,000 - ₹1,00,000</option>
                <option value="above_1l">Above ₹1,00,000</option>
              </select>
            </div>

            <Button type="submit" size="lg" className="w-full h-14 text-lg mt-8">
              ANALYZE MY BUSINESS
            </Button>
            <p className="text-xs text-center text-gray-500 mt-4">
              * Stage 1: This is a placeholder. Actual AI analysis will be implemented in a future stage.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
