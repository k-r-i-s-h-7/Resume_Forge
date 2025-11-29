// src/pages/PaymentPage.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Check, 
  Crown, 
  Zap, 
  Building, 
  Star, 
  Shield, 
  Clock, 
  HelpCircle, 
  ArrowLeft,
  CheckCircle2,
  X
} from 'lucide-react';
import RazorpayPayment from '../components/Razorpay';

// Type definitions remain the same
interface PlanFeature {
  icon: React.ComponentType<any>;
  title: string;
  description: string;
}

interface FAQItem {
  question: string;
  answer: string;
}

interface Plan {
  id: 'free' | 'pro' | 'enterprise';
  name: string;
  price: string;
  duration: string;
  description: string;
  icon: React.ComponentType<any>;
  popular: boolean;
  features: string[];
  limitations: string[];
  buttonText: string;
  buttonVariant: 'primary' | 'outline';
  comingSoon?: boolean;
}

const PaymentPage: React.FC = () => {
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'pro' | 'enterprise'>('pro');
  const [showPayment, setShowPayment] = useState<boolean>(false);

  const plans: Plan[] = [
    {
      id: 'free',
      name: 'Starter',
      price: '0',
      duration: 'forever',
      description: 'Perfect for exploring the platform.',
      icon: Star,
      popular: false,
      features: [
        '3 AI Mock Interviews / month',
        'Basic interview feedback',
        'Standard response time',
        'Community support',
      ],
      limitations: [
        'No resume generator',
        'No advanced analytics',
      ],
      buttonText: 'Current Plan',
      buttonVariant: 'outline'
    },
    {
      id: 'pro',
      name: 'Professional',
      price: '499',
      duration: 'month',
      description: 'The complete toolkit for serious job seekers.',
      icon: Crown,
      popular: true,
      features: [
        'Unlimited AI Mock Interviews',
        'Advanced Resume Generator',
        'Deep Performance Analytics',
        'Priority Email Support',
        'Interview Recording & Playback',
        'Custom Question Bank',
        'Exportable Session Reports',
        '7-day Free Trial Included'
      ],
      limitations: [],
      buttonText: 'Start 7-Day Free Trial',
      buttonVariant: 'primary'
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 'Custom',
      duration: 'month',
      description: 'For universities and large organizations.',
      icon: Building,
      popular: false,
      features: [
        'Everything in Professional',
        'Multi-user Management',
        'Custom Branding & White-label',
        'Dedicated Success Manager',
        'SLA Guarantee',
        'API Access',
      ],
      limitations: [],
      buttonText: 'Contact Sales',
      buttonVariant: 'outline',
      comingSoon: true
    }
  ];

  const benefits: PlanFeature[] = [
    {
      icon: Zap,
      title: 'Accelerated Growth',
      description: 'Users report 85% higher confidence and 2x faster placement rates.'
    },
    {
      icon: Shield,
      title: 'Bank-Grade Security',
      description: 'Your data is encrypted end-to-end with enterprise security standards.'
    },
    {
      icon: Clock,
      title: 'Practice Anytime',
      description: '24/7 availability means you prepare on your schedule, not ours.'
    }
  ];

  const faqs: FAQItem[] = [
    {
      question: 'Can I cancel my subscription anytime?',
      answer: 'Absolutely. You can cancel your Professional subscription at any time from your dashboard. You will maintain access through the end of your current billing period.'
    },
    {
      question: 'Is the 7-day trial really free?',
      answer: 'Yes. You will not be charged if you cancel within the 7-day window. It is a risk-free way to experience the full power of the platform.'
    },
    {
      question: 'What happens to my data if I downgrade?',
      answer: 'Your data is safe. If you downgrade to free, you simply lose access to premium features like advanced analytics, but your history is preserved.'
    },
    {
      question: 'Do you offer student discounts?',
      answer: 'We often run special promotions for students. Contact our support team with your student ID for current offers.'
    }
  ];

  const handleUpgradeClick = (planId: 'free' | 'pro' | 'enterprise'): void => {
    if (planId === 'pro') {
      setShowPayment(true);
    } else if (planId === 'enterprise') {
      window.location.href = 'mailto:sales@careerprep.com?subject=Enterprise Plan Inquiry';
    }
  };

  const handlePaymentSuccess = (): void => {
    setShowPayment(false);
    // Add toast or redirect logic here
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Dark Header Section */}
      <div className="relative bg-slate-900 pt-16 pb-32 lg:pt-24 lg:pb-48 overflow-hidden">
        {/* Abstract Background shapes */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-20">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Link 
            to="/" 
            className="inline-flex items-center text-slate-400 hover:text-white mb-8 transition-colors text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
          
          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-6">
            Invest in your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Future Career</span>
          </h1>
          <p className="max-w-2xl mx-auto text-xl text-slate-300">
            Choose the plan that fits your ambition. Unlock unlimited mock interviews and advanced analytics to land your dream job.
          </p>
        </div>
      </div>

      {/* Pricing Cards Container (Floating overlap) */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 lg:-mt-32">
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => {
            const isPro = plan.id === 'pro';
            const Icon = plan.icon;
            
            return (
              <div
                key={plan.id}
                className={`
                  relative flex flex-col rounded-2xl transition-all duration-300
                  ${isPro 
                    ? 'bg-white shadow-2xl scale-105 border-2 border-indigo-500 z-10' 
                    : 'bg-white/95 shadow-xl border border-slate-200 hover:border-blue-300 backdrop-blur-sm'
                  }
                `}
              >
                {isPro && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-4 py-1 rounded-full text-xs font-bold tracking-wide shadow-lg uppercase">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="p-8 flex-grow">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl ${isPro ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 text-slate-500'}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    {plan.comingSoon && (
                      <span className="bg-slate-100 text-slate-600 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                        Coming Soon
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                  <p className="text-slate-500 text-sm mb-6 h-10">{plan.description}</p>

                  <div className="flex items-baseline mb-8">
                    {plan.price !== 'Custom' && <span className="text-3xl font-bold text-slate-900">₹</span>}
                    <span className="text-5xl font-extrabold text-slate-900 tracking-tight">{plan.price}</span>
                    {plan.price !== 'Custom' && <span className="text-slate-500 ml-2 font-medium">/{plan.duration}</span>}
                  </div>

                  <ul className="space-y-4 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start">
                        <CheckCircle2 className={`w-5 h-5 mr-3 flex-shrink-0 ${isPro ? 'text-indigo-500' : 'text-slate-400'}`} />
                        <span className="text-slate-700 text-sm">{feature}</span>
                      </li>
                    ))}
                    {plan.limitations.map((limitation, i) => (
                      <li key={i} className="flex items-start opacity-50">
                        <X className="w-5 h-5 mr-3 flex-shrink-0 text-slate-300" />
                        <span className="text-slate-500 text-sm line-through decoration-slate-300">{limitation}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-8 pt-0 mt-auto">
                  <button
                    onClick={() => handleUpgradeClick(plan.id)}
                    disabled={plan.comingSoon || plan.id === 'free'}
                    className={`
                      w-full py-4 px-6 rounded-xl font-semibold text-sm transition-all duration-200 transform hover:-translate-y-1
                      ${isPro
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg hover:shadow-indigo-500/30'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                      }
                      ${(plan.comingSoon || plan.id === 'free') ? 'opacity-50 cursor-not-allowed hover:transform-none' : ''}
                    `}
                  >
                    {plan.buttonText}
                  </button>
                  {isPro && (
                    <p className="text-center text-xs text-slate-400 mt-3 font-medium">
                      No credit card charge until trial ends
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Social Proof / Benefits */}
      <div className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div key={index} className="flex flex-col items-center text-center">
                  <div className="bg-blue-50 text-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                    <Icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-3">{benefit.title}</h3>
                  <p className="text-slate-600 leading-relaxed max-w-xs">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                <div className="flex items-start">
                  <div className="bg-indigo-50 rounded-lg p-2 mr-4 flex-shrink-0">
                    <HelpCircle className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 mb-2">{faq.question}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">{faq.answer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-16 text-center">
             <p className="text-slate-600 mb-4">Still have questions?</p>
             <a href="mailto:support@careerprep.com" className="text-indigo-600 font-semibold hover:text-indigo-700 hover:underline">
               Contact our support team
             </a>
          </div>
        </div>
      </div>

      {/* Payment Modal Overlay */}
      {showPayment && (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-slate-900 bg-opacity-75 transition-opacity backdrop-blur-sm" 
              aria-hidden="true"
              onClick={() => setShowPayment(false)}
            ></div>

            {/* Modal Panel */}
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-slate-900" id="modal-title">Upgrade to Pro</h3>
                  <button onClick={() => setShowPayment(false)} className="text-slate-400 hover:text-slate-500 transition-colors">
                    <span className="sr-only">Close</span>
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-8">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-indigo-900">Professional Plan</span>
                    <span className="text-lg font-bold text-indigo-700">₹499<span className="text-xs font-normal text-indigo-500">/mo</span></span>
                  </div>
                  <div className="flex items-center text-indigo-700 text-xs mt-2">
                    <Clock className="w-3 h-3 mr-1" />
                    7-day free trial ending on {new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                  </div>
                </div>

                <div className="mt-4">
                   <RazorpayPayment 
                     amount={499}
                     onSuccess={handlePaymentSuccess}
                     onClose={() => setShowPayment(false)}
                   />
                </div>
                
                <p className="mt-4 text-center text-xs text-slate-400">
                  Secured by Razorpay. 128-bit SSL Encrypted.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentPage;