import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#0A192F] text-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          
          <div className="md:col-span-1">
            <span className="text-2xl font-bold tracking-tighter">COLLABMATRIX</span>
            <p className="mt-4 text-[#D4AF37] font-medium tracking-wider text-sm">
              CONNECT • INFLUENCE • GROW
            </p>
            <p className="mt-4 text-gray-400 text-sm">
              Business Growth Solutions
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-white">Company</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li><Link to="/about" className="hover:text-white transition-colors">About</Link></li>
              <li><Link to="/solutions" className="hover:text-white transition-colors">Solutions</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-white">Services</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li><Link to="/creator-network" className="hover:text-white transition-colors">Influencer Network</Link></li>
              <li><Link to="/for-businesses" className="hover:text-white transition-colors">For Businesses</Link></li>
              <li><Link to="/growth-audit" className="hover:text-white transition-colors">Growth Audit</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-white">Legal & Social</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
            </ul>
            <div className="mt-6 flex gap-4">
              <a href="#" className="text-gray-400 hover:text-[#D4AF37] transition-colors">Instagram</a>
              <a href="#" className="text-gray-400 hover:text-[#D4AF37] transition-colors">LinkedIn</a>
              <a href="#" className="text-gray-400 hover:text-[#D4AF37] transition-colors">YouTube</a>
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} COLLABMATRIX. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
