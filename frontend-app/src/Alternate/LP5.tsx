/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { 
  Mic, CheckCircle, Clock, Users, Award, Shield, 
  TrendingUp, Target, Zap, ArrowRight, Sparkles, 
  BarChart3, BrainCircuit, Play, PauseCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { WavyBackground } from '@/components/Wavy'; // Assuming this path exists based on your snippet

// --- Animation Variants ---
const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

const scaleOnHover = {
  hover: { scale: 1.05, transition: { duration: 0.3 } }
};

// --- Sub-Component: Live Chat Mockup ---
// This replaces the abstract circles with something that looks like the actual product
const ChatMockup = () => {
  return (
    <div className="relative w-full max-w-md mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-100 font-sans">
      {/* Header */}
      <div className="bg-slate-50 border-b border-slate-100 p-4 flex items-center gap-3">
        <div className="w-3 h-3 rounded-full bg-red-400" />
        <div className="w-3 h-3 rounded-full bg-yellow-400" />
        <div className="w-3 h-3 rounded-full bg-green-400" />
        <span className="ml-auto text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">Live Demo</span>
      </div>
      
      {/* Chat Body */}
      <div className="p-6 space-y-4 bg-slate-50/50 min-h-[300px]">
        {/* AI Message */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="flex gap-3"
        >
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
            <BotIcon className="w-5 h-5 text-white" />
          </div>
          <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-slate-100 text-sm text-slate-700 max-w-[85%]">
            <p>Tell me about a time you faced a technical challenge.</p>
          </div>
        </motion.div>

        {/* User Voice Visualizer */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.5 }}
          className="flex gap-3 flex-row-reverse"
        >
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
            <Users className="w-4 h-4 text-slate-500" />
          </div>
          <div className="bg-blue-600 p-3 rounded-2xl rounded-tr-none shadow-md text-white max-w-[85%]">
            <div className="flex items-center gap-1 h-5">
               {/* Audio Wave Animation */}
               {[1, 2, 3, 4, 5, 4, 2].map((h, i) => (
                 <motion.div 
                   key={i}
                   animate={{ height: [8, 16, 8] }}
                   transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.1 }}
                   className="w-1 bg-white/80 rounded-full"
                   style={{ height: h * 2 }}
                 />
               ))}
            </div>
            <p className="text-xs text-blue-100 mt-2 font-medium">Recording answer...</p>
          </div>
        </motion.div>
        
        {/* AI Analysis Popup */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ delay: 2.5, type: "spring" }}
          className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-md p-3 rounded-xl border border-blue-100 shadow-lg flex items-center gap-3"
        >
          <div className="p-2 bg-green-100 rounded-lg text-green-700">
            <CheckCircle className="w-4 h-4" />
          </div>
          <div>
             <p className="text-xs font-bold text-slate-800">Good Star Method!</p>
             <p className="text-[10px] text-slate-500">Confidence Score: 92%</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// Helper Icon
const BotIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 8V4H8" /><rect width="16" height="12" x="4" y="8" rx="2" /><path d="M2 14h2" /><path d="M20 14h2" /><path d="M15 13v2" /><path d="M9 13v2" />
  </svg>
);


