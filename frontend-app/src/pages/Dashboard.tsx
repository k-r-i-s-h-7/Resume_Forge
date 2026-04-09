/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from 'react';
import { 
  Mic, CheckCircle2, Clock, Users, Shield, 
  TrendingUp, Zap, ArrowRight, Sparkles, 
  BarChart3, BrainCircuit, Play, Menu, X, Star
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

// Assumed imports based on your snippet
import { WavyBackground } from '@/components/Wavy'; 
import { SimulatedVoiceVisualizer } from '@/components/AudioVisualiser';

// --- UI COMPONENTS ---

const Badge = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <div className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 border border-blue-100 text-blue-600 mb-6 shadow-sm", className)}>
    {children}
  </div>
);

const PrimaryButton = ({ children, className, icon: Icon }: { children: React.ReactNode, className?: string, icon?: any }) => (
  <button className={cn(
    "group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-xl bg-blue-600 px-8 font-medium text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:bg-blue-700 hover:shadow-blue-500/40 hover:-translate-y-0.5",
    className
  )}>
    <span>{children}</span>
    {Icon && <Icon className="w-4 h-4 transition-transform group-hover:translate-x-1" />}
  </button>
);

const SecondaryButton = ({ children, icon: Icon }: { children: React.ReactNode, icon?: any }) => (
  <button className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/50 px-8 font-medium text-slate-700 backdrop-blur-sm transition-all hover:bg-white hover:text-blue-600 hover:border-blue-100">
    {Icon && <Icon className="w-4 h-4 fill-current transition-transform" />}
    <span>{children}</span>
  </button>
);

// --- SECTIONS ---

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b border-transparent",
      scrolled ? "bg-white/70 backdrop-blur-xl border-white/20 shadow-sm py-3" : "bg-transparent py-5"
    )}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-slate-900">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <BrainCircuit size={18} />
          </div>
          InterviewAI
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a href="#features" className="hover:text-blue-600 transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-blue-600 transition-colors">How it works</a>
          <a href="#pricing" className="hover:text-blue-600 transition-colors">Pricing</a>
          <Link to="/login" className="text-slate-900 hover:text-blue-600">Sign in</Link>
          <PrimaryButton className="h-10 px-6 text-sm">Get Started</PrimaryButton>
        </div>

        <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-slate-100 overflow-hidden"
          >
            <div className="flex flex-col p-6 gap-4">
              <a href="#features" className="text-slate-600">Features</a>
              <a href="#how-it-works" className="text-slate-600">How it works</a>
              <PrimaryButton className="w-full">Get Started</PrimaryButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const HeroSection = () => {
  return (
    <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          
          {/* Left Content */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:w-1/2 text-center lg:text-left"
          >
            <Badge>
              <Sparkles className="w-3 h-3" />
              <span>v2.0 Now Live: Enhanced Voice Analysis</span>
            </Badge>

            <h1 className="text-5xl lg:text-7xl font-bold text-slate-900 leading-[1.1] tracking-tight mb-6">
              Master your interview <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
                before you walk in.
              </span>
            </h1>

            <p className="text-lg text-slate-600 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Don't leave your dream job to chance. Practice with an AI that listens, analyzes your tone, and gives you the brutal feedback friends won't.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <PrimaryButton icon={ArrowRight}>Simulate Interview</PrimaryButton>
              <SecondaryButton icon={Play}>View Demo</SecondaryButton>
            </div>

            <div className="mt-10 flex items-center justify-center lg:justify-start gap-6 text-sm font-medium text-slate-500">
              <div className="flex -space-x-3">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200" style={{ backgroundImage: `url(https://i.pravatar.cc/100?img=${i + 10})`, backgroundSize: 'cover' }} />
                ))}
              </div>
              <div className="flex flex-col">
                <div className="flex text-yellow-400">
                  {[1,2,3,4,5].map(i => <Star key={i} size={12} fill="currentColor" />)}
                </div>
                <span>Trusted by 10,000+ candidates</span>
              </div>
            </div>
          </motion.div>

          {/* Right Visual - Glass Interface */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:w-1/2 w-full relative"
          >
             {/* Abstract Glow */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] bg-blue-400/20 rounded-full blur-[90px] -z-10" />

            <div className="relative rounded-2xl bg-white/40 backdrop-blur-xl border border-white/60 shadow-2xl shadow-blue-900/5 p-2 ring-1 ring-white/50">
              {/* Window Controls */}
              <div className="absolute top-4 left-4 flex gap-1.5 z-20">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-400/80" />
              </div>

              {/* App Content */}
              <div className="bg-white/50 rounded-xl overflow-hidden border border-white/40">
                {/* Header */}
                <div className="h-12 border-b border-slate-100/50 flex items-center justify-center relative">
                   <span className="text-xs font-semibold text-slate-500">Active Session: Product Design Lead</span>
                </div>

                {/* Visualizer Area */}
                <div className="h-64 flex flex-col items-center justify-center relative p-8">
                   <SimulatedVoiceVisualizer />
                   <p className="mt-6 text-xl font-medium text-slate-800 text-center leading-snug">
                     "Tell me about a time you had to deliver bad news to a stakeholder."
                   </p>
                </div>

                {/* Bottom Bar */}
                <div className="h-16 bg-white/60 border-t border-slate-100 flex items-center justify-between px-6">
                  <div className="flex gap-2 items-center">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-xs font-bold text-slate-500 tracking-wider">REC</span>
                  </div>
                  <div className="flex gap-4">
                     <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-red-50 text-slate-600 hover:text-red-500 transition-colors cursor-pointer">
                        <Mic size={16} />
                     </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Feedback Card */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-slate-100 flex items-center gap-3"
            >
              <div className="bg-green-100 p-2 rounded-lg text-green-600">
                <TrendingUp size={20} />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Pace Analysis</p>
                <p className="text-sm font-bold text-slate-900">Perfect (140 wpm)</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

const LogoStrip = () => (
  <div className="border-y border-white/20 bg-white/10 backdrop-blur-sm py-8">
    <div className="max-w-7xl mx-auto px-6">
      <p className="text-center text-sm font-semibold text-slate-500 mb-6 uppercase tracking-wider opacity-70">Empowering candidates at</p>
      <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
        {['Google', 'Spotify', 'Airbnb', 'Stripe', 'Netflix'].map((brand) => (
          <span key={brand} className="text-xl md:text-2xl font-bold text-slate-800">{brand}</span>
        ))}
      </div>
    </div>
  </div>
);

const FeaturesSection = () => {
  const features = [
    {
      title: "Real-time Voice Analysis",
      description: "Our AI breaks down your speech patterns, filler words, and tonality instantly.",
      icon: Zap,
      colSpan: "md:col-span-2",
      bg: "bg-gradient-to-br from-blue-50 to-white"
    },
    {
      title: "Behavioral Intelligence",
      description: "Questions adapt based on your seniority level and job description.",
      icon: BrainCircuit,
      colSpan: "md:col-span-1",
      bg: "bg-white"
    },
    {
      title: "Confidence Scoring",
      description: "Visual metrics on how confident you sound versus what you say.",
      icon: BarChart3,
      colSpan: "md:col-span-1",
      bg: "bg-white"
    },
    {
      title: "Private & Secure",
      description: "Your voice data is processed locally when possible and encrypted in transit.",
      icon: Shield,
      colSpan: "md:col-span-2",
      bg: "bg-gradient-to-br from-purple-50 to-white"
    }
  ];

  return (
    <section id="features" className="py-24 max-w-7xl mx-auto px-6">
      <div className="text-center mb-16">
        <Badge>Features</Badge>
        <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">The Unfair Advantage</h2>
        <p className="text-slate-600 max-w-2xl mx-auto text-lg">Everything you need to turn interview anxiety into a competitive edge.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map((feature, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className={cn(
              "group relative overflow-hidden rounded-3xl p-8 border border-white/60 shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(37,99,235,0.1)] transition-all duration-300",
              feature.colSpan,
              feature.bg,
              "backdrop-blur-xl bg-opacity-60"
            )}
          >
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mb-6 shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
              <feature.icon className="text-blue-600 w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">{feature.title}</h3>
            <p className="text-slate-600 leading-relaxed">{feature.description}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

const CTASection = () => (
  <section className="py-20 px-6">
    <div className="max-w-5xl mx-auto relative overflow-hidden rounded-[2.5rem] bg-blue-600 text-white shadow-2xl shadow-blue-900/20">
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400 rounded-full blur-[100px] opacity-50 translate-x-1/2 -translate-y-1/2"></div>
      
      <div className="relative z-10 flex flex-col items-center text-center p-12 md:p-20">
        <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Ready to ace your next interview?</h2>
        <p className="text-blue-100 text-lg md:text-xl max-w-2xl mb-10">
          Join thousands of candidates who secured their dream roles using our AI simulation.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <button className="h-14 px-8 rounded-full bg-white text-blue-600 font-bold hover:bg-blue-50 transition-colors shadow-lg">
            Start Free Practice
          </button>
          <button className="h-14 px-8 rounded-full border border-blue-400 bg-blue-700/50 text-white font-semibold hover:bg-blue-700 transition-colors backdrop-blur-md">
            View Pricing
          </button>
        </div>
        <p className="mt-6 text-sm text-blue-200/80">No credit card required • Cancel anytime</p>
      </div>
    </div>
  </section>
);

const Footer = () => (
  <footer className="bg-white/40 backdrop-blur-md border-t border-white/40 pt-16 pb-8">
    <div className="max-w-7xl mx-auto px-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 font-bold text-xl text-slate-900 mb-4">
            <div className="w-6 h-6 bg-blue-600 rounded-md flex items-center justify-center text-white">
              <BrainCircuit size={14} />
            </div>
            InterviewAI
          </div>
          <p className="text-sm text-slate-500 mb-6">
            The world's most advanced AI interview simulator. Built for ambitious candidates.
          </p>
        </div>
        
        <div>
          <h4 className="font-bold text-slate-900 mb-4">Product</h4>
          <ul className="space-y-2 text-sm text-slate-600">
            <li><a href="#" className="hover:text-blue-600">Features</a></li>
            <li><a href="#" className="hover:text-blue-600">Pricing</a></li>
            <li><a href="#" className="hover:text-blue-600">Success Stories</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-slate-900 mb-4">Company</h4>
          <ul className="space-y-2 text-sm text-slate-600">
            <li><a href="#" className="hover:text-blue-600">About</a></li>
            <li><a href="#" className="hover:text-blue-600">Blog</a></li>
            <li><a href="#" className="hover:text-blue-600">Careers</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-slate-900 mb-4">Legal</h4>
          <ul className="space-y-2 text-sm text-slate-600">
            <li><a href="#" className="hover:text-blue-600">Privacy</a></li>
            <li><a href="#" className="hover:text-blue-600">Terms</a></li>
          </ul>
        </div>
      </div>
      
      <div className="border-t border-slate-200/60 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-xs text-slate-400">© 2024 InterviewAI Inc. All rights reserved.</p>
        <div className="flex gap-4">
          {/* Social icons placeholders */}
          <div className="w-5 h-5 bg-slate-200 rounded-full" />
          <div className="w-5 h-5 bg-slate-200 rounded-full" />
          <div className="w-5 h-5 bg-slate-200 rounded-full" />
        </div>
      </div>
    </div>
  </footer>
);

// --- MAIN PAGE LAYOUT ---

const Dashboard = () => {
  return (
    <div className="min-h-screen relative overflow-hidden font-sans selection:bg-blue-200 selection:text-blue-900">
      
      {/* STRICT CONSTRAINT: Kept WavyBackground exactly as requested.
         All new content is nested inside to sit on top of the animation.
      */}
      <WavyBackground
        colors={["#A3E2FF", "#0533FF", "#00B7FF", "#00B7FF", "#0533FF"]}
        transparentBackground={true}
        waveWidth={50}
        blur={10}
        speed={0.001}
        waveOpacity={0.4}
        containerClassName="min-h-screen"
        className="pb-0"
      >
        {/* <Navbar /> */}
        <HeroSection />
        <LogoStrip />
        <FeaturesSection />
        <CTASection />
        <Footer />
      </WavyBackground>
    </div>
  );
};

export default Dashboard;