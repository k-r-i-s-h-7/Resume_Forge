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
  <div className={cn("inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-50/80 backdrop-blur-sm border border-blue-200/50 text-blue-700 mb-6 shadow-sm", className)}>
    {children}
  </div>
);

const PrimaryButton = ({ children, className, icon: Icon }: { children: React.ReactNode, className?: string, icon?: any }) => (
  <button className={cn(
    "group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-xl bg-blue-600 px-8 font-medium text-white shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] transition-all duration-300 hover:bg-blue-700 hover:shadow-[0_6px_20px_rgba(37,99,235,0.23)] hover:-translate-y-0.5",
    className
  )}>
    <span>{children}</span>
    {Icon && <Icon className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />}
  </button>
);

const SecondaryButton = ({ children, icon: Icon }: { children: React.ReactNode, icon?: any }) => (
  <button className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200/60 bg-white/60 px-8 font-medium text-slate-700 backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-blue-600 hover:border-blue-200 hover:shadow-sm">
    {Icon && <Icon className="w-4 h-4 fill-current transition-transform duration-300" />}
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
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b",
      scrolled ? "bg-white/80 backdrop-blur-xl border-slate-200/50 shadow-sm py-3" : "bg-transparent border-transparent py-5"
    )}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-slate-900">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center border border-blue-100 bg-blue-50 shadow-sm">
            <BrainCircuit size={18} strokeWidth={2} className="text-blue-600" />
          </div>
          PrepifyX
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a href="#features" className="hover:text-blue-600 transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-blue-600 transition-colors">How it works</a>
          <a href="#pricing" className="hover:text-blue-600 transition-colors">Pricing</a>
          <div className="h-4 w-[1px] bg-slate-200"></div>
          <Link to="/login" className="text-slate-900 hover:text-blue-600 transition-colors">Sign in</Link>
          <PrimaryButton className="h-10 px-6 text-sm">Get Started</PrimaryButton>
        </div>

        <button className="md:hidden text-slate-600" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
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
            className="md:hidden bg-white/95 backdrop-blur-xl border-b border-slate-100 overflow-hidden"
          >
            <div className="flex flex-col p-6 gap-4">
              <a href="#features" className="text-slate-600 font-medium">Features</a>
              <a href="#how-it-works" className="text-slate-600 font-medium">How it works</a>
              <Link to="/login" className="text-slate-600 font-medium">Sign in</Link>
              <PrimaryButton className="w-full mt-2">Get Started</PrimaryButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const HeroSection = () => {
  return (
    <div className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-12">

          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="lg:w-[55%] text-center lg:text-left z-10"
          >
            <Badge>
              <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
              <span>v2.0 Now Live: Enhanced Voice Analysis</span>
            </Badge>

            <h1 className="text-5xl lg:text-[4.5rem] font-extrabold text-slate-900 leading-[1.1] tracking-tight mb-6">
              Master your interview <br className="hidden lg:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
                before you walk in.
              </span>
            </h1>

            <p className="text-lg text-slate-600 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Don't leave your dream job to chance. Practice with an AI that listens, analyzes your tone, and gives you the brutal feedback friends won't.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <PrimaryButton icon={(props: any) => <ArrowRight {...props} strokeWidth={2} />}>
                Simulate Interview
              </PrimaryButton>
              <SecondaryButton icon={(props: any) => <Play {...props} strokeWidth={2} />}>
                View Demo
              </SecondaryButton>
            </div>

            <div className="mt-12 flex items-center justify-center lg:justify-start gap-5 text-sm font-medium text-slate-600">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-9 h-9 rounded-full border-2 border-white bg-slate-200 shadow-sm" style={{ backgroundImage: `url(https://i.pravatar.cc/100?img=${i + 10})`, backgroundSize: 'cover' }} />
                ))}
              </div>
              <div className="flex flex-col items-start">
                <div className="flex text-amber-400 gap-0.5 mb-0.5">
                  {[1, 2, 3, 4, 5].map(i => <Star key={i} size={14} fill="currentColor" strokeWidth={0} />)}
                </div>
                <span className="text-slate-500">Trusted by 10,000+ candidates</span>
              </div>
            </div>
          </motion.div>

          {/* Right Visual - Glass Interface */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="lg:w-[45%] w-full relative z-10"
          >
            {/* Soft Ambient Glow Behind App */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-blue-400/20 rounded-[3rem] blur-[80px] -z-10" />

            <div className="relative rounded-[1.5rem] bg-white/70 backdrop-blur-xl border border-white shadow-[0_8px_32px_rgba(0,0,0,0.08)] p-2">
              {/* Window Controls */}
              <div className="absolute top-4 left-4 flex gap-2 z-20">
                <div className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E]" />
                <div className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123]" />
                <div className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29]" />
              </div>

              {/* App Content */}
              <div className="bg-slate-50/50 rounded-xl overflow-hidden border border-slate-200/50">
                {/* Header */}
                <div className="h-12 border-b border-slate-200/50 flex items-center justify-center bg-white/50">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Session: Product Design Lead</span>
                </div>

                {/* Visualizer Area */}
                <div className="h-72 flex flex-col items-center justify-center relative p-8 overflow-hidden bg-white/30">
                  {/* Clean Static Background - Replaced the breaking scale animation */}
                  <div
                    className="absolute inset-0 bg-cover bg-center opacity-[0.03] mix-blend-multiply"
                    style={{ backgroundImage: 'url(/Interviewer_image.png)' }}
                  />

                  <div className="relative z-10 w-full flex flex-col items-center">
                    <SimulatedVoiceVisualizer />
                    <p className="mt-8 text-xl font-medium text-slate-800 text-center leading-snug drop-shadow-sm max-w-sm">
                      "Tell me about a time you had to deliver bad news to a stakeholder."
                    </p>
                  </div>
                </div>

                {/* Bottom Bar */}
                <div className="h-16 bg-white/80 border-t border-slate-200/50 flex items-center justify-between px-6 backdrop-blur-sm">
                  <div className="flex gap-2.5 items-center">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
                    <span className="text-xs font-bold text-slate-500 tracking-wider">02:14</span>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 hover:bg-blue-100 transition-colors cursor-pointer border border-blue-100">
                      <Mic size={20} strokeWidth={2} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Feedback Card */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-6 -left-8 bg-white p-4 rounded-2xl shadow-[0_12px_30px_rgb(0,0,0,0.12)] border border-slate-100 flex items-center gap-3 z-20"
            >
              <div className="text-blue-600 bg-blue-50 border border-blue-100 p-2.5 rounded-xl">
                <TrendingUp size={20} strokeWidth={2} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Pace Analysis</p>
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
  <div className="border-y border-slate-200/50 bg-white/40 backdrop-blur-md py-10 relative z-10">
    <div className="max-w-7xl mx-auto px-6">
      <p className="text-center text-xs font-bold text-slate-400 mb-8 uppercase tracking-widest">Empowering candidates at world-class companies</p>
      <div className="flex justify-center items-center opacity-60 hover:opacity-100 grayscale hover:grayscale-0 transition-all duration-500 max-w-4xl mx-auto">
        <img src="/assets/tech_logos_strip.png" alt="Trusted tech companies" className="w-full h-auto object-contain max-h-12" />
      </div>
    </div>
  </div>
);

