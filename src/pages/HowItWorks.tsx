import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export default function HowItWorks() {
  return (
    <div className="pt-24 pb-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-[#0A192F] mb-6">How It Works</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            A simple, integrated process to drive business growth.
          </p>
        </div>
        
        <div className="max-w-4xl mx-auto">
          <div className="space-y-12 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-300 before:to-transparent">
            {[
              { num: '01', title: 'TELL US YOUR GOAL' },
              { num: '02', title: 'GET YOUR GROWTH STRATEGY' },
              { num: '03', title: 'CONNECT WITH THE RIGHT CREATORS' },
              { num: '04', title: 'AMPLIFY THROUGH DIGITAL + AI' },
              { num: '05', title: 'MEASURE AND GROW' },
            ].map((step, i) => (
              <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-gray-200 text-gray-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 font-bold">
                  {step.num}
                </div>
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <h3 className="font-bold text-[#0A192F] text-lg">{step.title}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="text-center mt-20">
          <Link to="/growth-audit">
            <Button size="lg">START YOUR JOURNEY</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
