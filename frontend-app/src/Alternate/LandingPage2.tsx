/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useRef } from 'react';
import { 
  Mic, CheckCircle, Clock, Users, Award, Shield, 
  TrendingUp, Target, Zap, ArrowRight, Sparkles, 
  BarChart3, BrainCircuit, Play, PauseCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { WavyBackground } from '@/components/Wavy'; // Assuming this path exists per your code

// Utility for class merging (optional but recommended)
const cn = (...classes: string[]) => classes.filter(Boolean).join(' ');

// --- ANIMATION VARIANTS ---
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1, 
    transition: { type: "spring", stiffness: 50 } 
  }
};

const Dashboard = () => {
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end start"]
  });

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.9]);

  return (
    <div className="min-h-screen relative font-sans selection:bg-blue-200 selection:text-blue-900 bg-slate-50">
      
      {/* Kept your exact WavyBackground configuration */}
      <WavyBackground
        colors={["#A3E2FF", "#1D3FFF", "#22d3ee", "#00B7FF", "#0533FF"]}
        transparentBackground={true}
        waveWidth={50}
        blur={10}
        speed={0.001}
        waveOpacity={0.50}
        containerClassName="min-h-screen fixed inset-0 z-0"
        className="pb-20"
      >
          {/* Content Wrapper */}
          <div className="relative z-10 w-full h-full overflow-y-auto overflow-x-hidden">
            
            {/* Navbar Placeholder */}
            <nav className="w-full h-20 flex items-center justify-between px-6 max-w-7xl mx-auto">
                <div className="font-bold text-2xl tracking-tighter text-blue-900 flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                        <Mic size={18} />
                    </div>
                    Interview<span className="text-blue-600">AI</span>
                </div>
                <div className="hidden md:flex gap-6 text-sm font-medium text-slate-600">
                    <a href="#" className="hover:text-blue-600 transition-colors">Features</a>
                    <a href="#" className="hover:text-blue-600 transition-colors">Pricing</a>
                    <a href="#" className="hover:text-blue-600 transition-colors">About</a>
                </div>
                <button className="px-5 py-2 rounded-full bg-white/50 border border-blue-100 text-blue-700 text-sm font-semibold hover:bg-white transition-all">
                    Login
                </button>
            </nav>

            <main className="max-w-7xl mx-auto px-6 pt-10 pb-32">
              
              {/* --- HERO SECTION --- */}
              <motion.section 
                ref={targetRef}
                style={{ opacity, scale }}
                initial="hidden"
                animate="visible"
                variants={containerVariants}
                className="flex flex-col items-center text-center mb-32 pt-10"
              >
                <motion.div variants={itemVariants} className="inline-flex items-center gap-2 bg-white/60 backdrop-blur-md border border-blue-200/50 text-blue-700 px-4 py-1.5 rounded-full text-sm font-bold shadow-sm mb-8 hover:bg-white/80 transition-colors cursor-default">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                  </span>
                  <span>AI V2.0 Now Live</span>
                </motion.div>
                
                <motion.h1 variants={itemVariants} className="text-6xl md:text-8xl font-bold text-slate-900 mb-8 tracking-tight leading-[1] max-w-4xl">
                  Crush the interview. <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-400 animate-gradient-x">
                    Secure the Offer.
                  </span>
                </motion.h1>
                
                <motion.p variants={itemVariants} className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed mb-12 font-medium">
                  Practice with the world's most realistic AI interviewer. 
                  Real-time feedback on your tone, pace, and answer quality.
                </motion.p>

                <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
                  <Link 
                    to="/voice-chat" 
                    className="group relative inline-flex h-14 items-center justify-center overflow-hidden rounded-2xl bg-blue-600 px-10 font-bold text-white transition-all duration-300 hover:bg-blue-700 hover:scale-105 shadow-lg shadow-blue-500/30"
                  >
                    <span className="mr-2 text-lg">Start Practicing</span>
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    <div className="absolute inset-0 -z-10 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:animate-shimmer" />
                  </Link>
                  
                  <button className="h-14 px-8 rounded-2xl font-bold text-slate-600 hover:text-slate-900 bg-white/40 hover:bg-white/80 backdrop-blur-sm border border-white/60 transition-all flex items-center shadow-sm hover:shadow-md">
                    <Play className="w-5 h-5 mr-2 text-blue-600 fill-current opacity-80" />
                    See How It Works
                  </button>
                </motion.div>

                {/* Floating Stats - Glassmorphism */}
                <motion.div 
                    variants={itemVariants}
                    className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl"
                >
                    {[
                        { label: "Interviews Aced", val: "10,000+", icon: Award },
                        { label: "Success Rate", val: "94%", icon: TrendingUp },
                        { label: "Data Points", val: "1M+", icon: BarChart3 },
                        { label: "Always Available", val: "24/7", icon: Clock },
                    ].map((s, i) => (
                        <div key={i} className="bg-white/40 backdrop-blur-xl border border-white/60 p-5 rounded-2xl flex flex-col items-center justify-center hover:-translate-y-1 transition-transform duration-300 shadow-sm">
                            <s.icon className="w-6 h-6 text-blue-600 mb-2 opacity-80" />
                            <span className="text-2xl font-bold text-slate-800">{s.val}</span>
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{s.label}</span>
                        </div>
                    ))}
                </motion.div>
              </motion.section>


              {/* --- BENTO GRID FEATURES --- */}
              <section className="mb-32">
                <div className="flex flex-col md:flex-row justify-between items-end mb-12 px-2">
                    <div className="max-w-xl">
                        <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">Everything you need to <span className="text-blue-600">stand out.</span></h2>
                        <p className="text-slate-600 text-lg">Our AI analyzes over 50 data points in your voice and content to give you the winning edge.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-6 h-auto md:h-[600px]">
                    
                    {/* Large Card: AI Simulation */}
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="md:col-span-2 md:row-span-2 bg-gradient-to-br from-white/80 to-blue-50/50 backdrop-blur-2xl border border-white p-8 rounded-[2rem] shadow-xl flex flex-col justify-between relative overflow-hidden group"
                    >
                        <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:opacity-20 transition-opacity">
                            <BrainCircuit className="w-64 h-64 text-blue-600" />
                        </div>
                        
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6 text-blue-600">
                                <Mic className="w-6 h-6" />
                            </div>
                            <h3 className="text-3xl font-bold text-slate-900 mb-4">Hyper-Realistic Simulation</h3>
                            <p className="text-slate-600 text-lg max-w-md mb-8">
                                Forget scripted bots. Our AI adapts dynamically to your answers, asks probing follow-up questions, and mimics the pressure of a real interview.
                            </p>
                            
                            {/* Visualizer Animation */}
                            <div className="bg-white/90 backdrop-blur rounded-2xl p-6 border border-blue-100 shadow-inner w-full max-w-md">
                                <div className="flex items-center gap-4 mb-3">
                                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                    <span className="text-xs font-bold text-slate-500 uppercase">AI Interviewer Speaking</span>
                                </div>
                                <div className="flex justify-between items-center h-12 gap-1">
                                    {[...Array(20)].map((_, i) => (
                                        <motion.div 
                                            key={i}
                                            animate={{ height: [10, 30, 10, 40, 15] }}
                                            transition={{ 
                                                repeat: Infinity, 
                                                duration: 1.5, 
                                                delay: i * 0.05,
                                                ease: "easeInOut" 
                                            }}
                                            className="w-1.5 bg-blue-500 rounded-full opacity-80"
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Small Card: Analytics */}
                    <motion.div 
                         initial={{ opacity: 0, y: 20 }}
                         whileInView={{ opacity: 1, y: 0 }}
                         viewport={{ once: true }}
                         transition={{ delay: 0.1 }}
                        className="bg-white/60 backdrop-blur-xl border border-white p-8 rounded-[2rem] shadow-lg hover:shadow-xl transition-all group"
                    >
                         <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mb-4 text-indigo-600 group-hover:scale-110 transition-transform">
                             <BarChart3 className="w-5 h-5" />
                         </div>
                         <h3 className="text-xl font-bold text-slate-900 mb-2">Granular Analytics</h3>
                         <p className="text-slate-600 text-sm">Detailed scoring on confidence, clarity, and keyword usage.</p>
                    </motion.div>

                    {/* Small Card: Feedback */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="bg-white/60 backdrop-blur-xl border border-white p-8 rounded-[2rem] shadow-lg hover:shadow-xl transition-all group"
                    >
                        <div className="w-10 h-10 bg-sky-100 rounded-lg flex items-center justify-center mb-4 text-sky-600 group-hover:scale-110 transition-transform">
                             <Target className="w-5 h-5" />
                         </div>
                         <h3 className="text-xl font-bold text-slate-900 mb-2">Instant Feedback</h3>
                         <p className="text-slate-600 text-sm">Don't wait for a rejection letter. Know exactly why you failed immediately.</p>
                    </motion.div>
                </div>
              </section>


              {/* --- INTERACTIVE STEPS --- */}
              <section className="mb-32">
                <div className="text-center mb-16">
                    <span className="text-blue-600 font-bold tracking-wider uppercase text-sm">The Process</span>
                    <h2 className="text-4xl font-bold text-slate-900 mt-2">How you become undeniable</h2>
                </div>

                <div className="grid md:grid-cols-3 gap-8 relative">
                    {/* Connection Line */}
                    <div className="hidden md:block absolute top-12 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-blue-300 to-transparent" />
                    
                    {[
                        { title: "Simulate", icon: Mic, desc: "Choose your role and difficulty. Start talking." },
                        { title: "Analyze", icon: BrainCircuit, desc: "AI dissects your answers for strengths & weakness." },
                        { title: "Improve", icon: Sparkles, desc: "Drill specific questions until you are perfect." }
                    ].map((step, i) => (
                        <motion.div 
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.2 }}
                            className="relative z-10 flex flex-col items-center text-center"
                        >
                            <div className="w-24 h-24 bg-white rounded-full border-4 border-blue-50 shadow-xl flex items-center justify-center mb-6 relative group cursor-pointer">
                                <div className="absolute inset-0 bg-blue-600 rounded-full opacity-0 group-hover:opacity-10 transition-opacity" />
                                <step.icon className="w-8 h-8 text-blue-600 group-hover:scale-110 transition-transform duration-300" />
                                <div className="absolute -top-2 -right-2 w-8 h-8 bg-slate-900 text-white rounded-full flex items-center justify-center text-xs font-bold border-2 border-white">
                                    {i + 1}
                                </div>
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">{step.title}</h3>
                            <p className="text-slate-600 px-8">{step.desc}</p>
                        </motion.div>
                    ))}
                </div>
              </section>

              {/* --- FINAL CTA CARD --- */}
              <motion.section 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="relative overflow-hidden"
              >
                 <div className="bg-slate-900 rounded-[2.5rem] p-12 md:p-24 text-center relative overflow-hidden shadow-2xl">
                    {/* Abstract Shapes */}
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/30 rounded-full blur-[100px] -mr-32 -mt-32 pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-600/30 rounded-full blur-[100px] -ml-32 -mb-32 pointer-events-none" />

                    <div className="relative z-10 max-w-3xl mx-auto">
                        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
                            Stop leaving your career to luck.
                        </h2>
                        <p className="text-blue-100 text-lg md:text-xl mb-10 leading-relaxed">
                            Join 10,000+ candidates who are landing their dream jobs. 
                            The first 3 interviews are completely free.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                            <Link 
                                to="/voice-chat" 
                                className="w-full sm:w-auto h-14 px-8 bg-white text-slate-900 rounded-xl font-bold text-lg hover:bg-blue-50 hover:scale-105 transition-all flex items-center justify-center"
                            >
                                <Zap className="w-5 h-5 mr-2 text-yellow-500 fill-current" />
                                Start Free Now
                            </Link>
                        </div>
                        <p className="mt-8 text-sm text-slate-400 font-medium">
                            No credit card required • Cancel anytime
                        </p>
                    </div>
                 </div>
              </motion.section>

            </main>
          </div>
      </WavyBackground>
    </div>
  );
};

export default Dashboard;