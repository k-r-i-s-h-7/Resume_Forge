/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState, useRef } from 'react';
import { 
  Mic, CheckCircle, Clock, Users, Award, Shield, 
  TrendingUp, Target, Zap, ArrowRight, Sparkles, 
  BarChart3, BrainCircuit, Play, Pause, Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { WavyBackground } from '@/components/Wavy'; // Assuming this path exists
import { motion, useScroll, useTransform, useInView, useSpring } from 'framer-motion';

// --- Sub-Components ---

// 1. Animated Counter for Stats
const Counter = ({ value, label, icon: Icon, delay }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  // Extract number if possible, logic simplified for demo
  const numericValue = parseInt(value.replace(/\D/g, '')) || 0;
  const suffix = value.replace(/[0-9]/g, '');
  
  return (
    <motion.div 
      ref={ref}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={isInView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.5, delay: delay }}
      className="flex flex-col items-center justify-center p-4"
    >
      <div className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight flex items-baseline">
        {isInView ? (
            <CountingNumber end={numericValue} duration={2} />
        ) : (
            <span>0</span>
        )}
        <span>{suffix}</span>
      </div>
      <div className="text-xs md:text-sm font-semibold text-slate-500 uppercase tracking-wide mt-2 flex items-center gap-1.5 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
        <Icon className="w-3 h-3 text-blue-600" />
        {label}
      </div>
    </motion.div>
  );
};

const CountingNumber = ({ end, duration }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const increment = end / (duration * 60);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.ceil(start));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [end, duration]);
  return <span>{count}</span>;
};

