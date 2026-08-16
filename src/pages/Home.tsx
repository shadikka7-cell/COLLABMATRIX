import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { 
  Building2, 
  UtensilsCrossed, 
  Users, 
  Store, 
  TrendingUp, 
  Share2, 
  Megaphone, 
  BarChart, 
  Search, 
  MousePointerClick, 
  Target,
  X
} from 'lucide-react';
import { motion } from 'motion/react';

const fadeInUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
  transition: { duration: 0.7, ease: "easeOut" }
};

const staggerContainer = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true, margin: "-50px" },
  transition: { staggerChildren: 0.15 }
};

export default function Home() {
  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white pt-24 pb-32">
        <div className="absolute inset-0 bg-gradient-to-br from-white via-gray-50 to-[#F0F4F8] -z-10" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center max-w-4xl mx-auto"
          >
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-[#0A192F] mb-8 leading-tight">
              TURN ATTENTION <br className="hidden md:block" />
              INTO BUSINESS <span className="text-[#D4AF37]">GROWTH.</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              COLLABMATRIX connects businesses with the right creators, digital marketing strategies, and AI-powered visibility to build reach, generate leads, and drive sustainable growth.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/growth-audit">
                <Button size="lg" className="w-full sm:w-auto shadow-xl shadow-[#0A192F]/10">GET FREE GROWTH AUDIT</Button>
              </Link>
              <Link to="/solutions">
                <Button variant="outline" size="lg" className="w-full sm:w-auto hover:bg-gray-50 border-gray-300">EXPLORE SOLUTIONS</Button>
              </Link>
            </div>
          </motion.div>

          {/* Network Visual */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 1, ease: "easeOut" }}
            className="mt-20 relative h-[300px] md:h-[400px] border border-gray-100/50 rounded-[3rem] bg-white/40 backdrop-blur-xl shadow-2xl shadow-blue-900/5 flex items-center justify-center overflow-hidden group"
          >
            <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#0A192F] via-[#0A192F] to-transparent group-hover:opacity-[0.05] transition-opacity duration-1000" />
            <div className="flex flex-wrap justify-center gap-4 md:gap-8 p-4 z-10">
              {['BUSINESS', '+', 'CREATOR', '+', 'DIGITAL', '+', 'AI', '+', 'GROWTH'].map((item, i) => (
                <motion.span 
                  key={i} 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + (i * 0.1) }}
                  className={`text-xl md:text-3xl font-extrabold tracking-tight ${item === '+' ? 'text-gray-300' : 'text-[#0A192F]'}`}
                >
                  {item}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-24 bg-[#0A192F] relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <h2 className="text-sm font-bold tracking-widest text-[#D4AF37] uppercase">Built for businesses that want to grow</h2>
          </motion.div>
          
          <motion.div 
            variants={staggerContainer}
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-2 md:grid-cols-5 gap-8 items-center justify-center text-white/80"
          >
            {[
              { icon: Building2, label: "SMEs" },
              { icon: UtensilsCrossed, label: "RESTAURANTS" },
              { icon: Users, label: "COOPERATIVES" },
              { icon: Store, label: "LOCAL BUSINESSES" },
              { icon: TrendingUp, label: "EMERGING BRANDS", span: true }
            ].map((item, i) => (
              <motion.div key={i} variants={fadeInUp} className={`flex flex-col items-center gap-4 hover:text-white transition-colors duration-300 ${item.span ? 'col-span-2 md:col-span-1' : ''}`}>
                <item.icon size={36} className="text-white/50" />
                <span className="text-sm font-bold tracking-widest text-center">{item.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div {...fadeInUp}>
              <h2 className="text-3xl md:text-5xl font-extrabold text-[#0A192F] mb-8 leading-tight tracking-tight">
                GOOD BUSINESSES DESERVE BETTER VISIBILITY.
              </h2>
              <ul className="space-y-5">
                {[
                  "Difficult to reach the right audience",
                  "Social media without measurable results",
                  "Rising advertising costs",
                  "Weak Google visibility",
                  "Difficulty finding suitable influencers",
                  "Fragmented marketing services",
                  "Lack of consistent digital presence",
                  "Limited access to growth strategy"
                ].map((problem, i) => (
                  <motion.li 
                    key={i} 
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1, duration: 0.4 }}
                    className="flex items-center gap-4"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] flex-shrink-0" />
                    <span className="text-gray-600 font-medium">{problem}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="bg-gray-50 rounded-[3rem] p-12 flex items-center justify-center border border-gray-100 h-full min-h-[400px] shadow-sm"
            >
               <div className="text-center">
                  <div className="w-20 h-20 bg-red-50 text-red-400 rounded-full flex items-center justify-center mx-auto mb-6">
                    <X className="w-8 h-8" />
                  </div>
                  <p className="text-xl font-bold text-gray-400">Fragmented Growth</p>
                  <div className="w-0.5 h-16 bg-gray-200 mx-auto my-6 rounded-full" />
                  <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-green-100">
                    <TrendingUp className="w-8 h-8" />
                  </div>
                  <p className="text-2xl font-extrabold text-[#0A192F]">Integrated Growth Strategy</p>
               </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="py-32 bg-[#FAFAFA]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeInUp} className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl md:text-5xl font-extrabold text-[#0A192F] mb-4 tracking-tight leading-tight">
              ONE GROWTH PARTNER.<br />EVERY DIGITAL CHANNEL.
            </h2>
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
          >
            {[
              { num: "01", icon: <Share2 />, title: "INFLUENCER MARKETING", desc: "Creator collaborations designed around business objectives." },
              { num: "02", icon: <Megaphone />, title: "SOCIAL MEDIA", desc: "Content and social presence designed to build attention and trust." },
              { num: "03", icon: <Search />, title: "SEO & SEM", desc: "Search visibility and paid search acquisition." },
              { num: "04", icon: <Target />, title: "AI SEARCH VISIBILITY", desc: "Improve how clearly businesses are represented across modern search and AI discovery environments." },
              { num: "05", icon: <MousePointerClick />, title: "PAID PERFORMANCE", desc: "Meta and Google advertising focused on measurable acquisition." },
              { num: "06", icon: <BarChart />, title: "GROWTH STRATEGY", desc: "Lead generation, conversion and business growth planning." }
            ].map((sol, i) => (
              <motion.div 
                key={i} 
                variants={fadeInUp}
                className="bg-white p-10 rounded-[2rem] border border-gray-100 hover:shadow-xl hover:border-gray-200 transition-all duration-300 group"
              >
                <div className="flex items-center justify-between mb-8">
                  <div className="text-[#D4AF37] bg-yellow-50 p-3 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                    {sol.icon}
                  </div>
                  <span className="text-sm font-extrabold text-gray-200">{sol.num}</span>
                </div>
                <h3 className="text-lg font-bold text-[#0A192F] mb-4">{sol.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed font-medium">{sol.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Influencer Section */}
      <section className="py-32 bg-white overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <motion.div {...fadeInUp}>
              <h2 className="text-4xl md:text-6xl font-extrabold text-[#0A192F] mb-8 leading-tight tracking-tight">
                THE RIGHT CREATOR.<br />
                THE RIGHT AUDIENCE.<br />
                <span className="text-[#D4AF37]">THE RIGHT CAMPAIGN.</span>
              </h2>
              <p className="text-gray-600 mb-10 text-xl leading-relaxed">
                COLLABMATRIX builds a curated creator network starting with Bangalore. 
                Initial creator network target: 10–20 selected creators.
              </p>
              <div className="flex flex-wrap gap-3 mb-10">
                {['Food', 'Lifestyle', 'Fashion', 'Beauty', 'Fitness', 'Travel', 'Automobile', 'Technology', 'Business', 'Education', 'Entertainment', 'Local Bangalore'].map((cat, i) => (
                  <span key={i} className="px-5 py-2.5 bg-gray-50 border border-gray-100 rounded-full text-sm font-semibold text-gray-700 hover:border-gray-300 transition-colors cursor-default">
                    {cat}
                  </span>
                ))}
              </div>
              <Link to="/creator-network">
                <Button size="lg" className="shadow-xl shadow-[#0A192F]/10">JOIN THE CREATOR NETWORK</Button>
              </Link>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="aspect-square rounded-full bg-gradient-to-tr from-[#0A192F] to-[#D4AF37] opacity-[0.03] blur-3xl absolute -inset-10" />
              <div className="relative border border-gray-100 bg-white/60 backdrop-blur-xl rounded-[3rem] p-10 shadow-2xl shadow-gray-200/50">
                 <div className="grid grid-cols-2 gap-6">
                    <div className="h-40 rounded-3xl bg-gray-50 border border-gray-100"></div>
                    <div className="h-56 rounded-3xl bg-gray-100 border border-gray-200 -mt-12"></div>
                    <div className="h-56 rounded-3xl bg-gray-100 border border-gray-200"></div>
                    <div className="h-40 rounded-3xl bg-gray-50 border border-gray-100 -mt-12"></div>
                 </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Growth Ecosystem Visual */}
      <section className="py-32 bg-[#0A192F] text-white overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-[#112240] via-[#0A192F] to-[#0A192F]" />
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.h2 {...fadeInUp} className="text-sm font-bold tracking-widest text-[#D4AF37] uppercase mb-20">The Growth Ecosystem</motion.h2>
          
          <motion.div 
            variants={staggerContainer}
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true }}
            className="flex flex-col md:flex-row items-center justify-center md:gap-4 gap-3 text-lg md:text-xl font-extrabold tracking-wider"
          >
            {['BUSINESS', 'STRATEGY', 'CREATORS', 'SOCIAL', 'SEARCH', 'AI', 'LEADS', 'CUSTOMERS', 'GROWTH'].map((step, i, arr) => (
              <motion.div key={i} variants={fadeInUp} className="flex flex-col md:flex-row items-center">
                <span className="px-5 py-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors backdrop-blur-sm">{step}</span>
                {i < arr.length - 1 && (
                  <>
                    <div className="h-8 w-0.5 md:hidden bg-gradient-to-b from-[#D4AF37] to-transparent my-3" />
                    <div className="hidden md:block w-8 h-0.5 bg-gradient-to-r from-[#D4AF37] to-transparent mx-3" />
                  </>
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it Works & CTA */}
      <section className="py-32 bg-white text-center">
        <motion.div {...fadeInUp} className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
           <h2 className="text-4xl md:text-5xl font-extrabold text-[#0A192F] mb-8 tracking-tight">
             DISCOVER YOUR BUSINESS GROWTH OPPORTUNITIES.
           </h2>
           <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
             Get a quick assessment of your digital presence and discover where your business can improve visibility, reach, and customer acquisition.
           </p>
           <Link to="/growth-audit">
             <Button size="lg" className="h-16 px-12 text-lg shadow-2xl shadow-[#0A192F]/20 hover:scale-105 transition-transform duration-300">GET MY FREE GROWTH AUDIT</Button>
           </Link>
        </motion.div>
      </section>
    </div>
  );
}
