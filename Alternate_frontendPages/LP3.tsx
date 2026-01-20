/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useRef } from 'react';
import { 
  Mic, CheckCircle, Clock, Users, Award, Shield, 
  TrendingUp, Target, Zap, ArrowRight, Sparkles, 
  BarChart3, BrainCircuit, PlayCircle, Star
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useMotionTemplate, useMotionValue } from 'framer-motion';
// Assuming WavyBackground is at this path as per your code
import { WavyBackground } from '@/components/Wavy';

// --- UTILITY COMPONENTS ---

// 1. Mouse-tracking Spotlight Card
const SpotlightCard = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <div
      className={`group relative border border-white/60 bg-white/40 overflow-hidden rounded-2xl backdrop-blur-xl transition-all hover:shadow-2xl hover:shadow-blue-500/10 ${className}`}
      onMouseMove={handleMouseMove}
    >
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition duration-300 group-hover:opacity-100"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              650px circle at ${mouseX}px ${mouseY}px,
              rgba(59, 130, 246, 0.15),
              transparent 80%
            )
          `,
        }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
};

// 2. Tabbed Feature Component
const InteractiveFeatures = () => {
  const [activeTab, setActiveTab] = useState('simulate');

  const features = {
    simulate: {
      title: "Real-time Voice Simulation",
      desc: "Our AI mocks the pressure of a real interview. It listens to your tonality, pauses, and content.",
      icon: Mic,
      stats: ["Latence < 200ms", "Natural Interruptions", "Context Aware"]
    },
    analyze: {
      title: "Deep Speech Analytics",
      desc: "Get a heat map of your filler words, confidence levels, and pace discrepancies.",
      icon: BarChart3,
      stats: ["Filler Word Counter", "Sentiment Analysis", "Pace Tracking"]
    },
    improve: {
      title: "Feedback Loop",
      desc: "Don't just fail; learn. We generate instant improved answers based on your unique experience.",
      icon: Sparkles,
      stats: ["Better Answers", "Resource Links", "Rephrase Engine"]
    }
  };

  const activeFeature = features[activeTab as keyof typeof features];

  return (
    <div className="grid lg:grid-cols-12 gap-8 items-center">
      {/* Controls */}
      <div className="lg:col-span-4 flex flex-col gap-3">
        {Object.entries(features).map(([key, data]) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`text-left p-4 rounded-xl transition-all duration-300 border flex items-center gap-4 ${
              activeTab === key 
              ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/30 scale-105' 
              : 'bg-white/40 hover:bg-white/60 text-slate-600 border-white/50 hover:border-blue-200'
            }`}
          >
            <div className={`p-2 rounded-lg ${activeTab === key ? 'bg-white/20' : 'bg-blue-50'}`}>
              <data.icon className={`w-5 h-5 ${activeTab === key ? 'text-white' : 'text-blue-600'}`} />
            </div>
            <span className="font-semibold">{key.charAt(0).toUpperCase() + key.slice(1)}</span>
          </button>
        ))}
      </div>

      {/* Display Area */}
      <div className="lg:col-span-8 h-full min-h-[400px]">
        <SpotlightCard className="h-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="p-8 md:p-12 h-full flex flex-col justify-center"
            >
              <div className="flex items-center gap-3 mb-6">
                 <div className="p-3 bg-blue-100 rounded-xl text-blue-700">
                    <activeFeature.icon size={32} />
                 </div>
                 <h3 className="text-3xl font-bold text-slate-800">{activeFeature.title}</h3>
              </div>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed max-w-xl">
                {activeFeature.desc}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {activeFeature.stats.map((stat, i) => (
                  <div key={i} className="bg-white/50 border border-blue-100 p-3 rounded-lg text-sm font-semibold text-blue-800 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-500" />
                    {stat}
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </SpotlightCard>
      </div>
    </div>
  );
};


// --- MAIN PAGE ---

const Dashboard = () => {
  const stats = [
    { value: '10k+', label: 'Interviews Aced', icon: Users },
    { value: '95%', label: 'Success Rate', icon: TrendingUp },
    { value: '24/7', label: 'AI Availability', icon: Clock }
  ];

  const benefits = [
    {
      title: "Eliminate Luck",
      desc: "Stop hoping for good questions. Prepare for the tough ones with predictive questioning.",
      icon: Target,
    },
    {
      title: "Pinpoint Weaknesses",
      desc: "Get granular data on exactly where you lose points, from tonality to technical accuracy.",
      icon: BarChart3,
    },
    {
      title: "Build Confidence",
      desc: "Repetition is the mother of skill. Practice until your elevator pitch sounds completely natural.",
      icon: Shield,
    }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden font-sans selection:bg-blue-200 selection:text-blue-900">
      
      <WavyBackground
        colors={["#A3E2FF", "#60A5FA", "#3B82F6", "#2563EB", "#1D4ED8"]}
        transparentBackground={true}
        waveWidth={60}
        blur={8}
        speed={0.002}
        waveOpacity={0.4}
        containerClassName="min-h-screen"
        className="pb-20"
      >
        
        {/* Navbar Placeholder */}
        <motion.nav 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full h-20 flex items-center justify-between px-6 max-w-7xl mx-auto z-50 relative"
        >
          <div className="font-bold text-2xl tracking-tighter text-blue-900 flex items-center gap-2">
            <BrainCircuit className="text-blue-600" /> Interview<span className="text-blue-600">AI</span>
          </div>
          <div className="flex gap-4">
            <Link to="/login" className="text-slate-600 font-medium hover:text-blue-600 transition-colors">Login</Link>
            <Link to="/signup" className="px-5 py-2 bg-slate-900 text-white rounded-full font-medium hover:bg-slate-800 transition-all text-sm">Get Started</Link>
          </div>
        </motion.nav>

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          
          {/* --- HERO SECTION --- */}
          <section className="text-center mb-32 pt-16 lg:pt-24 relative">
            
            {/* Animated Badge */}
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-white/60 backdrop-blur-md border border-blue-200/50 text-blue-700 px-4 py-1.5 rounded-full text-sm font-semibold shadow-sm mb-8 hover:bg-white transition-colors cursor-default"
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>AI-Powered Interview Mastery v2.0</span>
            </motion.div>
            
            {/* Staggered Text Reveal */}
            <motion.h1 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-5xl md:text-7xl font-bold text-slate-900 mb-6 tracking-tight leading-[1.1]"
            >
              Beat Interview Luck <br />
              <span className="relative inline-block">
                <span className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-400 opacity-20 blur-lg rounded-full"></span>
                <span className="relative text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
                  Through Mastery
                </span>
              </span>
            </motion.h1>
            
            <motion.p 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed mb-12 font-normal"
            >
              Don't leave your career to chance. Practice with realistic AI, 
              uncover your blind spots, and walk into your next interview with 
              <span className="text-slate-900 font-semibold decoration-blue-400 underline underline-offset-4 decoration-2"> unshakable confidence.</span>
            </motion.p>

            {/* Buttons */}
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20"
            >
              <Link 
                to="/voice-chat" 
                className="group relative inline-flex h-14 items-center justify-center overflow-hidden rounded-2xl bg-blue-600 px-8 font-medium text-white transition-all duration-300 hover:bg-blue-700 hover:shadow-[0_0_40px_-10px_rgba(37,99,235,0.5)] hover:-translate-y-1"
              >
                <span className="mr-2 text-lg">Start Practice Interview</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              
              <button className="h-14 px-8 rounded-2xl font-medium text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent hover:border-white/60 transition-all flex items-center backdrop-blur-sm">
                <PlayCircle className="w-6 h-6 mr-2 text-blue-500" />
                Watch Demo
              </button>
            </motion.div>

            {/* Floating Stats - Glassmorphism */}
            <motion.div 
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.6 }}
              className="grid grid-cols-3 gap-4 md:gap-12 max-w-4xl mx-auto bg-white/40 backdrop-blur-md border border-white/60 p-6 rounded-3xl shadow-xl ring-1 ring-white/50"
            >
              {stats.map((stat, index) => (
                <div key={index} className="flex flex-col items-center justify-center relative group">
                  {/* Subtle hover glow effect */}
                  <div className="absolute inset-0 bg-blue-400/0 group-hover:bg-blue-400/5 rounded-xl transition-colors duration-300" />
                  <div className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight mb-1 group-hover:scale-110 transition-transform duration-300 ease-out">{stat.value}</div>
                  <div className="text-xs md:text-sm font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                    <stat.icon className="w-4 h-4 text-blue-600" />
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </section>


          {/* --- INTERACTIVE TABS SECTION (New) --- */}
          <section className="mb-32">
            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Everything you need to prep</h2>
              <p className="text-slate-500 mt-2">Switch tabs to see how it works</p>
            </motion.div>
            
            <InteractiveFeatures />
          </section>


          {/* --- VALUE PROPOSITION (Spotlight Cards) --- */}
          <section className="mb-32">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight mb-4">Why Smart Candidates Use Us</h2>
              <p className="text-slate-600 max-w-2xl mx-auto">We use the same evaluation criteria as FAANG companies to grade your responses.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {benefits.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <SpotlightCard className="p-8 h-full flex flex-col items-start">
                    <div className="w-14 h-14 bg-blue-50/80 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 border border-blue-100">
                      <item.icon className="w-7 h-7 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                    <p className="text-slate-600 leading-relaxed text-sm">
                      {item.desc}
                    </p>
                  </SpotlightCard>
                </motion.div>
              ))}
            </div>
          </section>


          {/* --- SOCIAL PROOF MARQUEE (New) --- */}
          <section className="mb-32 overflow-hidden py-10 bg-white/30 backdrop-blur-sm -mx-6 md:-mx-20 rounded-3xl border-y border-white/50">
             <div className="text-center mb-8 text-sm font-bold text-slate-400 uppercase tracking-widest">Trusted by candidates applying to</div>
             <div className="flex gap-12 items-center justify-center opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                {/* Simulated Logos for Design */}
                {['Google', 'Microsoft', 'Amazon', 'Netflix', 'Spotify', 'Meta'].map((brand, i) => (
                  <span key={i} className="text-2xl font-bold text-slate-800">{brand}</span>
                ))}
             </div>
          </section>


          {/* --- FINAL CTA --- */}
          <section className="text-center pb-20">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              className="bg-gradient-to-b from-blue-600 to-blue-800 rounded-[2.5rem] p-12 md:p-24 shadow-2xl relative overflow-hidden"
            >
               {/* Decorative Circles */}
               <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-blue-400 rounded-full blur-3xl opacity-20 animate-pulse"></div>
               <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-cyan-400 rounded-full blur-3xl opacity-20"></div>

              <div className="relative z-10 max-w-3xl mx-auto">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-8 tracking-tight">
                  Ready to Master the Interview?
                </h2>
                <p className="text-xl text-blue-100 mb-12 font-light">
                  Join thousands of candidates who turned their anxiety into a competitive advantage.
                </p>
                
                <Link 
                  to="/voice-chat"
                  className="inline-flex items-center bg-white text-blue-700 px-10 py-5 rounded-xl font-bold hover:bg-blue-50 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1"
                >
                  <Zap className="w-5 h-5 mr-2" />
                  Start Free Practice Now
                </Link>
                <div className="mt-8 flex items-center justify-center gap-2 text-blue-200 text-sm">
                  <Star className="w-4 h-4 fill-blue-200" />
                  <span>4.9/5 Average User Rating</span>
                </div>
              </div>
            </motion.div>
          </section>

        </div>
      </WavyBackground>
    </div>
  );
};

export default Dashboard;