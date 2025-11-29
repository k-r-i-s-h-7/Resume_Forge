import React, { useEffect, useRef, useState } from 'react';
import { 
  Mic, FileText, CheckCircle, Crown, Users, Award, 
  Shield, TrendingUp, Target, Star, Zap, ArrowRight, 
  Sparkles, BarChart3, BrainCircuit 
} from 'lucide-react';
import { Link } from 'react-router-dom';

// --- 1. Custom Wavy Background Component (Built from Scratch) ---


// Simple Simplex Noise approximation for the wave fluidity
// (In a real app, you might use 'simplex-noise' npm package, but here is a lightweight inline version)

// --- 2. Main Dashboard Component ---

const Dashboard = () => {
  const stats = [
    { value: '10k+', label: 'Interviews Ace\'d', icon: Users },
    { value: '95%', label: 'Success Rate', icon: TrendingUp },
    { value: '24/7', label: 'AI Availability', icon:  BrainCircuit }
  ];

  const steps = [
    { num: '01', title: 'Simulate', desc: 'Voice-interactive AI mimics top-tier interviewers.', icon: Mic },
    { num: '02', title: 'Analyze', desc: 'Get millisecond-level feedback on tone and confidence.', icon: BarChart3 },
    { num: '03', title: 'Perfect', desc: 'Turn identified weaknesses into your hiring superpowers.', icon: Star },
  ];

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 selection:bg-indigo-500/30">
      
      {/* 1. Hero Section with Wavy Background */}
      <div className="relative h-screen max-h-[900px]">
        
      </div>

      {/* 2. Professional Content Section (Dark Mode) */}
      <div className="relative bg-slate-950 pt-24 pb-32 px-6">
        
        {/* Glow Effects */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-900/20 rounded-full blur-[128px] pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-900/20 rounded-full blur-[128px] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          
          {/* Section Header */}
          <div className="text-center mb-24">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              Why leave it to chance?
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">
              Most candidates fail because they don't know what they don't know. Our system eliminates the guesswork through rigorous data analysis.
            </p>
          </div>

          {/* Bento Grid Features */}
          <div className="grid md:grid-cols-3 gap-6 mb-32">
            {/* Large Card */}
            <div className="md:col-span-2 bg-gradient-to-br from-slate-900 to-slate-900/50 border border-slate-800 p-8 md:p-12 rounded-3xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-all group-hover:bg-indigo-500/20"></div>
              
              <div className="relative z-10">
                <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center mb-6">
                  <Target className="w-6 h-6 text-indigo-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">Precision Targeting</h3>
                <p className="text-slate-400 text-lg mb-8 max-w-md">
                  We don't just ask random questions. We analyze the job description and your resume to generate questions that match the exact difficulty and domain of your target role.
                </p>
                <div className="flex gap-4">
                  <div className="px-4 py-2 bg-slate-800 rounded-lg text-sm text-slate-300 border border-slate-700">Adaptive Difficulty</div>
                  <div className="px-4 py-2 bg-slate-800 rounded-lg text-sm text-slate-300 border border-slate-700">Role Specific</div>
                </div>
              </div>
            </div>

            {/* Side Card 1 */}
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl hover:border-indigo-500/30 transition-colors group">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-6 h-6 text-cyan-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Confidence Scoring</h3>
              <p className="text-slate-400">
                AI analyzes your vocal tone, micro-pauses, and filler words to calculate a confidence metric.
              </p>
            </div>

            {/* Side Card 2 */}
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl hover:border-purple-500/30 transition-colors group">
              <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Shield className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Safe Environment</h3>
              <p className="text-slate-400">
                Fail here so you don't fail there. Practice unlimited times without judgement or consequence.
              </p>
            </div>
            
            {/* Wide Bottom Card */}
             <div className="md:col-span-3 bg-slate-900/50 border border-slate-800 p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex-1">
                   <h3 className="text-2xl font-bold text-white mb-2">Ready to transform your skills?</h3>
                   <p className="text-slate-400">Join thousands of candidates securing offers at top tech companies.</p>
                </div>
                <div className="flex-shrink-0">
                  <Link 
                    to="/voice-chat"
                    className="flex items-center justify-center w-full md:w-auto px-8 py-3 bg-white text-slate-900 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                  >
                    Start Free Interview <Mic className="w-4 h-4 ml-2" />
                  </Link>
                </div>
             </div>
          </div>

          {/* Process Section */}
          <div className="border-t border-slate-800 pt-24">
             <div className="grid md:grid-cols-3 gap-12">
                {steps.map((step, i) => (
                  <div key={i} className="relative">
                    <div className="text-8xl font-bold text-slate-900 absolute -top-10 -left-6 z-0 select-none">
                      {step.num}
                    </div>
                    <div className="relative z-10">
                      <h4 className="text-xl font-bold text-white mb-3 flex items-center gap-3">
                         <step.icon className="w-5 h-5 text-indigo-400" />
                         {step.title}
                      </h4>
                      <p className="text-slate-400 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
             </div>
          </div>

        </div>
      </div>
      
      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-12 text-center text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} CareerPrep AI. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Dashboard;