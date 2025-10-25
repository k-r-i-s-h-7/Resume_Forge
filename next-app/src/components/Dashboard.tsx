
import React from 'react';
import { Mic, FileText, CheckCircle, MessageCircle, Camera, Clock, Crown, Users, Award, Shield } from 'lucide-react';
import Link from 'next/link';

const Dashboard = () => {
  const mainFeatures = [
    {
      id: 'ai-interviewer',
      title: 'AI Mock Interviewer',
      description: 'Practice with realistic AI interviews and receive detailed feedback on your responses and communication skills.',
      icon: Mic,
      route: '/voice-chat',
      status: 'Available',
      bgColor: 'bg-blue-600',
      available: true,
      premium: false
    },
    {
      id: 'resume-generator', 
      title: 'Resume Generator',
      description: 'Create professional, ATS-optimized resumes tailored to your target roles and industries.',
      icon: FileText,
      route: '/resume-generator',
      status: 'Premium',
      bgColor: 'bg-blue-800',
      available: true,
      premium: true
    },
    {
      id: 'resume-grader',
      title: 'Resume Grader',
      description: 'Get comprehensive analysis and actionable feedback to improve your resume effectiveness.',
      icon: CheckCircle,
      route: '/resume-grader', 
      status: 'Premium',
      bgColor: 'bg-blue-800',
      available: true,
      premium: true
    }
  ];

  const stats = [
    { value: '10,000+', label: 'Users Trained', icon: Users },
    { value: '95%', label: 'Success Rate', icon: Award },
    { value: '24/7', label: 'AI Support', icon: Shield }
  ];

  return (
    <div className="harms-screen bg-gradient-to-br from-white to-blue-400 overflow-hidden">
      <div className="h-full overflow-y-auto overscroll-contain">
        <div className="relative max-w-7xl mx-auto px-6 py-28">
          {/* Header Section */}
          <header className="flex justify-between items-center mb-20">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
              <span className="text-blue-800 font-semibold text-lg">CareerPrep AI</span>
            </div>
            
            <Link 
              href="/payment" 
              className="inline-flex items-center bg-gradient-to-r from-blue-700 to-blue-800 text-white px-8 py-3 rounded-lg font-semibold hover:from-blue-800 hover:to-blue-900 transition-all shadow-md hover:shadow-lg"
            >
              <Crown className="w-5 h-5 mr-2" />
              Upgrade to Premium
            </Link>
          </header>

          {/* Hero Section */}
          <section className="text-center mb-24">
            <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
              Advance Your Career with 
              <span className="text-blue-700"> AI-Powered</span> Preparation
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-12">
              Comprehensive interview practice, resume optimization, and career coaching powered by advanced artificial intelligence.
            </p>

            {/* Stats Section */}
            <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto">
              {stats.map((stat, index) => {
                const IconComponent = stat.icon;
                return (
                  <div key={index} className="text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <IconComponent className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                    <div className="text-gray-500 text-sm">{stat.label}</div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Main Features Section */}
          <section className="mb-24">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Professional Tools</h2>
              <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                Access our suite of AI-powered career preparation tools designed to help you succeed.
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {mainFeatures.map((feature, index) => {
                const IconComponent = feature.icon;
                return (
                  <div 
                    key={feature.id}
                    className={`group relative bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 ${
                      feature.available ? 'cursor-pointer' : 'opacity-75'
                    } ${feature.premium ? 'ring-2 ring-blue-200' : ''}`}
                    onClick={() => feature.available && (feature.premium ? window.location.href = '/payment' : console.log(`Navigate to: ${feature.route}`))}
                  >
                    {feature.premium && (
                      <div className="absolute -top-2 -right-2 bg-gradient-to-r from-blue-700 to-blue-800 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center shadow-md">
                        <Crown className="w-3 h-3 mr-1" />
                        PREMIUM
                      </div>
                    )}
                    
                    <div className="flex items-start justify-between mb-6">
                      <div className={`${feature.bgColor} w-12 h-12 rounded-lg flex items-center justify-center shadow-sm`}>
                        <IconComponent className="w-6 h-6 text-white" />
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        feature.premium 
                          ? 'bg-blue-50 text-blue-700' 
                          : feature.available 
                          ? 'bg-green-50 text-green-700' 
                          : 'bg-orange-50 text-orange-700'
                      }`}>
                        {feature.status}
                      </div>
                    </div>
                    
                    <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                    <p className="text-gray-600 mb-6 leading-relaxed text-[15px]">
                      {feature.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      {feature.available ? (
                        <button className={`px-6 py-2.5 rounded-lg font-medium text-[15px] transition-colors ${
                          feature.premium 
                            ? 'bg-blue-600 text-white hover:bg-blue-700' 
                            : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                        }`}>
                          {feature.premium ? 'Upgrade to Access' : 'Get Started'}
                        </button>
                      ) : (
                        <div className="flex items-center text-gray-500">
                          <Clock className="w-4 h-4 mr-2" />
                          <span className="text-sm">Coming Soon</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Pricing Section */}
          <section className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12 mb-16">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Choose Your Plan
              </h2>
              <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                Select the plan that best fits your career preparation needs and goals
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {/* Free Plan */}
              <div className="bg-gray-50 rounded-xl p-8 border border-gray-200">
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">Starter</h3>
                <div className="text-3xl font-bold text-gray-900 mb-2">₹0</div>
                <div className="text-gray-500 text-sm mb-6">Forever free</div>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center text-gray-600">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                    Basic AI Interviews
                  </li>
                  <li className="flex items-center text-gray-600">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                    3 sessions/month
                  </li>
                  <li className="flex items-center text-gray-400">
                    <CheckCircle className="w-5 h-5 text-gray-300 mr-3" />
                    Resume Generator
                  </li>
                  <li className="flex items-center text-gray-400">
                    <CheckCircle className="w-5 h-5 text-gray-300 mr-3" />
                    Advanced Analytics
                  </li>
                </ul>
                <button className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors">
                  Current Plan
                </button>
              </div>

              {/* Premium Plan - Highlighted */}
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-8 text-white relative transform scale-105 shadow-xl">
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-blue-800 text-white px-6 py-2 rounded-full font-semibold text-sm">
                  RECOMMENDED
                </div>
                <h3 className="text-2xl font-semibold mb-4">Professional</h3>
                <div className="text-3xl font-bold mb-2">₹499</div>
                <div className="text-blue-100 text-sm mb-6">per month</div>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-white mr-3" />
                    Unlimited AI Interviews
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-white mr-3" />
                    Resume Generator
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-white mr-3" />
                    Resume Grader
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-white mr-3" />
                    Advanced Analytics
                  </li>
                </ul>
                <Link 
                  href="/payment" 
                  className="w-full bg-white text-blue-600 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors block text-center"
                >
                  Upgrade Now
                </Link>
              </div>

              {/* Pro Plan */}
              <div className="bg-gray-50 rounded-xl p-8 border border-gray-200">
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">Enterprise</h3>
                <div className="text-3xl font-bold text-gray-900 mb-2">₹999</div>
                <div className="text-gray-500 text-sm mb-6">per month</div>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center text-gray-600">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                    All Professional Features
                  </li>
                  <li className="flex items-center text-gray-600">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                    Custom Interviews
                  </li>
                  <li className="flex items-center text-gray-600">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                    1-on-1 Coaching
                  </li>
                  <li className="flex items-center text-gray-600">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                    Dedicated Support
                  </li>
                </ul>
                <Link 
                  href="/payment" 
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors block text-center"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="text-center bg-blue-600 rounded-2xl p-12">
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to Advance Your Career?
            </h2>
            <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of professionals who have accelerated their career growth with our AI-powered platform.
            </p>
            <div className="flex justify-center space-x-4">
              <Link 
                href="/payment" 
                className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                Start Free Trial
              </Link>
              <button className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors">
                Schedule Demo
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
