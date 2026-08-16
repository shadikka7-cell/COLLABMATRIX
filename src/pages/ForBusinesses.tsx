import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export default function ForBusinesses() {
  return (
    <div className="pt-24 pb-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-[#0A192F] mb-6">For Businesses</h1>
        <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
          Tailored growth solutions for restaurants, local businesses, and emerging brands.
        </p>
        
        <div className="bg-gray-50 rounded-3xl p-12 border border-gray-100 mb-16">
          <h2 className="text-2xl font-bold text-[#D4AF37] mb-4 uppercase tracking-widest">More Details Coming Soon</h2>
          <p className="text-gray-600 mb-8">Detailed business offerings are being prepared.</p>
          <Link to="/growth-audit">
            <Button size="lg">GET FREE GROWTH AUDIT</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
