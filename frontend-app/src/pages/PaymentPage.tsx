// src/pages/PaymentPage.js
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Crown, Zap, Building, Star, Shield, Clock, HelpCircle } from 'lucide-react';
import RazorpayPayment from '../components/Razorpay';

const PaymentPage = () => {
  const [selectedPlan, setSelectedPlan] = useState('pro');
  const [showPayment, setShowPayment] = useState(false);

  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: '0',
      duration: 'forever',
      description: 'Perfect for getting started',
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
      name: 'Pro',
      price: '400',
      duration: 'month',
      description: 'Most popular for serious job seekers',
      icon: Crown,
      popular: true,
      features: [
        'Unlimited AI Mock Interviews',
        'Advanced resume generator',
        'Detailed performance analytics',
        'Priority support',
        'Interview recording & playback',
        'Custom interview questions',
        'Export session reports',
        '7-day free trial'
      ],
      limitations: [],
      buttonText: 'Upgrade to Pro',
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
        'Everything in Pro plan',
        'Multiple user accounts',
        'Custom branding',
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

  const benefits = [
    {
      icon: Zap,
      title: 'Boost Interview Success',
      description: '95% of users feel more confident after regular practice'
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Your data is encrypted and never shared with third parties'
    },
    {
      icon: Clock,
      title: '24/7 Availability',
      description: 'Practice anytime that works for you, no scheduling needed'
    }
  ];

  const faqs = [
    {
      question: 'Can I cancel my subscription anytime?',
      answer: 'Yes, you can cancel your Pro subscription at any time. You\'ll continue to have access until the end of your billing period.'
    },
    {
      question: 'Is there a free trial?',
      answer: 'Yes! The Pro plan comes with a 7-day free trial. No credit card required to start the trial.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards, debit cards, UPI, net banking through Razorpay.'
    },
    {
      question: 'Can I upgrade from Free to Pro later?',
      answer: 'Absolutely! You can upgrade to Pro at any time and your billing will start immediately with prorated charges if needed.'
    }
  ];

  const handleUpgradeClick = (planId) => {
    if (planId === 'pro') {
      setShowPayment(true);
    } else if (planId === 'enterprise') {
      // Handle enterprise contact
      window.location.href = 'mailto:sales@careerprep.com?subject=Enterprise Plan Inquiry';
    }
  };

  const handlePaymentSuccess = () => {
    setShowPayment(false);
    // You can add a success message or redirect here
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center mb-16">
        <Link 
          to="/" 
          className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-500 mb-8"
        >
          ← Back to Dashboard
        </Link>
        
        <div className="inline-flex items-center bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
          <Zap className="w-4 h-4 mr-2" />
          Upgrade Your Career Preparation
        </div>
        
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Choose Your Plan
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Invest in your career success with our flexible pricing plans. 
          <span className="font-semibold text-blue-600"> Start with a 7-day free trial.</span>
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8 mb-20">
        {plans.map((plan) => {
          const IconComponent = plan.icon;
          const isSelected = selectedPlan === plan.id;
          
          return (
            <div
              key={plan.id}
              className={`relative rounded-3xl p-8 transition-all duration-300 ${
                plan.popular
                  ? 'bg-white border-2 border-blue-500 shadow-2xl transform -translate-y-2'
                  : 'bg-white border border-gray-200 shadow-lg'
              } ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
              onClick={() => setSelectedPlan(plan.id)}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-full text-sm font-bold whitespace-nowrap">
                    MOST POPULAR
                  </div>
                </div>
              )}

              {/* Coming Soon Badge */}
              {plan.comingSoon && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gray-500 text-white px-6 py-2 rounded-full text-sm font-bold whitespace-nowrap">
                    COMING SOON
                  </div>
                </div>
              )}

              <div className="text-center mb-8">
                <div className="flex items-center justify-center mb-4">
                  <div className={`p-3 rounded-2xl ${
                    plan.popular ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                  }`}>
                    <IconComponent className="w-8 h-8" />
                  </div>
                </div>
                
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <p className="text-gray-600 mb-6">{plan.description}</p>
                
                <div className="flex items-baseline justify-center mb-2">
                  <span className="text-4xl font-bold text-gray-900">₹{plan.price}</span>
                  {plan.price !== 'Custom' && (
                    <span className="text-gray-500 ml-2">/{plan.duration}</span>
                  )}
                </div>
                
                {plan.price === '0' && (
                  <div className="text-green-600 font-medium">No credit card required</div>
                )}
                
                {plan.price !== '0' && plan.price !== 'Custom' && (
                  <div className="text-gray-500 text-sm">₹13.33 per day</div>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
                
                {plan.limitations.map((limitation, index) => (
                  <li key={index} className="flex items-start opacity-50">
                    <div className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                    </div>
                    <span className="text-gray-500">{limitation}</span>
                  </li>
                ))}
              </ul>

              {/* Action Button */}
              <button
                onClick={() => handleUpgradeClick(plan.id)}
                disabled={plan.comingSoon || plan.id === 'free'}
                className={`w-full py-4 px-6 rounded-xl font-semibold transition-all duration-200 ${
                  plan.buttonVariant === 'primary'
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                } ${
                  plan.comingSoon || plan.id === 'free'
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:scale-105'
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
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Complete Your Purchase</h3>
              <button
                onClick={() => setShowPayment(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-blue-900">Pro Plan</span>
                <span className="font-bold text-blue-900">₹400/month</span>
              </div>
              <p className="text-blue-700 text-sm">7-day free trial • Cancel anytime</p>
            </div>

            <RazorpayPayment 
              amount={400}
              onSuccess={handlePaymentSuccess}
              onClose={() => setShowPayment(false)}
            />
          </div>
        </div>
      )}

      {/* Benefits Section */}
      <div className="max-w-7xl mx-auto mb-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Why Users Love CareerPrep Pro
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => {
            const IconComponent = benefit.icon;
            return (
              <div key={index} className="text-center">
                <div className="bg-blue-100 text-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <IconComponent className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {benefit.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* FAQ Section */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Frequently Asked Questions
        </h2>
        <div className="space-y-6">
          {faqs.map((faq, index) => (
            <div key={index} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
              <div className="flex items-start">
                <HelpCircle className="w-6 h-6 text-blue-500 mr-4 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {faq.question}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="text-center mt-16">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl p-8 text-white max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold mb-4">
            Ready to Ace Your Next Interview?
          </h3>
          <p className="text-blue-100 mb-6 text-lg">
            Join thousands of successful job seekers who landed their dream roles with CareerPrep
          </p>
          <button
            onClick={() => handleUpgradeClick('pro')}
            className="bg-white text-blue-600 px-8 py-4 rounded-xl font-bold hover:bg-gray-100 transition-colors shadow-lg hover:shadow-xl"
          >
            Start 7-Day Free Trial
          </button>
          <p className="text-blue-200 text-sm mt-4">
            No credit card required • Cancel anytime
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;