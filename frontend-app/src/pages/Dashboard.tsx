/* eslint-disable @typescript-eslint/no-unused-vars */
// Enhanced Professional Dashboard Component with Matte Blue Color Scheme
import React from 'react';
import { 
  Mic, CheckCircle, Clock, Users, Award, Shield, 
  TrendingUp, Target, Zap, ArrowRight, Sparkles, 
  BarChart3, BrainCircuit, ChevronRight 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { WavyBackground } from '@/components/Wavy';

const Dashboard = () => {
  const stats = [
    { value: '10k+', label: 'Interviews Ace', icon: Users },
    { value: '95%', label: 'Success Rate', icon: TrendingUp },
    { value: '24/7', label: 'AI Availability', icon: Clock }
  ];

  const benefits = [
    {
      title: "Eliminate Luck",
      desc: "Stop hoping for good questions. Prepare for the tough ones.",
      icon: Target,
    },
    {
      title: "Pinpoint Weaknesses",
      desc: "Get granular data on exactly where you lose points.",
      icon: BarChart3,
    },
    {
      title: "Build Confidence",
      desc: "Repetition is the mother of skill. Practice until it's natural.",
      icon: Shield,
    }
  ];

  const steps = [
    {
      id: "01",
      title: "Simulate",
      desc: "Voice-to-voice AI interviews that feel 100% human.",
      icon: Mic
    },
    {
      id: "02",
      title: "Analyze",
      desc: "Get a breakdown of your speech, tone, and answers.",
      icon: BrainCircuit
    },
    {
      id: "03",
      title: "Improve",
      desc: "Re-take interviews with targeted feedback loops.",
      icon: Sparkles
    }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden font-sans selection:bg-blue-100 selection:text-blue-900">
      
      {/* Wavy Background - Kept exactly as requested */}
      <WavyBackground
        colors={["#A3E2FF", "#1D3FFF", "#22d3ee", "#00B7FF", "#0533FF"]}
        transparentBackground={true}
        waveWidth={50}
        blur={10}
        speed={0.001}
        waveOpacity={0.50}
        containerClassName="min-h-screen"
        className="pb-20"
      >
        
        {/* Navbar / Top spacer */}
        <div className="w-full h-20" />

        {/* Main Content Wrapper - Using max-w-6xl for a tighter, more professional column */}
        <div className="relative z-10 max-w-6xl mx-auto px-6">
          
          {/* --- HERO SECTION --- */}
          <section className="text-center mb-24 pt-10">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-md border border-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-semibold shadow-sm mb-8 hover:bg-white transition-colors cursor-default">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI-Powered Interview Mastery</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-slate-900 mb-6 tracking-tight leading-[1.1]">
              Beat Interview Luck <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-400">
                Through Mastery
              </span>
            </h1>
            
            <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed mb-10 font-normal">
              Don't leave your career to chance. Practice with realistic AI, 
              uncover your blind spots, and walk into your next interview with 
              <span className="text-slate-900 font-semibold"> unshakable confidence.</span>
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link 
                to="/voice-chat" 
                className="group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-xl bg-blue-600 px-8 font-medium text-white transition-all duration-300 hover:bg-blue-700 hover:ring-4 hover:ring-blue-200 hover:ring-offset-2"
              >
                <span className="mr-2">Start Practice Interview</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              
              <button className="h-12 px-8 rounded-xl font-medium text-slate-600 hover:text-slate-900 hover:bg-white/50 border border-transparent hover:border-slate-200 transition-all flex items-center">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center mr-2">
                  <div className="w-0 h-0 border-t-[4px] border-t-transparent border-l-[6px] border-l-blue-600 border-b-[4px] border-b-transparent ml-0.5"></div>
                </div>
                Watch Demo
              </button>
            </div>

            {/* Stats Bar - Professional Floating Card */}
            <div className="grid grid-cols-3 gap-4 md:gap-12 max-w-3xl mx-auto bg-white/70 backdrop-blur-xl border border-white/50 p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              {stats.map((stat, index) => (
                <div key={index} className="flex flex-col items-center justify-center">
                  <div className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">{stat.value}</div>
                  <div className="text-xs md:text-sm font-medium text-slate-500 uppercase tracking-wide mt-1 flex items-center gap-1">
                    <stat.icon className="w-3 h-3 md:w-4 md:h-4 text-blue-500" />
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </section>


          {/* --- FEATURE HIGHLIGHT (The "Bento" Grid) --- */}
          <section className="mb-24">
            <div className="bg-white/60 backdrop-blur-2xl rounded-[2rem] border border-white/60 p-2 shadow-xl ring-1 ring-black/5">
              <div className="bg-white/50 rounded-[1.5rem] overflow-hidden border border-white/50">
                <div className="grid lg:grid-cols-2 gap-0">
                  
                  {/* Left: Text Content */}
                  <div className="p-10 md:p-16 flex flex-col justify-center">
                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mb-8 border border-blue-100">
                      <Mic className="w-6 h-6 text-blue-600" />
                    </div>
                    
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 tracking-tight">
                      Realistic AI Interviewer
                    </h2>
                    
                    <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                      Experience interviews that feel 100% real. Our AI adapts to your responses, throws curveballs, and provides the psychological pressure needed to truly prepare you.
                    </p>

                    <ul className="space-y-4 mb-10">
                      {['Dynamic follow-up questions', 'Tone & pace analysis', 'Answer quality scoring'].map((item, i) => (
                        <li key={i} className="flex items-start text-slate-700 font-medium">
                          <CheckCircle className="w-5 h-5 text-blue-500 mr-3 shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>

                    <Link 
                      to="/voice-chat"
                      className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium transition-colors shadow-lg shadow-slate-900/20"
                    >
                      Try it Free
                    </Link>
                  </div>

                  {/* Right: Visual Abstract Representation */}
                  <div className="relative h-64 lg:h-auto bg-gradient-to-br from-blue-400 via-blue-700 to-blue-800 border-l border-white/50 flex items-center justify-center overflow-hidden">
                    {/* Abstract Circles simulating voice waves */}
                    <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]"></div>
                    
                    <div className="relative z-10 text-center p-8">
                       <div className="w-24 h-24 mx-auto bg-gradient-to-tr from-blue-600 to-blue-400 rounded-full flex items-center justify-center shadow-2xl mb-6 animate-pulse">
                          <Mic className="w-10 h-10 text-white" />
                       </div>
                       <div className="bg-white/80 backdrop-blur-md px-6 py-3 rounded-2xl shadow-sm border border-white inline-block">
                          <div className="flex gap-1.5 justify-center items-center h-4">
                             {[...Array(5)].map((_, i) => (
                               <div key={i} className="w-1 bg-blue-500 rounded-full animate-pulse" style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 0.1}s` }}></div>
                             ))}
                          </div>
                          <p className="text-xs font-semibold text-slate-500 mt-2">Listening...</p>
                       </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </section>


          {/* --- VALUE PROPOSITION (Clean Cards) --- */}
          <section className="mb-24">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Why Smart Candidates Use Us</h2>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {benefits.map((item, index) => (
                <div key={index} className="group p-8 bg-white/70 backdrop-blur-xl rounded-2xl border border-white shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.05)] hover:bg-white/90 transition-all duration-300">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-50 to-white border border-blue-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-sm">
                    <item.icon className="w-7 h-7 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                  <p className="text-slate-600 leading-relaxed text-sm">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>


          {/* --- HOW IT WORKS (Timeline) --- */}
          <section className="mb-24 max-w-5xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8 relative">
              {/* Connector Line (Desktop) */}
              <div className="hidden md:block absolute top-12 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-blue-200 to-transparent z-0"></div>

              {steps.map((step, index) => (
                <div key={index} className="relative z-10 text-center group">
                  <div className="w-24 h-24 mx-auto bg-white rounded-full border-4 border-blue-50 shadow-lg flex items-center justify-center mb-6 group-hover:border-blue-100 transition-colors">
                    <step.icon className="w-8 h-8 text-blue-600" />
                  </div>
                  <div className="bg-blue-600 text-white text-xs font-bold py-1 px-3 rounded-full inline-block mb-3">
                    STEP {step.id}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-slate-600 text-sm px-4">{step.desc}</p>
                </div>
              ))}
            </div>
          </section>


          {/* --- FINAL CTA --- */}
          <section className="text-center pb-20">
            <div className="bg-gradient-to-b from-white to-blue-50/50 rounded-3xl p-12 md:p-20 border border-white shadow-xl relative overflow-hidden">
               {/* Background decoration */}
               <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-blue-100 rounded-full blur-3xl opacity-50"></div>
               <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-blue-200 rounded-full blur-3xl opacity-30"></div>

              <div className="relative z-10 max-w-2xl mx-auto">
                <h2 className="text-4xl font-bold text-slate-900 mb-6 tracking-tight">
                  Ready to Master the Interview?
                </h2>
                <p className="text-lg text-slate-600 mb-10">
                  Join thousands of candidates who turned their anxiety into a competitive advantage.
                </p>
                
                <Link 
                  to="/voice-chat"
                  className="inline-flex items-center bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 hover:-translate-y-1"
                >
                  <Zap className="w-5 h-5 mr-2" />
                  Start Free Practice Now
                </Link>
                <p className="mt-6 text-sm text-slate-500 font-medium">No credit card required • Immediate feedback</p>
              </div>
            </div>
          </section>

        </div>
      </WavyBackground>
    </div>
  );
};

export default Dashboard;