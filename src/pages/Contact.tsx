import React, { useState } from 'react';
import { Button } from '../components/ui/Button';

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="pt-24 pb-32 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-[#0A192F] mb-6">Contact Us</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Ready to grow your business? Get in touch with our team in Bangalore, Karnataka.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-12 max-w-6xl mx-auto">
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
              <h3 className="text-xl font-bold text-[#0A192F] mb-4">Location</h3>
              <p className="text-gray-600">Bangalore, Karnataka<br/>India</p>
            </div>
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
              <h3 className="text-xl font-bold text-[#0A192F] mb-4">Email</h3>
              <p className="text-gray-600">hello@collabmatrix.example</p>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white p-8 md:p-12 rounded-3xl border border-gray-100 shadow-sm">
              {submitted ? (
                <div className="text-center py-12">
                  <h3 className="text-2xl font-bold text-[#0A192F] mb-4">Message Sent</h3>
                  <p className="text-gray-600 mb-8">Thank you for reaching out. We will get back to you shortly.</p>
                  <Button onClick={() => setSubmitted(false)} variant="outline">Send Another Message</Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Name</label>
                      <input required type="text" className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Business Name</label>
                      <input required type="text" className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Email</label>
                      <input required type="email" className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Phone</label>
                      <input required type="tel" className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Business Type</label>
                      <input type="text" className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Location</label>
                      <input type="text" className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Message</label>
                    <textarea required rows={4} className="w-full p-4 rounded-lg border border-gray-200 focus:border-[#0A192F] focus:ring-1 focus:ring-[#0A192F] outline-none transition-all resize-none"></textarea>
                  </div>
                  
                  <Button type="submit" size="lg" className="w-full h-14 text-lg mt-4">
                    START YOUR GROWTH JOURNEY
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