const Dashboard = () => {
  // Data Arrays
  const stats = [
    { value: '10k+', label: 'Interviews Aced', icon: Users },
    { value: '95%', label: 'Success Rate', icon: TrendingUp },
    { value: '24/7', label: 'AI Availability', icon: Clock }
  ];

  const benefits = [
    {
      title: "Eliminate Luck",
      desc: "Stop hoping for easy questions. Prepare for the curveballs.",
      icon: Target,
      color: "from-blue-500 to-cyan-400"
    },
    {
      title: "Pinpoint Weaknesses",
      desc: "Data-driven insights on exactly where you lose points.",
      icon: BarChart3,
      color: "from-indigo-500 to-blue-500"
    },
    {
      title: "Build Confidence",
      desc: "Repetition is the mother of skill. Practice until it's natural.",
      icon: Shield,
      color: "from-cyan-400 to-teal-400"
    }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden font-sans selection:bg-blue-200 selection:text-blue-900 bg-slate-50">
      
      {/* Wavy Background Wrapper */}
      <WavyBackground
        colors={["#bfdbfe", "#60a5fa", "#3b82f6", "#2563eb", "#1d4ed8"]} // Tweaked specifically for "Matte Blue" feel
        transparentBackground={true}
        waveWidth={60}
        blur={8}
        speed={0.002}
        waveOpacity={0.3} // Lowered slightly so text pops more
        containerClassName="min-h-screen"
        className="pb-10"
      >
        
        {/* Navbar Placeholder */}
        <nav className="fixed top-0 w-full z-50 px-6 py-4 flex justify-between items-center max-w-7xl mx-auto left-0 right-0">
          <div className="text-xl font-bold text-slate-900 tracking-tighter flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            InterviewAI
          </div>
          <div className="hidden md:flex gap-6 text-sm font-medium text-slate-600">
            <a href="#" className="hover:text-blue-600 transition-colors">Features</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Pricing</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Testimonials</a>
          </div>
          <button className="px-4 py-2 bg-white/80 backdrop-blur border border-slate-200 rounded-full text-sm font-semibold text-slate-800 hover:bg-white transition-all shadow-sm">
            Sign In
          </button>
        </nav>

        {/* Content Container */}
        <div className="relative z-10 max-w-6xl mx-auto px-6 pt-32">
          
          {/* --- HERO SECTION --- */}
          <motion.section 
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="text-center mb-32"
          >
            {/* Animated Badge */}
            <motion.div variants={fadeInUp} className="inline-block mb-6">
              <span className="relative inline-flex overflow-hidden rounded-full p-[1px]">
                <span className="absolute inset-[-1000%] animate-[spin_2s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#E2E8F0_0%,#3B82F6_50%,#E2E8F0_100%)]" />
                <span className="inline-flex h-full w-full cursor-default items-center justify-center rounded-full bg-white px-4 py-1.5 text-xs font-medium text-slate-600 backdrop-blur-3xl">
                  <Sparkles className="w-3 h-3 mr-2 text-blue-500" />
                  New: GPT-4o Voice Analysis
                </span>
              </span>
            </motion.div>
            
            <motion.h1 variants={fadeInUp} className="text-5xl md:text-7xl font-bold text-slate-900 mb-6 tracking-tight leading-[1.1]">
              Master Your Interview <br />
              <span className="relative whitespace-nowrap text-blue-600">
                <span className="relative z-10">Before It Happens</span>
                {/* SVG Underline */}
                <svg className="absolute -bottom-2 left-0 w-full h-3 text-blue-200 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
                </svg>
              </span>
            </motion.h1>
            
            <motion.p variants={fadeInUp} className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed mb-10">
              The only AI interview coach that listens, analyzes, and gives 
              <span className="font-semibold text-slate-900"> real-time feedback </span> 
              on your tone, clarity, and answer quality.
            </motion.p>

            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
              <Link 
                to="/voice-chat" 
                className="group relative h-14 w-full sm:w-auto overflow-hidden rounded-full bg-slate-900 px-8 py-4 text-white shadow-xl transition-all hover:bg-blue-600 hover:scale-105"
              >
                <div className="relative z-10 flex items-center justify-center gap-2 font-semibold">
                  <span>Start Practice Free</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
                {/* Button Shine Effect */}
                <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent z-0" />
              </Link>
              
              <button className="flex items-center gap-3 px-8 py-4 rounded-full font-semibold text-slate-600 hover:text-slate-900 hover:bg-white/60 transition-all border border-transparent hover:border-slate-200">
                <Play className="w-5 h-5 fill-current text-blue-500" />
                <span>Watch Demo</span>
              </button>
            </motion.div>

            {/* Floating Stats Card */}
            <motion.div 
              variants={fadeInUp}
              className="grid grid-cols-3 gap-4 max-w-4xl mx-auto bg-white/40 backdrop-blur-xl border border-white/60 p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
            >
              {stats.map((stat, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">
                    <stat.icon className="w-3.5 h-3.5 text-blue-600" />
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.section>

          

          {/* --- INTERACTIVE DEMO SECTION --- */}
          <motion.section 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="mb-32"
          >
            <div className="relative bg-white/60 backdrop-blur-2xl rounded-[2.5rem] border border-white p-2 shadow-2xl ring-1 ring-black/5">
              <div className="bg-gradient-to-br from-white via-white to-blue-50/50 rounded-[2rem] overflow-hidden">
                <div className="grid lg:grid-cols-2 gap-12 p-8 md:p-16 items-center">
                  
                  {/* Left: Content */}
                  <div className="space-y-8">
                    <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 shadow-inner">
                      <BrainCircuit className="w-8 h-8" />
                    </div>
                    
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
                      Like a Real Interviewer.<br/>
                      <span className="text-blue-600">But Kinder.</span>
                    </h2>
                    
                    <p className="text-slate-600 text-lg leading-relaxed">
                      Our AI doesn't just ask generic questions. It parses your resume, listens to your answers, and asks 
                      <span className="font-semibold text-slate-900"> contextual follow-up questions </span>
                      just like a hiring manager would.
                    </p>

                    <div className="space-y-4">
                      {['Speech pace analysis', 'Filler word detection (um, ah)', 'STAR method scoring'].map((item, i) => (
                        <motion.div 
                          key={i} 
                          whileHover={{ x: 5 }}
                          className="flex items-center p-3 rounded-xl bg-white border border-slate-100 shadow-sm"
                        >
                          <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mr-3 text-green-600">
                            <CheckCircle className="w-4 h-4" />
                          </div>
                          <span className="text-slate-700 font-medium">{item}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Right: Mockup */}
                  <div className="relative">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-200/50 rounded-full blur-3xl -z-10 animate-pulse" />
                    <ChatMockup />
                  </div>

                </div>
              </div>
            </div>
          </motion.section>

          {/* --- BENTO GRID BENEFITS --- */}
          <section className="mb-32">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-slate-900">Why Top Candidates Choose Us</h2>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {benefits.map((item, index) => (
                <motion.div 
                  key={index}
                  whileHover={{ y: -5 }}
                  className="group relative p-8 bg-white/70 backdrop-blur-lg rounded-3xl border border-white shadow-[0_4px_20px_rgb(0,0,0,0.02)] overflow-hidden"
                >
                  <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${item.color}`} />
                  
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-6 text-white shadow-lg group-hover:scale-110 transition-transform`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                  <p className="text-slate-600 leading-relaxed text-sm">{item.desc}</p>
                  
                  {/* Subtle hover decoration */}
                  <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-blue-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity blur-2xl" />
                </motion.div>
              ))}
            </div>
          </section>

          {/* --- CTA SECTION --- */}
          <motion.section 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="pb-24"
          >
            <div className="relative overflow-hidden bg-slate-900 rounded-[2.5rem] p-12 md:p-24 text-center shadow-2xl">
              {/* Abstract shapes behind CTA */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[100px] pointer-events-none" />
              
              <div className="relative z-10 max-w-3xl mx-auto">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
                  Stop Practicing in the Mirror.
                </h2>
                <p className="text-slate-300 text-lg mb-10 max-w-xl mx-auto">
                  Get unbiased feedback from an AI that knows exactly what hiring managers are looking for.
                </p>
                
                <Link 
                  to="/voice-chat" 
                  className="inline-flex items-center justify-center px-8 py-4 bg-white text-slate-900 rounded-xl font-bold text-lg hover:bg-blue-50 hover:scale-105 transition-all shadow-lg shadow-white/10"
                >
                  <Mic className="w-5 h-5 mr-2 text-blue-600" />
                  Start Mock Interview
                </Link>
                
                <div className="mt-8 flex justify-center items-center gap-4 text-sm text-slate-400">
                  <span className="flex items-center"><CheckCircle className="w-4 h-4 mr-1 text-green-500"/> Free Plan Available</span>
                  <span className="flex items-center"><CheckCircle className="w-4 h-4 mr-1 text-green-500"/> No Credit Card</span>
                </div>
              </div>
            </div>
          </motion.section>

        </div>
      </WavyBackground>
    </div>
  );
};

export default Dashboard;