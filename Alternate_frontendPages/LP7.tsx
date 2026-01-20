/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from 'react';
import { 
  Mic, CheckCircle, Clock, Users, Award, Shield, 
  TrendingUp, Target, Zap, ArrowRight, Sparkles, 
  BarChart3, BrainCircuit, Play, Pause, ChevronRight 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { WavyBackground } from '@/components/Wavy'; // Assumes this path exists based on your prompt

// --- Utility for cleaner tailwind classes ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const FadeIn = ({ children, delay = 0, className }: { children: React.ReactNode, delay?: number, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.5, delay, ease: "easeOut" }}
    className={className}
  >
    {children}
  </motion.div>
);

const AudioWave = () => (
  <div className="flex items-center justify-center gap-1 h-8">
    {[...Array(8)].map((_, i) => (
      <motion.div
        key={i}
        className="w-1 bg-blue-500 rounded-full"
        animate={{
          height: [10, Math.random() * 24 + 10, 10],
          opacity: [0.5, 1, 0.5]
        }}
        transition={{
          duration: 0.8,
          repeat: Infinity,
          ease: "easeInOut",
          delay: i * 0.1
        }}
      />
    ))}
  </div>
);

const HeroStats = () => {
  const stats = [
    { value: '10k+', label: 'Interviews Aced', icon: Users },
    { value: '95%', label: 'Success Rate', icon: TrendingUp },
    { value: '24/7', label: 'AI Availability', icon: Clock }
  ];

  return (
    <div className="grid grid-cols-3 gap-4 p-4 mt-8 rounded-2xl bg-white/40 border border-white/50 backdrop-blur-md shadow-lg">
      {stats.map((stat, index) => (
        <div key={index} className="flex flex-col items-center justify-center text-center">
          <div className="bg-blue-100/50 p-2 rounded-full mb-2">
            <stat.icon className="w-4 h-4 text-blue-700" />
          </div>
          <div className="text-xl font-bold text-slate-800">{stat.value}</div>
          <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">{stat.label}</div>
        </div>
      ))}
    </div>
  );
};

const BentoCard = ({ title, desc, icon: Icon, colSpan = "col-span-1", delay }: any) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay }}
      whileHover={{ y: -5 }}
      className={cn(
        "group relative overflow-hidden rounded-3xl p-8 border border-white/60 bg-white/40 backdrop-blur-xl shadow-sm transition-all duration-300 hover:shadow-blue-200/50 hover:shadow-xl hover:bg-white/60",
        colSpan
      )}
    >
      <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-gradient-to-br from-blue-100 to-transparent rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="relative z-10">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-4 shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform duration-300">
          <Icon className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
        <p className="text-slate-600 leading-relaxed text-sm">{desc}</p>
      </div>
    </motion.div>
  );
};

// --- Main Component ---

