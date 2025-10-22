// src/pages/PaymentPage.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Crown, Zap, Building, Star, Shield, Clock, HelpCircle, ArrowLeft } from 'lucide-react';
import RazorpayPayment from '../components/Razorpay';

// Type definitions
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
      description: 'Essential features to get started',
      icon: Star,
      popular: false,
      features: [
        '3 AI Mock Interviews per month',
        'Basic interview feedback',
        'Standard response time',
        'Community support',
        'Limited session history'
      ],
      limitations: [
        'No resume generator',
        'No advanced analytics',
        'No priority support'
      ],
      buttonText: 'Current Plan',
      buttonVariant: 'outline'
    },
    {
      id: 'pro',
      name: 'Professional',
      price: '499',
      duration: 'month',
      description: 'Complete career preparation toolkit',
      icon: Crown,
      popular: true,
      features: [
        'Unlimited AI Mock Interviews',
        'Advanced resume generator',
        'Detailed performance analytics',
        'Priority email support',
        'Interview recording & playback',
        'Custom interview questions',
        'Export session reports',
        '7-day free trial'
      ],
      limitations: [],
      buttonText: 'Upgrade to Professional',
      buttonVariant: 'primary'
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 'Custom',
      duration: 'month',
      description: 'For organizations and institutions',
      icon: Building,
      popular: false,
      features: [
        'All Professional features',
        'Multiple user accounts',
        'Custom branding options',
        'Dedicated account manager',
        'SLA guarantee',
        'Advanced analytics dashboard',
        'API access',
        'Training & onboarding'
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
      title: 'Increase Interview Success',
      description: 'Users report 85% higher confidence and better performance in real interviews'
    },
    {
      icon: Shield,
      title: 'Enterprise-Grade Security',
      description: 'Your data is encrypted and protected with industry-standard security measures'
    },
    {
      icon: Clock,
      title: 'Available 24/7',
      description: 'Practice on your schedule with instant access to all features'
    }
  ];

  const faqs: FAQItem[] = [
    {
      question: 'Can I cancel my subscription anytime?',
      answer: 'Yes, you can cancel your Professional subscription at any time. You will maintain access through the end of your current billing period.'
    },
    {
      question: 'Is there a free trial available?',
      answer: 'Yes, the Professional plan includes a 7-day free trial. No credit card is required to start your trial period.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards, debit cards, UPI, and net banking through our secure Razorpay integration.'
    },
    {
      question: 'Can I upgrade from Starter to Professional later?',
      answer: 'Yes, you can upgrade to Professional at any time. Your billing will be prorated based on your current subscription cycle.'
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
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-400 py-8 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16">
        <Link 
          to="/" 
          className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700 mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Link>
        
        <div className="text-center">
          <div className="inline-flex items-center bg-blue-100 text-blue-700 px-4 py-2 rounded-lg text-sm font-medium mb-6">
            <Zap className="w-4 h-4 mr-2" />
            Upgrade Your Career Preparation
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Choose Your Plan
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Select the plan that best fits your career preparation needs. 
            <span className="font-semibold text-blue-600"> Start with a 7-day free trial.</span>
          </p>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-6 mb-20">
        {plans.map((plan) => {
          const IconComponent = plan.icon;
          const isSelected = selectedPlan === plan.id;
          
          return (
            <div
              key={plan.id}
              className={`relative bg-white rounded-xl p-6 border transition-all duration-200 ${
                plan.popular
                  ? 'border-blue-500 shadow-lg'
                  : 'border-gray-200 shadow-sm'
              } ${isSelected ? 'ring-2 ring-blue-500' : 'hover:shadow-md'}`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <div className="bg-blue-600 text-white px-4 py-1 rounded-full text-xs font-semibold whitespace-nowrap">
                    RECOMMENDED
                  </div>
                </div>
              )}

              {/* Coming Soon Badge */}
              {plan.comingSoon && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gray-500 text-white px-4 py-1 rounded-full text-xs font-semibold whitespace-nowrap">
                    COMING SOON
                  </div>
                </div>
              )}

              <div className="text-center mb-6">
                <div className="flex items-center justify-center mb-4">
                  <div className={`p-3 rounded-lg ${
                    plan.popular ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                  }`}>
                    <IconComponent className="w-6 h-6" />
                  </div>
                </div>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{plan.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{plan.description}</p>
                
                <div className="flex items-baseline justify-center mb-2">
                  <span className="text-3xl font-bold text-gray-900">₹{plan.price}</span>
                  {plan.price !== 'Custom' && (
                    <span className="text-gray-500 ml-1 text-sm">/{plan.duration}</span>
                  )}
                </div>
                
                {plan.price === '0' && (
                  <div className="text-green-600 font-medium text-sm">No credit card required</div>
                )}
                
                {plan.price !== '0' && plan.price !== 'Custom' && (
                  <div className="text-gray-500 text-sm">Approx. ₹16.63 per day</div>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <Check className="w-4 h-4 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">{feature}</span>
                  </li>
                ))}
                
                {plan.limitations.map((limitation, index) => (
                  <li key={index} className="flex items-start opacity-50">
                    <div className="w-4 h-4 mr-3 mt-0.5 flex-shrink-0 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                    </div>
                    <span className="text-gray-500 text-sm">{limitation}</span>
                  </li>
                ))}
              </ul>

              {/* Action Button */}
              <button
                onClick={() => handleUpgradeClick(plan.id)}
                disabled={plan.comingSoon || plan.id === 'free'}
                className={`w-full py-3 px-4 rounded-lg font-semibold text-sm transition-colors ${
                  plan.buttonVariant === 'primary'
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                } ${
                  plan.comingSoon || plan.id === 'free'
                    ? 'opacity-50 cursor-not-allowed'
                    : ''
                }`}
              >
                {plan.buttonText}
              </button>
            </div>
          );
        })}
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-lg">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Complete Your Purchase</h3>
              <button
                onClick={() => setShowPayment(false)}
                className="text-gray-400 hover:text-gray-600 text-xl"
              >
                ×
              </button>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-blue-900">Professional Plan</span>
                <span className="font-bold text-blue-900">₹499/month</span>
              </div>
              <p className="text-blue-700 text-sm">7-day free trial • Cancel anytime</p>
            </div>

            <RazorpayPayment 
              amount={499}
              onSuccess={handlePaymentSuccess}
              onClose={() => setShowPayment(false)}
            />
          </div>
        </div>
      )}

      {/* Benefits Section */}
      <div className="max-w-7xl mx-auto mb-16">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
          Why Choose CareerPrep Professional
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {benefits.map((benefit, index) => {
            const IconComponent = benefit.icon;
            return (
              <div key={index} className="text-center bg-white rounded-lg p-6 border border-gray-200">
                <div className="bg-blue-100 text-blue-600 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <IconComponent className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {benefit.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* FAQ Section */}
      <div className="max-w-4xl mx-auto mb-16">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="bg-white rounded-lg p-6 border border-gray-200">
              <div className="flex items-start">
                <HelpCircle className="w-5 h-5 text-blue-500 mr-4 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="text-base font-semibold text-gray-900 mb-2">
                    {faq.question}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="max-w-4xl mx-auto text-center">
        <div className="bg-blue-600 rounded-xl p-8 text-white">
          <h3 className="text-xl font-bold mb-3">
            Ready to Advance Your Career?
          </h3>
          <p className="text-blue-100 mb-6 text-sm">
            Join professionals who have accelerated their job search with CareerPrep
          </p>
          <button
            onClick={() => handleUpgradeClick('pro')}
            className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors shadow-sm"
          >
            Start 7-Day Free Trial
          </button>
          <p className="text-blue-200 text-xs mt-3">
            No credit card required • Cancel anytime
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;