const FeaturesSection = () => {
  const features = [
    {
      title: "Real-time Voice Analysis",
      description: "Our AI breaks down your speech patterns, filler words, and tonality instantly, giving you actionable feedback mid-sentence.",
      icon: Zap,
      colSpan: "md:col-span-2",
      bg: "bg-gradient-to-br from-blue-50/80 to-white"
    },
    {
      title: "Behavioral Intel",
      description: "Questions adapt dynamically based on your seniority level.",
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
      bg: "bg-gradient-to-br from-slate-50 to-white"
    }
  ];

  return (
    <section id="features" className="py-24 max-w-7xl mx-auto px-6 relative z-10">
      <div className="text-center mb-16">
        <Badge>Features</Badge>
        <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">The Unfair Advantage</h2>
        <p className="text-slate-600 max-w-2xl mx-auto text-lg leading-relaxed">Everything you need to turn interview anxiety into a competitive edge.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map((feature, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ delay: idx * 0.1, duration: 0.5 }}
            className={cn(
              "group relative overflow-hidden rounded-[2rem] p-8 lg:p-10 border border-slate-200/60 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300",
              feature.colSpan,
              feature.bg
            )}
          >
            {idx === 0 && (
              <div className="absolute top-0 right-0 w-2/5 h-full opacity-0 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none">
                <img src="/assets/ai_analysis_illustration.png" alt="" className="w-full h-full object-cover object-right" />
              </div>
            )}
            <div className="relative z-10 h-full flex flex-col">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 bg-white border border-slate-100 shadow-sm text-blue-600 transition-colors duration-300 group-hover:bg-blue-600 group-hover:text-white">
                <feature.icon className="w-6 h-6" strokeWidth={2} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3">{feature.title}</h3>
              <p className="text-slate-600 leading-relaxed text-base mt-auto">{feature.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

const CTASection = () => (
  <section className="py-24 px-6 relative z-10">
    <div className="max-w-5xl mx-auto relative overflow-hidden rounded-[2.5rem] bg-blue-600 shadow-2xl shadow-blue-900/20">
      {/* Clean Premium Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-blue-700" />
      <div className="absolute top-0 right-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.08] mix-blend-overlay"></div>
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-400 rounded-full blur-[80px] opacity-60"></div>
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-cyan-400 rounded-full blur-[100px] opacity-40"></div>

      <div className="relative z-10 flex flex-col items-center text-center p-12 md:p-20">
        <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight text-white">Ready to ace your next interview?</h2>
        <p className="text-blue-100 text-lg max-w-2xl mb-10 leading-relaxed">
          Join thousands of candidates who secured their dream roles using our AI simulation.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <button className="h-14 px-8 rounded-xl bg-white text-blue-600 font-bold hover:bg-blue-50 transition-colors shadow-lg shadow-black/10 w-full sm:w-auto">
            Start Free Practice
          </button>
          <button className="h-14 px-8 rounded-xl border border-blue-300/30 bg-blue-500/20 text-white font-semibold hover:bg-blue-500/40 transition-colors backdrop-blur-md w-full sm:w-auto">
            View Pricing
          </button>
        </div>
        <p className="mt-6 text-sm text-blue-200/80 font-medium">No credit card required • Cancel anytime</p>
      </div>
    </div>
  </section>
);

const Footer = () => (
  <footer className="bg-white/70 backdrop-blur-xl border-t border-slate-200/60 pt-20 pb-10 relative z-10">
    <div className="max-w-7xl mx-auto px-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-16">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 font-bold text-xl text-slate-900 mb-4">
            <div className="w-7 h-7 rounded-lg border border-blue-100 bg-blue-50 flex items-center justify-center">
              <BrainCircuit size={16} strokeWidth={2} className="text-blue-600" />
            </div>
            PrepifyX
          </div>
          <p className="text-sm text-slate-500 leading-relaxed">
            The world's most advanced AI interview simulator. Built for ambitious candidates.
          </p>
        </div>

        <div>
          <h4 className="font-bold text-slate-900 mb-6">Product</h4>
          <ul className="space-y-4 text-sm text-slate-600">
            <li><a href="#" className="hover:text-blue-600 transition-colors">Features</a></li>
            <li><a href="#" className="hover:text-blue-600 transition-colors">Pricing</a></li>
            <li><a href="#" className="hover:text-blue-600 transition-colors">Success Stories</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-slate-900 mb-6">Company</h4>
          <ul className="space-y-4 text-sm text-slate-600">
            <li><a href="#" className="hover:text-blue-600 transition-colors">About</a></li>
            <li><a href="#" className="hover:text-blue-600 transition-colors">Blog</a></li>
            <li><a href="#" className="hover:text-blue-600 transition-colors">Careers</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-slate-900 mb-6">Legal</h4>
          <ul className="space-y-4 text-sm text-slate-600">
            <li><Link to="/privacy" className="hover:text-blue-600 transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-blue-600 transition-colors">Terms of Service</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-sm text-slate-500">© 2024 PrepifyX Inc. All rights reserved.</p>
        <div className="flex gap-3">
          <div className="w-8 h-8 bg-slate-100 hover:bg-slate-200 transition-colors rounded-full cursor-pointer" />
          <div className="w-8 h-8 bg-slate-100 hover:bg-slate-200 transition-colors rounded-full cursor-pointer" />
          <div className="w-8 h-8 bg-slate-100 hover:bg-slate-200 transition-colors rounded-full cursor-pointer" />
        </div>
      </div>
    </div>
  </footer>
);

// --- MAIN PAGE LAYOUT ---

const Dashboard = () => {
  return (
    <div className="min-h-screen relative overflow-hidden font-sans selection:bg-blue-200 selection:text-blue-900 bg-slate-50">
      <WavyBackground
        colors={["#A3E2FF", "#0533FF", "#00B7FF", "#00B7FF", "#0533FF"]}
        transparentBackground={true}
        waveWidth={50}
        blur={10}
        speed={0.001}
        waveOpacity={0.15} /* Reduced slightly so text stays highly legible */
        containerClassName="min-h-screen"
        className="pb-0"
      >
        <Navbar />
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