// 2. Dynamic Audio Visualizer
const AudioVisualizer = () => {
  return (
    <div className="flex gap-1.5 justify-center items-center h-16 w-full px-8">
      {[...Array(7)].map((_, i) => (
        <motion.div
          key={i}
          className="w-2 bg-gradient-to-t from-blue-600 to-cyan-400 rounded-full"
          animate={{
            height: [15, Math.random() * 40 + 20, 15],
          }}
          transition={{
            duration: 0.5,
            repeat: Infinity,
            repeatType: "reverse",
            delay: i * 0.1,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
};

// 3. Interactive Tilt Card
const TiltCard = ({ children, className }) => {
  return (
    <motion.div
      whileHover={{ y: -10, rotateX: 2, rotateY: 2 }}
      transition={{ type: "spring", stiffness: 300 }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// --- Main Component ---

const Dashboard = () => {
  const { scrollYProgress } = useScroll();
  const yRange = useTransform(scrollYProgress, [0, 1], [0, -100]);

  const stats = [
    { value: '10000+', label: 'Interviews Aced', icon: Users },
    { value: '95%', label: 'Success Rate', icon: TrendingUp },
    { value: '24/7', label: 'AI Availability', icon: Clock }
  ];

  const benefits = [
    {
      title: "Eliminate Luck",
      desc: "Stop hoping for easy questions. Our AI throws curveballs to prepare you for the worst-case scenario.",
      icon: Target,
      color: "bg-red-50 text-red-600 border-red-100"
    },
    {
      title: "Pinpoint Weaknesses",
      desc: "Receive granular data on filler words, tone confidence, and answer structure immediately after speaking.",
      icon: BarChart3,
      color: "bg-blue-50 text-blue-600 border-blue-100"
    },
    {
      title: "Build Muscle Memory",
      desc: "Repetition is the mother of skill. Practice the same answer 50 times until it flows naturally.",
      icon: Shield,
      color: "bg-emerald-50 text-emerald-600 border-emerald-100"
    }
  ];

  const steps = [
    { id: "01", title: "Simulate", desc: "Voice-to-voice AI interviews that feel 100% human.", icon: Mic },
    { id: "02", title: "Analyze", desc: "Get a breakdown of your speech, tone, and answers.", icon: BrainCircuit },
    { id: "03", title: "Improve", desc: "Re-take interviews with targeted feedback loops.", icon: Sparkles }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden font-sans selection:bg-cyan-200 selection:text-blue-900 bg-white">
      
      {/* Wavy Background - Kept Exactly as requested */}
      <WavyBackground
        colors={["#A3E2FF", "#1D3FFF", "#22d3ee", "#00B7FF", "#0533FF"]}
        transparentBackground={true}
        waveWidth={50}
        blur={10}
        speed={0.001}
        waveOpacity={0.50}
        containerClassName="min-h-screen fixed inset-0 z-0"
        className="pb-20"
      />

      {/* Main Content Wrapper */}
      <div className="relative z-10 w-full overflow-x-hidden">
        
        {/* Navbar Spacer */}
        <div className="w-full h-20" />

        <div className="max-w-6xl mx-auto px-6 pb-20">
          
          {/* --- HERO SECTION --- */}
          <section className="text-center mb-32 pt-10 relative">
            
            {/* Animated Pill Badge */}
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-white/60 backdrop-blur-xl border border-blue-200/50 text-blue-700 px-5 py-2 rounded-full text-sm font-bold shadow-sm mb-8 hover:bg-white/80 transition-all hover:scale-105 cursor-default"
            >
              <Sparkles className="w-4 h-4 text-cyan-500 fill-cyan-500 animate-pulse" />
              <span className="bg-gradient-to-r from-blue-700 to-cyan-600 bg-clip-text text-transparent">
                New: AI Behavioral Analysis
              </span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, type: "spring" }}
              className="text-6xl md:text-8xl font-extrabold text-slate-900 mb-8 tracking-tight leading-[1] relative"
            >
              Master The <br />
              <span className="relative inline-block">
                <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 animate-gradient-x bg-[length:200%_auto]">
                  Conversation
                </span>
                {/* Underline Decoration */}
                <motion.svg 
                  viewBox="0 0 200 9" 
                  className="absolute -bottom-2 left-0 w-full h-3 z-0 opacity-40 text-cyan-300 fill-current"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.5, duration: 1 }}
                >
                  <path d="M2.00025 6.99996C18.5002 3.99996 83.5002 0.499955 198.001 1.99996" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
                </motion.svg>
              </span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="text-xl md:text-2xl text-slate-600 max-w-2xl mx-auto leading-relaxed mb-12 font-medium"
            >
              Turn interview anxiety into <span className="text-slate-900 font-bold decoration-blue-300 underline decoration-4 underline-offset-4">competitive advantage</span>. 
              Practice with an AI that listens, reacts, and teaches you to win.
            </motion.p>

            {/* Interactive Hero Buttons */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-5 mb-20"
            >
              <Link to="/voice-chat" className="group relative">
                <div className="absolute -inset-1 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-400 opacity-75 blur transition duration-200 group-hover:opacity-100" />
                <button className="relative flex h-14 items-center gap-3 rounded-xl bg-slate-900 px-8 text-lg font-semibold text-white transition duration-200 hover:bg-slate-800">
                  <Mic className="w-5 h-5 text-cyan-400" />
                  Start Practice
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </button>
              </Link>
              
              <button className="h-14 px-8 rounded-xl font-semibold text-slate-700 hover:text-blue-700 bg-white/60 hover:bg-white border border-white hover:border-blue-100 backdrop-blur-md transition-all flex items-center shadow-sm hover:shadow-md">
                <Play className="w-5 h-5 mr-2 fill-current" />
                Watch Demo
              </button>
            </motion.div>

            {/* Glass Stats Bar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:divide-x divide-slate-200/50 max-w-4xl mx-auto bg-white/40 backdrop-blur-2xl border border-white/60 p-4 rounded-3xl shadow-[0_8px_40px_rgb(0,0,0,0.04)]">
              {stats.map((stat, index) => (
                <Counter key={index} {...stat} delay={0.6 + (index * 0.1)} />
              ))}
            </div>
          </section>


          {/* --- INTERACTIVE DEMO (Bento) --- */}
          <section className="mb-32">
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="bg-gradient-to-br from-white/80 to-blue-50/50 backdrop-blur-xl rounded-[2.5rem] border border-white p-2 shadow-2xl ring-1 ring-black/5 overflow-hidden"
            >
              <div className="grid lg:grid-cols-12 gap-0 lg:gap-8 items-center bg-white/40 rounded-[2rem] overflow-hidden">
                
                {/* Left: Content */}
                <div className="lg:col-span-5 p-10 md:p-14 flex flex-col justify-center">
                  <div className="flex items-center gap-3 mb-6">
                     <span className="flex h-3 w-3 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                     </span>
                     <span className="text-sm font-bold text-blue-600 uppercase tracking-wider">Live Analysis</span>
                  </div>
                  
                  <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 leading-tight">
                    More Than Just <br />
                    <span className="text-blue-600">Conversation.</span>
                  </h2>
                  
                  <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                    While you speak, our AI engine analyzes 50+ data points including pacing, confidence score, and keyword relevance.
                  </p>

                  <ul className="space-y-4 mb-10">
                    {[
                        {text: 'Real-time sentiment tracking', icon: Activity},
                        {text: 'Filler word detection', icon: Mic},
                        {text: 'Answer structure scoring', icon: Target}
                    ].map((item, i) => (
                      <motion.li 
                        key={i} 
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.2 }}
                        className="flex items-center text-slate-700 font-medium bg-white/50 p-3 rounded-xl border border-transparent hover:border-blue-100 hover:bg-white transition-colors cursor-default"
                      >
                        <div className="bg-blue-100 p-1.5 rounded-lg mr-3">
                           <item.icon className="w-4 h-4 text-blue-600" />
                        </div>
                        {item.text}
                      </motion.li>
                    ))}
                  </ul>

                  <button className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 bg-slate-900 hover:bg-blue-600 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-blue-600/25">
                    Experience It Now
                  </button>
                </div>

                {/* Right: Abstract Visualization */}
                <div className="lg:col-span-7 h-full min-h-[400px] bg-slate-900 relative overflow-hidden flex items-center justify-center p-8">
                  {/* Grid Background */}
                  <div className="absolute inset-0 opacity-20 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:30px_30px]"></div>
                  
                  {/* Glowing Orbs */}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500 rounded-full blur-[100px] opacity-20 animate-pulse"></div>
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-600 rounded-full blur-[100px] opacity-30"></div>

                  {/* The Interface Card */}
                  <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    whileInView={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="relative z-10 w-full max-w-md bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6 shadow-2xl"
                  >
                    {/* Fake Header */}
                    <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-4">
                      <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-400"></div>
                        <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                        <div className="w-3 h-3 rounded-full bg-green-400"></div>
                      </div>
                      <div className="text-xs text-white/50 font-mono">REC • 00:42</div>
                    </div>

                    {/* Central Audio Visualizer */}
                    <div className="py-8 flex flex-col items-center justify-center">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400 p-[2px] mb-6 shadow-lg shadow-cyan-500/30">
                            <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center">
                                <Mic className="w-8 h-8 text-white" />
                            </div>
                        </div>
                        <AudioVisualizer />
                        <p className="text-cyan-200 text-sm mt-4 font-medium animate-pulse">Listening to your response...</p>
                    </div>

                    {/* Fake Metrics */}
                    <div className="grid grid-cols-2 gap-3 mt-6">
                        <div className="bg-slate-800/50 rounded-lg p-3 border border-white/5">
                            <div className="text-xs text-slate-400 mb-1">Clarity</div>
                            <div className="text-lg font-bold text-white">98%</div>
                            <div className="w-full bg-slate-700 h-1 rounded-full mt-2">
                                <div className="bg-green-400 h-1 rounded-full w-[98%]"></div>
                            </div>
                        </div>
                        <div className="bg-slate-800/50 rounded-lg p-3 border border-white/5">
                            <div className="text-xs text-slate-400 mb-1">Pace</div>
                            <div className="text-lg font-bold text-white">Normal</div>
                             <div className="w-full bg-slate-700 h-1 rounded-full mt-2">
                                <div className="bg-blue-400 h-1 rounded-full w-[70%]"></div>
                            </div>
                        </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </section>


          {/* --- VALUE PROPOSITION (Hover Reveal Cards) --- */}
          <section className="mb-32">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-slate-900 tracking-tight">Why Smart Candidates Use Us</h2>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {benefits.map((item, index) => (
                <TiltCard key={index} className="group relative p-1 rounded-2xl bg-gradient-to-b from-white to-white/50 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-300">
                  {/* Animated Border Gradient on Hover via CSS/Parent */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-400 to-cyan-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-sm"></div>
                  
                  <div className="bg-white/90 backdrop-blur-xl h-full p-8 rounded-xl border border-white/50">
                    <div className={`w-14 h-14 ${item.color} rounded-xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                      <item.icon className="w-7 h-7" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                    <p className="text-slate-600 leading-relaxed text-sm">
                      {item.desc}
                    </p>
                  </div>
                </TiltCard>
              ))}
            </div>
          </section>


          {/* --- HOW IT WORKS (Animated Timeline) --- */}
          <section className="mb-32 max-w-5xl mx-auto">
            <div className="text-center mb-16">
                 <h2 className="text-3xl font-bold text-slate-900">Your Path to Mastery</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-8 relative">
              {/* Connector Line */}
              <div className="hidden md:block absolute top-12 left-0 w-full h-[3px] bg-slate-100 z-0 rounded-full">
                 <motion.div 
                    className="h-full bg-gradient-to-r from-blue-400 to-blue-600 origin-left"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    transition={{ duration: 1.5, ease: "easeInOut" }}
                 />
              </div>

              {steps.map((step, index) => (
                <motion.div 
                    key={index} 
                    className="relative z-10 text-center group"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.3 }}
                >
                  <div className="relative w-24 h-24 mx-auto mb-6">
                      <div className="absolute inset-0 bg-blue-600 rounded-full blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500"></div>
                      <div className="relative w-full h-full bg-white rounded-full border-4 border-slate-50 shadow-lg flex items-center justify-center group-hover:border-blue-100 group-hover:-translate-y-2 transition-all duration-300">
                        <step.icon className="w-8 h-8 text-blue-600" />
                      </div>
                      <div className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] font-bold py-1 px-2 rounded-full border-2 border-white">
                        {step.id}
                      </div>
                  </div>
                  
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-slate-600 text-sm px-4 leading-relaxed">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </section>


          {/* --- FINAL CTA --- */}
          <section className="text-center">
            <motion.div 
                whileHover={{ scale: 1.01 }}
                className="bg-gradient-to-br from-slate-900 to-blue-900 rounded-[2.5rem] p-12 md:p-24 border border-white/10 shadow-2xl relative overflow-hidden"
            >
              {/* Background Decorations */}
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
              <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-cyan-500/20 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/3"></div>

              <div className="relative z-10 max-w-3xl mx-auto">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
                  Ready to Master the Interview?
                </h2>
                <p className="text-xl text-blue-100/80 mb-12 font-light">
                  Join thousands of candidates who turned their anxiety into their biggest competitive advantage.
                </p>
                
                <Link 
                  to="/voice-chat"
                  className="inline-flex items-center gap-2 bg-white text-blue-900 px-10 py-5 rounded-2xl font-bold text-lg hover:bg-blue-50 transition-all shadow-xl shadow-blue-900/50 hover:shadow-blue-900/70 hover:-translate-y-1"
                >
                  <Zap className="w-5 h-5 fill-current" />
                  Start Free Practice Now
                </Link>
                <p className="mt-8 text-sm text-blue-200/60 font-medium tracking-wide uppercase">No credit card required • Immediate feedback</p>
              </div>
            </motion.div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;