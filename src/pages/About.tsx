import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export default function About() {
  return (
    <div className="pt-24 pb-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-[#0A192F] mb-6">About COLLABMATRIX</h1>
        <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
          COLLABMATRIX was created to bridge the gap between businesses that need growth and creators who have the power to influence modern audiences.
        </p>
        <p className="text-xl text-gray-600 mb-16 max-w-3xl mx-auto leading-relaxed">
          Instead of selling isolated marketing services, COLLABMATRIX builds integrated growth strategies combining creators, digital marketing, search and AI.
        </p>
        
        <div className="bg-[#0A192F] rounded-3xl p-12 mb-16 text-white text-center">
          <h2 className="text-3xl font-bold mb-6">STARTING IN BANGALORE. BUILT TO SCALE.</h2>
          <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
            Our initial focus areas include Indiranagar, Koramangala, HSR Layout, BTM, Jayanagar, JP Nagar, Whitefield, Marathahalli, Electronic City, and Hebbal.
          </p>
          <Link to="/contact">
            <Button variant="secondary" size="lg">WORK WITH US</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
