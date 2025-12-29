/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, CheckCircle2, Clock, Users, Shield, 
  TrendingUp, Zap, ArrowRight, Sparkles, 
  BarChart3, BrainCircuit, Play, ChevronRight 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { WavyBackground } from '@/components/Wavy'; 

// Utility for cleaner tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- MICRO COMPONENTS ---

// 1. IMPROVED: Simulated Voice Visualizer (Adapted from your Reactive code)
// This simulates the data usually provided by an AnalyserNode so it works on the landing page automatically.
const SimulatedVoiceVisualizer = ({ className }: { className?: string }) => {
  const barRefs = useRef<HTMLDivElement[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>(0);
  
  const BAR_COUNT = 10; 

  useEffect(() => {
    const animate = () => {
      const time = Date.now() / 150; // Speed of animation
      let totalVolume = 0;
      const halfCount = BAR_COUNT / 2;

      // Simulate frequency data generation
      for (let i = 0; i < halfCount; i++) {
        // Generate a smooth organic wave + some random noise to look like voice
        const noise = Math.random() * 30;
        const wave = Math.sin(time + i * 0.5) * 40 + 60; // Base value between 20-100
        const value = wave + noise; // 0-255 scale roughly
        
        totalVolume += value;

        // Height calculation (kept proportional to your original code)
        const height_right = Math.max(10, (value / 150) * 50); 
        const height_left = Math.max(10, (value / 150) * 35);
        
        // Opacity calc
        const opacity = 0.4 + (value / 200) * 0.6;

        // Left Side Mirror
        const leftIndex = halfCount - 1 - i;
        if (barRefs.current[leftIndex]) {
          barRefs.current[leftIndex].style.height = `${height_right}%`;
          barRefs.current[leftIndex].style.opacity = `${opacity}`;
        }

        // Right Side Mirror
        const rightIndex = halfCount + i;
        if (barRefs.current[rightIndex]) {
          barRefs.current[rightIndex].style.height = `${height_left}%`;
          barRefs.current[rightIndex].style.opacity = `${opacity}`;
        }
      }

      // Dynamic Circle Scaling
      const avgVolume = totalVolume / halfCount;
      const scale = 1 + (avgVolume / 200) * 0.15; // Subtle pulse

      if (containerRef.current) {
        containerRef.current.style.transform = `scale(${scale})`;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <div className={cn("relative z-30 flex items-center justify-center", className)}>
      {/* Container: w-14/h-14 (56px) */}
      <div 
        ref={containerRef}
        className="relative w-14 h-14 rounded-full bg-white/20 backdrop-blur-xl border-2 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.6)] flex items-center justify-center overflow-hidden will-change-transform"
      >
        {/* Inner Radial Glow */}
        <div className="absolute inset-0 bg-radial-gradient from-blue-400/20 to-transparent pointer-events-none" />

        {/* Audio Bars */}
        <div className="flex items-center justify-center gap-[3px] h-full w-full px-2">
          {[...Array(BAR_COUNT)].map((_, i) => (
            <div
              key={i}
              ref={(el) => { if (el) barRefs.current[i] = el; }}
              className="rounded-full bg-gradient-to-t from-blue-600 via-cyan-400 to-white shadow-[0_0_4px_rgba(34,211,238,0.8)] transition-all duration-75"
              style={{ width: '2px', height: '10%', opacity: 0.3 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// 2. Bento Grid Card Container
const BentoCard = ({ children, className, delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.5, delay }}
    className={cn(
      "group relative overflow-hidden rounded-3xl bg-white/60 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(37,99,235,0.1)] transition-all duration-300",
      className
    )}
  >
    {children}
  </motion.div>
);

// --- MAIN DASHBOARD COMPONENT ---

const Dashboard = () => {
  const [activeStep, setActiveStep] = useState(0);

  // Auto-cycle through steps for the demo
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 3);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const stats = [
    { value: '10k+', label: 'Interviews Aced', icon: Users },
    { value: '95%', label: 'Success Rate', icon: TrendingUp },
    { value: '24/7', label: 'AI Availability', icon: Clock }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden font-sans selection:bg-blue-200 selection:text-blue-900">
      
      {/* Wavy Background Container */}
      <WavyBackground
        colors={["#A3E2FF", "#0533FF", "#00B7FF", "#00B7FF", "#0533FF"]}
        transparentBackground={true}
        waveWidth={50}
        blur={10}
        speed={0.001} // Slow, elegant movement
        waveOpacity={0.4}
        containerClassName="min-h-screen"
        className="pb-20"
      >
        
        {/* Navigation Placeholder */}
        

        {/* --- HERO SECTION --- */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 md:pt-40 mb-20">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            
            {/* Left: Text Content */}
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="lg:w-1/2 text-center lg:text-left"
            >
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-semibold shadow-sm mb-6"
              >
                <Sparkles className="w-3.5 h-3.5 fill-blue-400" />
                <span>AI-Powered Interview Mastery</span>
              </motion.div>
              
              <h1 className="text-5xl md:text-7xl font-bold text-slate-900 mb-6 tracking-tight leading-[1.1]">
                Beat Interview Luck <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400">
                  Through Mastery
                </span>
              </h1>
              
              <p className="text-lg md:text-xl text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed mb-10">
                Stop practicing in the mirror. Simulate realistic interviews with advanced voice AI, get instant analytics, and land your dream job.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link 
                  to="/voice-chat" 
                  className="group relative inline-flex h-14 items-center justify-center overflow-hidden rounded-2xl bg-blue-600 px-8 font-semibold text-white transition-all duration-300 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/30 hover:-translate-y-1"
                >
                  <span className="mr-2">Start Practice Interview</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                
                <button className="h-14 px-8 rounded-2xl font-semibold text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent hover:border-white transition-all flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <Play className="w-3 h-3 text-blue-600 ml-0.5 fill-current" />
                  </div>
                  Watch Demo
                </button>
              </div>

              {/* Trust/Stats Row */}
              <div className="mt-12 flex items-center justify-center lg:justify-start gap-8 border-t border-slate-200/50 pt-8">
                 {stats.map((stat, idx) => (
                    <div key={idx} className="flex flex-col">
                        <span className="font-bold text-2xl text-slate-900">{stat.value}</span>
                        <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">{stat.label}</span>
                    </div>
                 ))}
              </div>
            </motion.div>

            {/* Right: Interactive Graphic */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="lg:w-1/2 w-full relative"
            >
              {/* Main Glass Card */}
              <div className="relative z-10 bg-white/40 backdrop-blur-2xl border border-white/60 p-6 rounded-[2.5rem] shadow-2xl shadow-blue-900/10">
                {/* Header of Simulated App */}
                <div className="flex items-center justify-between mb-8 px-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
                      <BrainCircuit className="text-white w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">AI Interviewer</h3>
                      <p className="text-xs text-blue-600 font-medium">Session Active • 04:23</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                    <span className="text-xs font-bold text-slate-400">REC</span>
                  </div>
                </div>

                {/* Dynamic Content Area - UPDATED WITH NEW VISUALIZER */}
                <div className="bg-gradient-to-b from-white/50 to-white/20 rounded-2xl p-6 border border-white/50 mb-6 min-h-[160px] flex flex-col justify-center items-center text-center relative overflow-hidden">
                    {/* Background faint grid for tech feel */}
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:14px_14px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
                    
                    <div className="mb-6 relative z-10">
                       <SimulatedVoiceVisualizer />
                    </div>
                    
                    <p className="text-lg font-medium text-slate-800 relative z-10">
                      "Can you describe a time you handled a difficult conflict at work?"
                    </p>
                </div>

                {/* User Response Simulation */}
                <div className="flex items-center gap-4 bg-white rounded-xl p-4 shadow-sm border border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
                      <Users className="w-5 h-5 text-slate-500" />
                  </div>
                  <div className="flex-1">
                    <div className="h-2 w-3/4 bg-slate-100 rounded-full mb-2 overflow-hidden relative">
                        <motion.div 
                            className="absolute top-0 left-0 h-full bg-blue-500"
                            animate={{ width: ["0%", "100%"] }}
                            transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                        />
                    </div>
                    <p className="text-xs text-slate-400 font-medium">Listening to your response...</p>
                  </div>
                </div>

                {/* Floating Elements */}
                <motion.div 
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -top-6 -right-6 bg-white p-4 rounded-2xl shadow-xl border border-white/50 flex items-center gap-3"
                >
                    <div className="bg-green-100 p-2 rounded-full text-green-600">
                        <CheckCircle2 size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 font-semibold uppercase">Feedback</p>
                        <p className="text-sm font-bold text-slate-900">Strong Opening!</p>
                    </div>
                </motion.div>
              </div>

              {/* Decorative Blur blobs behind the card */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-blue-400/20 rounded-full blur-[80px] -z-10" />
            </motion.div>
          </div>
        </div>


        {/* --- BENTO GRID FEATURES --- */}
        <div className="max-w-7xl mx-auto px-6 mb-32">
            <div className="text-center mb-16">
                <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">The Unfair Advantage</h2>
                <p className="text-slate-600 max-w-2xl mx-auto text-lg">Everything you need to turn interview anxiety into a competitive edge.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 grid-rows-2 gap-4 h-auto lg:h-[600px]">
                
                {/* Feature 1: Main AI - Large Square */}
                <BentoCard className="md:col-span-2 md:row-span-2 p-8 flex flex-col justify-between bg-gradient-to-br from-white/80 to-blue-50/50">
                    <div>
                        <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-600/20">
                            <Mic className="text-white w-6 h-6" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">Hyper-Realistic Voice AI</h3>
                        <p className="text-slate-600 leading-relaxed">
                            Our AI mimics human intonation, pauses, and follow-up questions. It doesn't just ask; it converses, adapts, and pressures you exactly when needed.
                        </p>
                    </div>
                    {/* UPDATED VISUALIZER FOR BENTO CARD */}
                    <div className="relative mt-8 h-40 bg-white/50 rounded-xl border border-blue-100 overflow-hidden flex items-center justify-center">
                        <div className="absolute inset-0 bg-blue-50/30" />
                        <SimulatedVoiceVisualizer className="scale-150" />
                    </div>
                </BentoCard>

                {/* Feature 2: Analytics - Wide Rectangle */}
                <BentoCard className="md:col-span-2 p-8 flex flex-row items-center gap-8" delay={0.1}>
                    <div className="flex-1">
                        <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center mb-4">
                            <BarChart3 className="w-5 h-5" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">Pinpoint Weaknesses</h3>
                        <p className="text-sm text-slate-600 mt-2">Get granular data on pace, filler words, and tone confidence.</p>
                    </div>
                    {/* Tiny Chart Graphic */}
                    <div className="w-32 h-24 bg-white rounded-lg border border-slate-100 p-2 flex items-end justify-between gap-1 shadow-sm">
                        {[40, 70, 50, 90, 60].map((h, i) => (
                            <motion.div 
                                key={i}
                                initial={{ height: 0 }}
                                whileInView={{ height: `${h}%` }}
                                transition={{ duration: 1, delay: i * 0.1 }}
                                className={`w-full rounded-t-sm ${i === 3 ? 'bg-blue-500' : 'bg-slate-200'}`}
                            />
                        ))}
                    </div>
                </BentoCard>

                {/* Feature 3: Question Bank - Vertical */}
                <BentoCard className="md:col-span-1 md:row-span-1 p-6" delay={0.2}>
                    <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-4">
                        <BrainCircuit className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-1">Adaptive Logic</h3>
                    <p className="text-sm text-slate-500">Questions get harder as you get better.</p>
                </BentoCard>

                {/* Feature 4: Security - Vertical */}
                <BentoCard className="md:col-span-1 md:row-span-1 p-6" delay={0.3}>
                    <div className="w-10 h-10 bg-green-100 text-green-600 rounded-xl flex items-center justify-center mb-4">
                        <Shield className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-1">Private by Design</h3>
                    <p className="text-sm text-slate-500">Your voice data is encrypted and never shared.</p>
                </BentoCard>

            </div>
        </div>

        {/* --- HOW IT WORKS (Interactive Timeline) --- */}
        <section className="py-20 max-w-5xl mx-auto px-6 relative">
             <div className="text-center mb-20">
                <span className="text-blue-600 font-bold tracking-wider uppercase text-sm">The Process</span>
                <h2 className="text-4xl font-bold text-slate-900 mt-2">From Nervous to Natural</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                {/* Connecting Line */}
                <div className="hidden md:block absolute top-[40px] left-0 w-full h-1 bg-slate-200 rounded-full z-0 overflow-hidden">
                    <motion.div 
                        initial={{ width: "0%" }}
                        whileInView={{ width: "100%" }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.5, ease: "easeInOut" }}
                        className="h-full bg-blue-500"
                    />
                </div>

                {[
                    { title: "Simulate", desc: "Choose your role and difficulty. Start speaking.", icon: Mic },
                    { title: "Analyze", desc: "AI breaks down your answer quality & sentiment.", icon: BarChart3 },
                    { title: "Improve", desc: "Apply feedback. Re-take. Master the skill.", icon: TrendingUp }
                ].map((step, index) => (
                    <motion.div 
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.3 }}
                        className="relative z-10 flex flex-col items-center text-center group"
                    >
                        <div className="w-20 h-20 bg-white rounded-full border-4 border-blue-50 shadow-lg flex items-center justify-center mb-6 group-hover:border-blue-500 transition-colors duration-300">
                            <step.icon className="w-8 h-8 text-slate-700 group-hover:text-blue-600 transition-colors" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">{step.title}</h3>
                        <p className="text-slate-600 px-4 leading-relaxed">{step.desc}</p>
                    </motion.div>
                ))}
            </div>
        </section>


        {/* --- FINAL CTA --- */}
        <div className="max-w-4xl mx-auto px-6 pb-20">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-[2.5rem] bg-blue-600 text-center py-20 px-8 shadow-2xl shadow-blue-600/30"
          >
            {/* Background Texture inside CTA */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10">
                <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <path d="M0 100 C 20 0 50 0 100 100 Z" fill="white" />
                </svg>
            </div>

            <div className="relative z-10">
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
                Your Next Offer Letter <br/> Is Waiting.
                </h2>
                <p className="text-blue-100 text-lg mb-10 max-w-xl mx-auto">
                Don't let a bad interview be the reason you miss out. Practice for free today and walk into that room with confidence.
                </p>
                
                <Link 
                to="/voice-chat" 
                className="inline-flex items-center gap-2 bg-white text-blue-700 px-8 py-4 rounded-xl font-bold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
                >
                <Zap className="w-5 h-5" />
                Start Free Practice Now
                </Link>
                <p className="mt-6 text-sm text-blue-200 font-medium">No credit card required • Instant setup</p>
            </div>
          </motion.div>
        </div>

      </WavyBackground>
    </div>
  );
};

export default Dashboard;