const Dashboard = () => {
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  return (
    <div className="min-h-screen relative overflow-hidden font-sans selection:bg-blue-200 selection:text-blue-900">
      
      {/* Background */}
      <WavyBackground
        colors={["#A3E2FF", "#1D3FFF", "#22d3ee", "#00B7FF", "#0533FF"]}
        transparentBackground={true}
        waveWidth={50}
        blur={10}
        speed={0.0015} // Slightly faster for energy
        waveOpacity={0.4}
        containerClassName="min-h-screen"
        className="pb-20"
      >
        
        {/* Navbar (Simplified for demo) */}
        <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between bg-white/70 backdrop-blur-xl border border-white/40 rounded-full px-6 py-3 shadow-sm">
            <div className="flex items-center gap-2 font-bold text-slate-800 text-xl">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                <Mic size={18} />
              </div>
              InterviewAI
            </div>
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
              <a href="#" className="hover:text-blue-600 transition-colors">Features</a>
              <a href="#" className="hover:text-blue-600 transition-colors">Pricing</a>
              <a href="#" className="hover:text-blue-600 transition-colors">About</a>
            </div>
            <button className="bg-slate-900 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-slate-800 transition-colors">
              Get Started
            </button>
          </div>
        </nav>

        {/* Spacer for Fixed Nav */}
        <div className="h-32" />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          
          {/* --- HERO SECTION --- */}
          <section className="relative mb-32 grid lg:grid-cols-2 gap-12 items-center">
            
            {/* Left: Text */}
            <motion.div style={{ opacity, scale }} className="text-left z-20">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide mb-8"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI-Powered Confidence</span>
              </motion.div>
              
              <h1 className="text-5xl lg:text-7xl font-bold text-slate-900 mb-6 tracking-tight leading-[1.1]">
                Master Your <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
                  Next Interview.
                </span>
              </h1>
              
              <p className="text-xl text-slate-600 max-w-lg leading-relaxed mb-10">
                Stop practicing in the mirror. Simulate real, high-pressure interviews with an adaptive AI that gives you brutal, honest feedback.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <Link 
                  to="/voice-chat" 
                  className="group relative inline-flex h-14 w-full sm:w-auto items-center justify-center overflow-hidden rounded-2xl bg-blue-600 px-8 font-bold text-white transition-all duration-300 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/30"
                >
                  <span className="mr-2">Start Practice</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                
                <button className="flex items-center gap-3 px-6 py-4 rounded-2xl font-semibold text-slate-700 hover:bg-white/50 border border-transparent hover:border-white/60 transition-all w-full sm:w-auto justify-center">
                  <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-blue-600">
                    <Play size={14} fill="currentColor" />
                  </div>
                  See how it works
                </button>
              </div>

              <div className="mt-12 flex items-center gap-4 text-sm text-slate-500 font-medium">
                <div className="flex -space-x-3">
                  {[1,2,3,4].map(i => (
                    <img key={i} src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="User" className="w-10 h-10 rounded-full border-2 border-white" />
                  ))}
                </div>
                <p>Trusted by 10,000+ candidates</p>
              </div>
            </motion.div>

            {/* Right: Interactive Mockup */}
            <motion.div 
              initial={{ opacity: 0, y: 40, rotate: -2 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="relative hidden lg:block"
            >
              {/* Decorative elements behind */}
              <div className="absolute -inset-4 bg-gradient-to-r from-blue-400 to-cyan-300 rounded-[2.5rem] blur-2xl opacity-30 animate-pulse" />
              
              {/* Main Card */}
              <div className="relative bg-white/80 backdrop-blur-2xl border border-white rounded-[2rem] shadow-2xl p-6 overflow-hidden">
                {/* Header of Mock App */}
                <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                      <BrainCircuit className="text-white w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">AI Interviewer</h3>
                      <p className="text-xs text-green-500 font-bold flex items-center gap-1">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Online
                      </p>
                    </div>
                  </div>
                  <div className="bg-slate-100 px-3 py-1 rounded-lg text-xs font-bold text-slate-500">04:21</div>
                </div>

                {/* Chat Simulation */}
                <div className="space-y-4 mb-8">
                  {/* AI Bubble */}
                  <div className="flex gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex-shrink-0 flex items-center justify-center text-blue-600 text-xs font-bold">AI</div>
                    <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-none text-slate-700 text-sm leading-relaxed max-w-[90%]">
                      Can you describe a time you had to manage a conflict within your team?
                    </div>
                  </div>
                  
                  {/* User Bubble (Animated) */}
                  <div className="flex gap-3 flex-row-reverse">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold">You</div>
                    <div className="bg-blue-600 text-white p-4 rounded-2xl rounded-tr-none text-sm leading-relaxed max-w-[90%] shadow-lg shadow-blue-500/20">
                      <div className="flex items-center gap-2 mb-2 opacity-80 text-xs font-semibold uppercase tracking-wider">
                        <Mic className="w-3 h-3" /> Recording Response...
                      </div>
                      <AudioWave />
                    </div>
                  </div>
                </div>

                {/* Bottom Controls */}
                <div className="flex items-center justify-between gap-4 mt-6">
                   <div className="h-12 flex-1 bg-slate-50 rounded-xl border border-slate-100 flex items-center px-4 text-slate-400 text-sm">
                      Type or speak...
                   </div>
                   <button className="w-12 h-12 bg-red-500 hover:bg-red-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-red-500/30 transition-colors">
                      <Mic className="w-5 h-5" />
                   </button>
                </div>

                {/* Floating Analysis Badge */}
                <motion.div 
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 1, duration: 0.5 }}
                  className="absolute bottom-20 left-6 bg-white border border-green-100 shadow-xl shadow-green-900/5 px-4 py-2 rounded-lg flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <CheckCircle size={16} />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 font-bold uppercase">Tone Score</div>
                    <div className="text-sm font-bold text-slate-900">98/100</div>
                  </div>
                </motion.div>
              </div>

              {/* Stats Bar underneath */}
              <HeroStats />
            </motion.div>
          </section>

          {/* --- SCROLLING LOGOS (Marquee) --- */}
          <FadeIn className="mb-24 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
            <p className="text-center text-sm font-semibold text-slate-500 mb-6 uppercase tracking-widest">Prepare for top companies</p>
            <div className="flex justify-between items-center px-4 md:px-12 flex-wrap gap-8">
              {['Google', 'Microsoft', 'Amazon', 'Meta', 'Netflix'].map((company) => (
                <span key={company} className="text-xl md:text-2xl font-bold text-slate-300">{company}</span>
              ))}
            </div>
          </FadeIn>

          {/* --- BENTO GRID FEATURES --- */}
          <section className="mb-32">
            <div className="text-center mb-16 max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-4">Complete Mastery Toolkit</h2>
              <p className="text-lg text-slate-600">Everything you need to go from nervous applicant to top candidate.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(200px,auto)]">
              <BentoCard 
                title="Real-time Voice AI"
                desc="Conversations that feel human. The AI listens to your tone, pace, and content."
                icon={Mic}
                colSpan="md:col-span-2"
                delay={0.1}
              />
              <BentoCard 
                title="Deep Analytics"
                desc="Granular scoring on clarity, confidence, and keywords."
                icon={BarChart3}
                delay={0.2}
              />
              <BentoCard 
                title="Question Bank"
                desc="500+ technical and behavioral questions."
                icon={Target}
                delay={0.3}
              />
              <BentoCard 
                title="Behavioral Coaching"
                desc="Learn the STAR method perfectly."
                icon={BrainCircuit}
                colSpan="md:col-span-2"
                delay={0.4}
              />
            </div>
          </section>

          {/* --- INTERACTIVE WORKFLOW (Steps) --- */}
          <section className="mb-32">
             <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-16 relative overflow-hidden text-white">
                {/* Background Glow */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/30 rounded-full blur-[100px] pointer-events-none" />
                
                <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
                  <div>
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">How it works</h2>
                    <div className="space-y-8">
                      {[
                        { id: 1, title: "Choose Your Role", desc: "Select from Software Engineering, PM, Sales, and more." },
                        { id: 2, title: "Start the Simulation", desc: "The AI interviewer initiates the call. Speak naturally." },
                        { id: 3, title: "Get Instant Feedback", desc: "Receive a detailed report card immediately after finishing." }
                      ].map((step, i) => (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.2 }}
                          className="flex gap-4 group cursor-default"
                        >
                          <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            {step.id}
                          </div>
                          <div>
                            <h3 className="font-bold text-lg mb-1 group-hover:text-blue-300 transition-colors">{step.title}</h3>
                            <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Right Graphic */}
                  <div className="relative h-full min-h-[300px] bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border border-slate-700/50 p-6 flex items-center justify-center">
                     <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                     <motion.div 
                       animate={{ rotate: 360 }}
                       transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                       className="w-48 h-48 border border-dashed border-blue-500/30 rounded-full flex items-center justify-center relative"
                     >
                        <div className="absolute w-3 h-3 bg-blue-500 rounded-full top-0 left-1/2 -translate-x-1/2 -translate-y-1.5 shadow-[0_0_15px_rgba(59,130,246,1)]"></div>
                     </motion.div>
                     <div className="absolute text-center">
                        <div className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-500">98%</div>
                        <div className="text-sm text-slate-400 uppercase tracking-widest mt-2">Prepared</div>
                     </div>
                  </div>
                </div>
             </div>
          </section>

          {/* --- CALL TO ACTION --- */}
          <FadeIn className="pb-20 text-center">
             <div className="max-w-3xl mx-auto">
               <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">
                 Ready to get hired?
               </h2>
               <p className="text-lg text-slate-600 mb-10">
                 Join thousands of candidates who are acing their interviews.
               </p>
               
               <Link 
                  to="/voice-chat"
                  className="inline-flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-slate-800 hover:scale-105 transition-all shadow-2xl shadow-blue-900/20"
                >
                  <Zap className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  Simulate Interview Free
                </Link>
             </div>
          </FadeIn>

        </div>
      </WavyBackground>
    </div>
  );
};

export default Dashboard;