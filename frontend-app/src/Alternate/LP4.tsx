/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from 'react';
import { 
  Mic, CheckCircle, Clock, Users, Award, Shield, 
  TrendingUp, Target, Zap, ArrowRight, Sparkles, 
  BarChart3, BrainCircuit, Play, Pause, ChevronRight, Star
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
// Keeping your existing background component
import { WavyBackground } from '@/components/Wavy';
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// --- UTILS ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- SUB-COMPONENTS ---

// 1. Animated Badge
const FloatingBadge = ({ icon: Icon, text, className, delay = 0 }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.8, type: "spring" }}
    className={cn(
      "absolute hidden lg:flex items-center gap-2 px-4 py-2 bg-white/90 backdrop-blur-md rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/50 text-sm font-semibold text-slate-700 select-none z-20",
      className
    )}
  >
    <div className="p-1.5 bg-blue-100 rounded-full text-blue-600">
      <Icon size={14} />
    </div>
    {text}
  </motion.div>
);

// 2. Bento Grid Card
const BentoCard = ({ children, className, delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.5, delay }}
    whileHover={{ y: -5 }}
    className={cn(
      "relative overflow-hidden rounded-3xl bg-white/60 backdrop-blur-xl border border-white/60 p-6 shadow-sm hover:shadow-xl transition-all duration-300 group",
      className
    )}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    <div className="relative z-10 h-full flex flex-col">{children}</div>
  </motion.div>
);

// 3. Audio Wave Visualizer
const AudioWave = () => (
  <div className="flex items-center justify-center gap-1 h-8">
    {[...Array(5)].map((_, i) => (
      <motion.div
        key={i}
        animate={{ height: [10, 24, 10] }}
        transition={{ 
          duration: 1, 
          repeat: Infinity, 
          ease: "easeInOut", 
          delay: i * 0.1 
        }}
        className="w-1.5 bg-blue-600 rounded-full"
      />
    ))}
  </div>
);

