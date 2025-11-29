
import React from 'react';
import { Mic, FileText, CheckCircle, Crown, Users, Award, Shield, Clock, Sparkles, ArrowRight, Zap } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const mainFeatures = [
    {
      id: 'ai-interviewer',
      title: 'AI Mock Interviewer',
      description: 'Practice with realistic AI voice agents. Get real-time feedback on your tone, pace, and answer quality.',
      icon: Mic,
      route: '/voice-chat',
      status: 'Available',
      color: 'blue',
      available: true,
      premium: false
    },
    {
      id: 'resume-generator', 
      title: 'Smart Resume Builder',
      description: 'Generate ATS-optimized resumes instantly using AI models trained on successful job applications.',
      icon: FileText,
      route: '/resume-generator',
      status: 'Premium',
      color: 'indigo',
      available: true,
      premium: true
    },
    {
      id: 'resume-grader',
      title: 'Resume Grader',
      description: 'Upload your CV for a deep-dive analysis. We spot red flags and suggest power-word improvements.',
      icon: CheckCircle,
      route: '/resume-grader', 
      status: 'Premium',
      color: 'violet',
      available: true,
      premium: true
    }
  ];

  const stats = [
    { value: '10k+', label: 'Users Hired', icon: Users },
    { value: '95%', label: 'Success Rate', icon: Award },
    { value: '24/7', label: 'AI Availability', icon: Shield }
  ];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <div className="relative min-h-screen bg-slate-50 overflow-hidden font-sans selection:bg-blue-200">
      
      {/* --- Animated Background Elements --- */}
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-400/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
        <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-indigo-400/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-violet-400/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
      </div>

      <div className="relative z-10 h-full overflow-y-auto">
        <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20">
          
          {/* --- Header --- */}
          <header className="flex justify-between items-center mb-24 backdrop-blur-sm bg-white/50 px-6 py-4 rounded-full border border-white/20 shadow-sm sticky top-5 z-50">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-lg shadow-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-slate-800 font-bold text-xl tracking-tight">CareerPrep<span className="text-blue-600">.ai</span></span>
            </div>
            
            <Link 
              href="/payment" 
              className="group flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-full font-medium transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <Crown className="w-4 h-4 text-yellow-400 group-hover:rotate-12 transition-transform" />
              <span>Go Premium</span>
            </Link>
          </header>

          {/* --- Hero Section --- */}
          <motion.section 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="text-center mb-32"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-sm font-semibold mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              v2.0 is now live
            </motion.div>

            <motion.h1 variants={itemVariants} className="text-5xl lg:text-7xl font-extrabold text-slate-900 mb-8 tracking-tight leading-[1.1]">
              Master your interview with <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 animate-gradient-x">
                Artificial Intelligence
              </span>
            </motion.h1>
            
            <motion.p variants={itemVariants} className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed mb-12">
              Stop guessing what hiring managers want. Get instant, data-driven feedback on your resume and interview performance.
            </motion.p>

            {/* Stats */}
            <motion.div variants={itemVariants} className="grid grid-cols-3 gap-4 md:gap-12 max-w-3xl mx-auto bg-white/60 backdrop-blur-md rounded-2xl p-8 border border-white/50 shadow-xl">
              {stats.map((stat, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div className="mb-2 p-2 bg-blue-100/50 rounded-lg text-blue-600">
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
                  <div className="text-slate-500 text-sm font-medium">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.section>

          {/* --- Main Features --- */}
          <section className="mb-32">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 px-4">
              <div className="max-w-xl">
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Professional Toolkit</h2>
                <p className="text-slate-600 text-lg">Everything you need to land your dream job, powered by state-of-the-art LLMs.</p>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {mainFeatures.map((feature, index) => {
                const IconComponent = feature.icon;
                return (
                  <motion.div 
                    key={feature.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -5 }}
                    className={`group relative bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-sm hover:shadow-2xl transition-all duration-300 border border-white/20 
                      ${feature.premium ? 'ring-1 ring-indigo-100' : ''}
                    `}
                    onClick={() => feature.available && window.location.assign(feature.premium ? '/payment' : feature.route)}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/0 to-blue-50/50 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    
                    <div className="relative z-10">
                      <div className="flex justify-between items-start mb-8">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner
                          ${feature.color === 'blue' ? 'bg-blue-100 text-blue-600' : ''}
                          ${feature.color === 'indigo' ? 'bg-indigo-100 text-indigo-600' : ''}
                          ${feature.color === 'violet' ? 'bg-violet-100 text-violet-600' : ''}
                        `}>
                          <IconComponent className="w-7 h-7" />
                        </div>
                        {feature.premium ? (
                          <span className="px-3 py-1 bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-xs font-bold rounded-full shadow-lg shadow-indigo-200">
                            PRO
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">
                            FREE
                          </span>
                        )}
                      </div>

                      <h3 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-blue-700 transition-colors">
                        {feature.title}
                      </h3>
                      <p className="text-slate-600 mb-8 leading-relaxed">
                        {feature.description}
                      </p>

                      <div className="flex items-center text-blue-600 font-semibold group-hover:translate-x-2 transition-transform cursor-pointer">
                        {feature.available ? (
                          <>
                            {feature.premium ? 'Unlock Feature' : 'Start Practicing'} 
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </>
                        ) : (
                          <span className="text-slate-400 flex items-center">
                            <Clock className="w-4 h-4 mr-2" /> Coming Soon
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>

          {/* --- Pricing Section --- */}
          <section className="mb-24">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-slate-900 mb-4">Simple, Transparent Pricing</h2>
              <p className="text-slate-600">Invest in your career for less than the cost of a coffee.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto items-center">
              {/* Starter */}
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm"
              >
                <h3 className="text-lg font-semibold text-slate-500 mb-2">Starter</h3>
                <div className="text-4xl font-bold text-slate-900 mb-6">₹0</div>
                <ul className="space-y-4 mb-8">
                  {['Basic AI Interviews', '3 Sessions/month', 'Limited Analytics'].map((item, i) => (
                    <li key={i} className="flex items-center text-slate-600 text-sm">
                      <CheckCircle className="w-5 h-5 text-slate-300 mr-3 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <button className="w-full py-3 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
                  Current Plan
                </button>
              </motion.div>

              {/* Professional (Highlighted) */}
              <motion.div 
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="relative bg-slate-900 rounded-[2rem] p-10 shadow-2xl ring-4 ring-blue-500/20 z-10"
              >
                <div className="absolute top-0 right-0 p-4">
                  <span className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                    POPULAR
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-blue-400 mb-2">Professional</h3>
                <div className="text-5xl font-bold text-white mb-1">₹499</div>
                <div className="text-slate-400 text-sm mb-8">per month</div>
                <ul className="space-y-5 mb-10">
                  {['Unlimited AI Interviews', 'Smart Resume Builder', 'Resume Grader AI', 'Advanced Analytics'].map((item, i) => (
                    <li key={i} className="flex items-center text-slate-200 text-sm">
                      <div className="p-1 bg-blue-500/20 rounded-full mr-3 shrink-0">
                        <CheckCircle className="w-4 h-4 text-blue-400" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
                <Link 
                  href="/payment" 
                  className="block w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-center hover:shadow-lg hover:shadow-blue-500/30 transition-all active:scale-95"
                >
                  Upgrade Now
                </Link>
              </motion.div>

              {/* Enterprise */}
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm"
              >
                <h3 className="text-lg font-semibold text-slate-500 mb-2">Enterprise</h3>
                <div className="text-4xl font-bold text-slate-900 mb-6">₹999</div>
                <ul className="space-y-4 mb-8">
                  {['Everything in Pro', 'Custom Scenarios', '1-on-1 Human Coaching', 'Priority Support'].map((item, i) => (
                    <li key={i} className="flex items-center text-slate-600 text-sm">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link 
                   href="/payment"
                   className="block w-full py-3 rounded-xl bg-blue-50 text-blue-700 font-semibold text-center hover:bg-blue-100 transition-colors"
                >
                  Get Started
                </Link>
              </motion.div>
            </div>
          </section>

          {/* --- CTA Section --- */}
          <motion.section 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 rounded-[2.5rem] p-12 lg:p-20 text-center shadow-2xl"
          >
            {/* Decorative circles */}
            <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-64 h-64 bg-indigo-900/40 rounded-full blur-2xl"></div>
            
            <div className="relative z-10 max-w-3xl mx-auto">
              <div className="inline-flex items-center justify-center p-3 bg-white/10 rounded-2xl mb-6 backdrop-blur-md border border-white/20">
                <Zap className="w-6 h-6 text-yellow-300" />
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
                Ready to accelerate your career?
              </h2>
              <p className="text-blue-100 text-xl mb-10">
                Join 10,000+ professionals who have already secured their dream roles using our AI platform.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link 
                  href="/payment" 
                  className="bg-white text-blue-700 px-8 py-4 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg"
                >
                  Start Free Trial
                </Link>
                <button className="px-8 py-4 rounded-xl font-bold text-white border border-white/30 hover:bg-white/10 transition-colors backdrop-blur-sm">
                  View Demo
                </button>
              </div>
            </div>
          </motion.section>

        </div>
      </div>
      
      {/* CSS for custom blob animations */}
      <style jsx global>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;