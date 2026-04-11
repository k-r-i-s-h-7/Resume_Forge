// src/pages/PaymentPage.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Check, Crown, Zap, Building, Star, Shield, 
  Clock, HelpCircle, ArrowLeft, CheckCircle2, 
  X, Sparkles, ChevronRight 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import RazorpayPayment from '../components/Razorpay';
import { WavyBackground } from '@/components/Wavy'; // Reuse your WavyBackground component

// Utility for cleaner classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Types
interface Plan {
  id: 'free' | 'pro' | 'enterprise';
  name: string;
  price: string;
  period: string;
  description: string;
  icon: React.ComponentType<any>;
  popular: boolean;
  features: string[];
  limitations: string[];
  buttonText: string;
  buttonVariant: 'primary' | 'outline' | 'ghost';
  comingSoon?: boolean;
}

const PaymentPage: React.FC = () => {
  const [showPayment, setShowPayment] = useState<boolean>(false);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const plans: Plan[] = [
    {
      id: 'free',
      name: 'Starter',
      price: '0',
      period: 'forever',
      description: 'Perfect for exploring the platform.',
      icon: Star,
      popular: false,
      features: [
        
        '3 AI Mock Interviews / month',
        'Basic interview feedback',
        'Standard response time',
        'Community support',
        'Question by question feedback'
      ],
      limitations: ['No advanced analytics'],
      buttonText: 'Current Plan',
      buttonVariant: 'ghost'
    },
    {
      id: 'pro',
      name: 'Professional',
      price: billingCycle === 'monthly' ? '299' : '2999',
      period: billingCycle === 'monthly' ? 'month' : 'year',
      description: 'The complete toolkit for serious job seekers.',
      icon: Crown,
      popular: true,
      features: [
        '20 AI Mock Interviews /month',
        'Deep Performance Analytics',
        'Resume analysis and feedback',
        'Priority Email Support',
        'Live interview Feedback',
        'Recording & Playback',
        'Multiple position based interview templates',
        'Advanced Guidance for interview preparation'
      ],
      limitations: [],
      buttonText: 'Try it out now',
      buttonVariant: 'primary'
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 'Custom',
      period: 'contact',
      description: 'For universities and organizations.',
      icon: Building,
      popular: false,
      features: [
        'Multi-user Management',
        'Custom Branding',
        'Dedicated Success Manager',
        'API Access',
        'SLA Guarantee'
      ],
      limitations: [],
      buttonText: 'Coming Soon',
      buttonVariant: 'outline',
      comingSoon: true
    }
  ];

  const handleUpgradeClick = (planId: string) => {
    if (planId === 'pro') setShowPayment(true);
    if (planId === 'enterprise') window.location.href = 'mailto:sales@careerprep.com';
  };

  return (
    <div className="min-h-screen font-sans selection:bg-blue-200 selection:text-blue-900 overflow-x-hidden">
      
      {/* Background Reuse */}
      <WavyBackground
        colors={["#A3E2FF", "#1D3FFF", "#22d3ee", "#00B7FF", "#0533FF"]}
        transparentBackground={true}
        waveWidth={50}
        blur={10}
        speed={0.001}
        waveOpacity={0.3}
        containerClassName="min-h-screen fixed inset-0 z-0"
        className=""
      >

      <div className="relative z-10">
        
        {/* Navigation / Back Button */}
        <div className="max-w-7xl mx-auto px-6 py-6">
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 text-slate-600 hover:text-blue-600 transition-colors font-medium bg-white/50 backdrop-blur-md px-4 py-2 rounded-full border border-white/50 shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Link>
        </div>

        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto px-6 mb-16 pt-8">
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-semibold shadow-sm mb-6"
            >
                <Sparkles className="w-3.5 h-3.5 fill-blue-400" />
                <span>Invest in your future</span>
            </motion.div>

            <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-4xl md:text-6xl font-bold text-slate-900 mb-6 tracking-tight"
            >
                Plans that grow with your <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
                    career ambitions
                </span>
            </motion.h1>

            <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-lg text-slate-600 mb-10"
            >
                Choose the plan that fits your needs. Upgrade anytime to unlock unlimited practice.
            </motion.p>

            {/* Billing Toggle (Visual Only for now) */}
            <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="flex items-center justify-center gap-4 mb-12"
            >
                <span className={cn("text-sm font-bold transition-colors", billingCycle === 'monthly' ? "text-slate-900" : "text-slate-500")}>Monthly</span>
                <button 
                    onClick={() => setBillingCycle(prev => prev === 'monthly' ? 'yearly' : 'monthly')}
                    className="w-14 h-7 bg-slate-200 rounded-full relative p-1 transition-colors hover:bg-slate-300 focus:outline-none"
                    title="Payment"
                >
                    <motion.div 
                        className="w-5 h-5 bg-white rounded-full shadow-md"
                        layout
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        style={{ x: billingCycle === 'monthly' ? 0 : 28 }}
                    />
                </button>
                <span className={cn("text-sm font-bold transition-colors flex items-center gap-2", billingCycle === 'yearly' ? "text-slate-900" : "text-slate-500")}>
                    Yearly <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full uppercase tracking-wide">Save 20%</span>
                </span>
            </motion.div>
        </div>

        {/* Pricing Cards */}
        <div className="max-w-7xl mx-auto px-6 mb-32">
            <motion.div 
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start"
            >
                {plans.map((plan) => (
                    <motion.div
                        key={plan.id}
                        variants={itemVariants}
                        className={cn(
                            "relative flex flex-col p-8 rounded-[2rem] border transition-all duration-300",
                            plan.popular 
                                ? "bg-white/80 backdrop-blur-xl border-blue-200 shadow-2xl shadow-blue-900/10 z-10 scale-105 md:-mt-4" 
                                : "bg-white/40 backdrop-blur-lg border-white/60 shadow-lg hover:bg-white/60"
                        )}
                    >
                        {plan.popular && (
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                                <span className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-1.5 rounded-full text-xs font-bold tracking-wider shadow-lg shadow-blue-500/30 uppercase">
                                    Most Popular
                                </span>
                            </div>
                        )}

                        <div className="mb-8">
                            <div className={cn(
                                "w-12 h-12 rounded-2xl flex items-center justify-center mb-6",
                                plan.popular ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "bg-white text-slate-600 shadow-sm"
                            )}>
                                <plan.icon className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
                            <p className="text-slate-500 text-sm mt-2 min-h-[40px]">{plan.description}</p>
                        </div>

                        <div className="mb-8">
                            <div className="flex items-baseline">
                                {plan.price !== 'Custom' && <span className="text-2xl font-bold text-slate-900">₹</span>}
                                <span className="text-5xl font-bold text-slate-900 tracking-tight">{plan.price}</span>
                                {plan.price !== 'Custom' && <span className="text-slate-500 ml-2 text-sm font-medium">/{plan.period}</span>}
                            </div>
                        </div>

                        <ul className="space-y-4 mb-8 flex-1">
                            {plan.features.map((feature, i) => (
                                <li key={i} className="flex items-start group">
                                    <div className={cn(
                                        "mt-0.5 w-5 h-5 rounded-full flex items-center justify-center mr-3 flex-shrink-0",
                                        plan.popular ? "bg-blue-100 text-blue-600" : "bg-slate-200 text-slate-500"
                                    )}>
                                        <Check className="w-3 h-3" />
                                    </div>
                                    <span className="text-slate-700 text-sm group-hover:text-slate-900 transition-colors">{feature}</span>
                                </li>
                            ))}
                            {plan.limitations.map((limit, i) => (
                                <li key={i} className="flex items-start opacity-50">
                                    <X className="w-5 h-5 mr-3 flex-shrink-0 text-slate-400" />
                                    <span className="text-slate-500 text-sm line-through">{limit}</span>
                                </li>
                            ))}
                        </ul>

                        <button
                            onClick={() => handleUpgradeClick(plan.id)}
                            disabled={plan.comingSoon || plan.id === 'free'}
                            className={cn(
                                "w-full py-4 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center group",
                                plan.popular 
                                    ? "bg-slate-900 text-white hover:bg-slate-800 shadow-xl shadow-slate-900/20 hover:shadow-2xl hover:-translate-y-1" 
                                    : plan.buttonVariant === 'ghost'
                                        ? "bg-transparent text-slate-500 border border-slate-200 cursor-default"
                                        : "bg-white text-slate-900 border border-slate-200 hover:bg-slate-50 hover:border-slate-300",
                                (plan.comingSoon) && "opacity-60 cursor-not-allowed"
                            )}
                        >
                           {plan.buttonText}
                           {plan.popular && <ArrowLeft className="w-4 h-4 ml-2 rotate-180 group-hover:translate-x-1 transition-transform" />}
                        </button>
                    </motion.div>
                ))}
            </motion.div>
        </div>

        {/* Benefits Grid */}
        <div className="max-w-7xl mx-auto px-6 mb-24">
             <div className="grid md:grid-cols-3 gap-6">
                {[
                    { icon: Zap, title: "Accelerated Growth", desc: "Users report 2x faster placement rates." },
                    { icon: Shield, title: "Secure & Private", desc: "Bank-grade encryption for your data." },
                    { icon: Clock, title: "Practice 24/7", desc: "Prepare on your schedule, not ours." }
                ].map((item, idx) => (
                    <div key={idx} className="bg-white/60 backdrop-blur-md p-6 rounded-2xl border border-white/60 flex items-start gap-4 hover:bg-white/80 transition-colors">
                        <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
                            <item.icon className="w-6 h-6" />
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-900">{item.title}</h4>
                            <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
                        </div>
                    </div>
                ))}
             </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto px-6 pb-24">
            <h2 className="text-2xl font-bold text-center text-slate-900 mb-10">Frequently Asked Questions</h2>
            <div className="space-y-4">
                {[
                    { q: 'Can I cancel my subscription anytime?', a: 'Absolutely. Cancel via dashboard instantly. You retain access until the cycle ends.' },
                    { q: 'Is the 7-day trial really free?', a: 'Yes. $0 charge if cancelled within 7 days. We send a reminder email 2 days before.' },
                    { q: 'What happens to my data if I downgrade?', a: 'Your history is preserved safe and sound, though you may lose access to advanced analytics features.' }
                ].map((faq, i) => (
                    <motion.div 
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="bg-white/70 backdrop-blur-sm border border-white/50 p-6 rounded-2xl hover:bg-white transition-colors"
                    >
                        <h3 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
                            <HelpCircle className="w-4 h-4 text-blue-500" />
                            {faq.q}
                        </h3>
                        <p className="text-slate-600 text-sm pl-6">{faq.a}</p>
                    </motion.div>
                ))}
            </div>
            <div className="text-center mt-12">
                <a href="mailto:support@careerprep.com" className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center justify-center gap-1 group">
                    Contact Support <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </a>
            </div>
        </div>

      </div>

      {/* Payment Modal */}
      <AnimatePresence>
        {showPayment && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowPayment(false)}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />

            {/* Modal */}
            <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
                {/* Modal Header with Pattern */}
                <div className="bg-slate-900 p-6 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600 rounded-full blur-3xl opacity-50 -mr-10 -mt-10"></div>
                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <h3 className="text-xl font-bold">Upgrade to Pro</h3>
                            <p className="text-slate-300 text-sm mt-1">Unlock your full potential</p>
                        </div>
                        <button 
                            onClick={() => setShowPayment(false)}
                            className="text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-1 rounded-full transition-colors"
                            title='Close'
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="p-6">
                    <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 mb-6 flex justify-between items-center">
                        <div>
                            <p className="font-bold text-blue-900">Professional Plan</p>
                            <p className="text-xs text-blue-600 mt-0.5">Scale your practice</p>
                        </div>
                        <div className="text-right">
                            <span className="text-xl font-bold text-slate-900">₹{billingCycle === 'monthly' ? '299' : '2999'}</span>
                            <span className="text-xs text-slate-500 block">/{billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                        </div>
                    </div>

                    <div className="space-y-3 mb-6">
                        <div className="flex items-center text-sm text-slate-600">
                            <CheckCircle2 className="w-4 h-4 text-green-500 mr-2" />
                            <span>Unlimited Mock Interviews</span>
                        </div>
                        <div className="flex items-center text-sm text-slate-600">
                            <CheckCircle2 className="w-4 h-4 text-green-500 mr-2" />
                            <span>Detailed Performance Analytics</span>
                        </div>
                    </div>

                    <RazorpayPayment 
                        amount={billingCycle === 'monthly' ? 299 : 2999}
                        plan={billingCycle === 'monthly' ? 'pro_monthly' : 'pro_yearly'}
                        onSuccess={() => setShowPayment(false)}
                        onClose={() => setShowPayment(false)}
                    />
                    
                    <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-slate-400 uppercase tracking-wider font-medium">
                        <Shield className="w-3 h-3" />
                        Secured by Razorpay • 256-bit SSL
                    </div>
                </div>
            </motion.div>
            </div>
        )}
      </AnimatePresence>
        </WavyBackground>
    </div>
  );
};

export default PaymentPage;