const Dashboard = () => {
  const [isHoveringHero, setIsHoveringHero] = useState(false);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen relative overflow-hidden font-sans selection:bg-blue-200 selection:text-blue-900 bg-slate-50">
      
      {/* Wavy Background Wrapper */}
      <WavyBackground
        colors={["#A3E2FF", "#3b82f6", "#60a5fa", "#93c5fd", "#dbeafe"]}
        transparentBackground={true}
        waveWidth={60}
        blur={10}
        speed={0.0015}
        waveOpacity={0.4}
        containerClassName="min-h-screen"
        className="pb-20"
      >
        
        {/* Navbar Placeholder */}
        <nav className="fixed top-0 w-full z-50 px-6 py-4 flex justify-between items-center max-w-7xl mx-auto left-0 right-0">
          <div className="flex items-center gap-2 font-bold text-xl text-slate-800">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <BrainCircuit size={18} />
            </div>
            Interview<span className="text-blue-600">AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#" className="hover:text-blue-600 transition-colors">Features</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Pricing</a>
            <a href="#" className="hover:text-blue-600 transition-colors">About</a>
          </div>
          <button className="px-5 py-2 rounded-full bg-white/80 backdrop-blur border border-blue-100 text-slate-800 text-sm font-semibold hover:bg-white transition-all shadow-sm">
            Sign In
          </button>
        </nav>

        <div className="w-full h-24" />

        <div className="relative z-10 max-w-7xl mx-auto px-6">
          
          {/* --- HERO SECTION --- */}
          <section className="relative text-center mb-32 pt-10 lg:pt-20">
            
            {/* Floating Elements (Decorations) */}
            <FloatingBadge icon={CheckCircle} text="Confidence +100" className="top-10 left-[10%] rotate-[-6deg]" delay={0.5} />
            <FloatingBadge icon={TrendingUp} text="Top 5% Candidate" className="bottom-20 right-[15%] rotate-[3deg]" delay={0.7} />
            <FloatingBadge icon={Mic} text="Speech Analyzed" className="top-20 right-[10%] rotate-[6deg]" delay={0.9} />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-blue-50/80 backdrop-blur-md border border-blue-200 text-blue-700 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm mb-8 hover:bg-blue-100 transition-colors cursor-default"
            >
              <Sparkles className="w-3.5 h-3.5 fill-blue-500 text-blue-500" />
              <span>AI-Powered Career Accelerator</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="text-6xl md:text-8xl font-bold text-slate-900 mb-8 tracking-tight leading-[1] max-w-5xl mx-auto"
            >
              Master the interview. <br />
              <span className="relative inline-block">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400">
                  Secure the Offer.
                </span>
                <svg className="absolute w-full h-3 -bottom-1 left-0 text-blue-300 opacity-50" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="3" fill="none" />
                </svg>
              </span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.7 }}
              className="text-xl md:text-2xl text-slate-600 max-w-2xl mx-auto leading-relaxed mb-12"
            >
              Real-time voice simulations with an AI that adapts to your responses. 
              Get detailed feedback on tone, clarity, and confidence.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.7 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20"
            >
              <Link 
                to="/voice-chat" 
                onMouseEnter={() => setIsHoveringHero(true)}
                onMouseLeave={() => setIsHoveringHero(false)}
                className="group relative inline-flex h-14 items-center justify-center overflow-hidden rounded-2xl bg-slate-900 px-10 font-medium text-white transition-all duration-300 hover:bg-blue-600 hover:shadow-lg hover:shadow-blue-500/30 hover:-translate-y-1"
              >
                <span className="mr-2 text-lg">Start Practicing</span>
                <ArrowRight className={cn("h-5 w-5 transition-transform duration-300", isHoveringHero ? "translate-x-1" : "")} />
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-blue-600 to-cyan-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </Link>
              
              <button className="h-14 px-8 rounded-2xl font-medium text-slate-700 hover:text-slate-900 bg-white/60 hover:bg-white border border-white/60 hover:border-blue-200 transition-all shadow-sm flex items-center backdrop-blur-sm">
                <Play className="w-4 h-4 mr-2 fill-slate-700" />
                See How It Works
              </button>
            </motion.div>

            {/* Glass Stats Bar */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 max-w-4xl mx-auto bg-white/40 backdrop-blur-2xl border border-white/60 p-4 md:p-6 rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.05)]"
            >
               {[
                 { label: 'Active Users', value: '10,000+', icon: Users },
                 { label: 'Success Rate', value: '94%', icon: TrendingUp },
                 { label: 'Questions', value: '50k+', icon: BrainCircuit },
                 { label: 'Feedback', value: 'Instant', icon: Zap },
               ].map((stat, i) => (
                 <div key={i} className="flex flex-col items-center justify-center p-2">
                   <div className="flex items-center gap-2 mb-1 text-slate-900 font-bold text-xl md:text-2xl">
                      <stat.icon className="w-5 h-5 text-blue-600" />
                      {stat.value}
                   </div>
                   <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{stat.label}</div>
                 </div>
               ))}
            </motion.div>
          </section>

          {/* --- BENTO GRID FEATURE SECTION --- */}
          <section className="mb-32">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 px-4">
              <div className="max-w-xl">
                <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">Everything you need to <span className="text-blue-600">stand out.</span></h2>
                <p className="text-slate-600 text-lg">Traditional prep is static. Ours is dynamic, personalized, and ruthlessly effective.</p>
              </div>
              <div className="hidden md:flex gap-2">
                 <button className="w-12 h-12 rounded-full border border-slate-200 flex items-center justify-center hover:bg-white transition-colors"><ChevronRight className="rotate-180 text-slate-500" /></button>
                 <button className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-blue-600 transition-colors"><ChevronRight /></button>
              </div>
            </div>

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-100px" }}
              className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 auto-rows-[300px]"
            >
              
              {/* Feature 1: Large Card (Interactive AI) */}
              <BentoCard className="md:col-span-2 lg:col-span-2 bg-gradient-to-br from-blue-600 to-blue-700 !border-0 text-white relative group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
                
                <div className="relative z-10 h-full flex flex-col justify-between">
                   <div>
                      <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center mb-6">
                        <Mic className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-3xl font-bold mb-2">Voice-to-Voice Simulation</h3>
                      <p className="text-blue-100/90 max-w-sm">Feels like a real Zoom call. Speak naturally, get interrupted, and handle follow-up questions.</p>
                   </div>
                   
                   {/* Animated Visualizer inside Card */}
                   <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex items-center gap-4 mt-4">
                      <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                        <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" />
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="h-2 bg-white/20 rounded-full w-3/4" />
                        <div className="h-2 bg-white/10 rounded-full w-1/2" />
                      </div>
                      <AudioWave />
                   </div>
                </div>
              </BentoCard>

              {/* Feature 2: Analytics */}
              <BentoCard className="md:col-span-1" delay={0.1}>
                 <div className="h-full flex flex-col">
                    <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center mb-4 border border-orange-100">
                      <BarChart3 className="w-6 h-6 text-orange-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Deep Analytics</h3>
                    <p className="text-slate-500 text-sm mb-6 flex-1">We track your pace, filler words ("um", "like"), and sentiment.</p>
                    
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                       <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                         <span>Clarity</span>
                         <span>92%</span>
                       </div>
                       <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                         <motion.div 
                           initial={{ width: 0 }} 
                           whileInView={{ width: "92%" }} 
                           transition={{ duration: 1, delay: 0.5 }}
                           className="bg-orange-500 h-full rounded-full" 
                         />
                       </div>
                    </div>
                 </div>
              </BentoCard>

              {/* Feature 3: Question Bank */}
              <BentoCard className="md:col-span-1 lg:col-span-1" delay={0.2}>
                 <div className="h-full flex flex-col">
                    <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mb-4 border border-purple-100">
                      <BrainCircuit className="w-6 h-6 text-purple-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Tailored Questions</h3>
                    <p className="text-slate-500 text-sm">Paste your Job Description (JD) and we generate specific technical questions.</p>
                 </div>
              </BentoCard>

              {/* Feature 4: Feedback Loop */}
              <BentoCard className="md:col-span-1" delay={0.3}>
                 <div className="h-full flex flex-col">
                    <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center mb-4 border border-green-100">
                      <Target className="w-6 h-6 text-green-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Instant Feedback</h3>
                    <p className="text-slate-500 text-sm">Don't wait for a rejection letter. Know exactly why an answer failed immediately.</p>
                 </div>
              </BentoCard>

              {/* Feature 5: The "Call to Action" Card */}
              <BentoCard className="md:col-span-2 lg:col-span-3 bg-slate-900 !border-slate-800" delay={0.4}>
                 <div className="h-full flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="text-left">
                       <h3 className="text-2xl font-bold text-white mb-2">Ready to impress?</h3>
                       <p className="text-slate-400 max-w-md">Join thousands of engineers, PMs, and designers who use our platform to land their dream jobs at FAANG and startups.</p>
                    </div>
                    <Link 
                      to="/voice-chat"
                      className="whitespace-nowrap px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-colors shadow-lg shadow-blue-900/50 flex items-center"
                    >
                      Start Free Simulation <ArrowRight className="ml-2 w-5 h-5" />
                    </Link>
                 </div>
              </BentoCard>

            </motion.div>
          </section>

          {/* --- HOW IT WORKS (Vertical Steps with Connectivity) --- */}
          <section className="mb-32 max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-slate-900">Three Steps to Mastery</h2>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { title: "Simulate", desc: "Choose your role and difficulty. The AI starts the call.", icon: Play },
                { title: "Analyze", desc: "Review the transcript. See where you hesitated.", icon: BarChart3 },
                { title: "Perfect", desc: "Retake the same question until your answer is flawless.", icon: Award }
              ].map((step, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.2 }}
                  className="relative group p-8 rounded-3xl bg-white/50 backdrop-blur-sm border border-white/60 hover:bg-white transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white shadow-lg font-bold z-10">
                    {i + 1}
                  </div>
                  <div className="mt-6 text-center">
                    <step.icon className="w-8 h-8 mx-auto text-blue-500 mb-4 opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all" />
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{step.title}</h3>
                    <p className="text-slate-500 leading-relaxed">{step.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* --- FINAL CTA (Magnetic Effect) --- */}
          <section className="pb-20">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-b from-blue-600 to-blue-800 px-6 py-16 md:px-16 text-center shadow-2xl"
            >
               {/* Background Patterns */}
               <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
                  <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-400 rounded-full blur-3xl mix-blend-overlay"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-white/10 rounded-full"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-white/10 rounded-full"></div>
               </div>

               <div className="relative z-10 max-w-3xl mx-auto">
                 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/30 border border-blue-400/30 text-blue-100 text-xs font-semibold uppercase tracking-wider mb-6">
                    <Star className="w-3 h-3 fill-current" />
                    Limited Time Free Access
                 </div>
                 <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
                   Stop practicing in the mirror.
                 </h2>
                 <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
                   The best way to prepare for an interview is to actually do an interview. Start your first session in 30 seconds.
                 </p>
                 
                 <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                   <Link 
                    to="/voice-chat"
                    className="w-full sm:w-auto px-8 py-4 bg-white text-blue-700 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg flex items-center justify-center"
                   >
                     Get Started Now
                   </Link>
                   <div className="flex items-center gap-2 text-blue-200 text-sm font-medium">
                     <CheckCircle className="w-4 h-4" /> No credit card required
                   </div>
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