// Update your Dashboard component
import React from 'react';
import { Mic, FileText, CheckCircle, MessageCircle, Camera, Clock, Crown } from 'lucide-react';
import { Link } from 'react-router-dom';
const Dashboard = () => {
  const mainFeatures = [
    {
      id: 'ai-interviewer',
      title: 'AI Mock Interviewer',
      description: 'Practice interviews with AI-powered feedback. Real-time voice interaction to help you prepare for your next job interview.',
      icon: Mic,
      route: '/voice-chat',
      status: 'Available',
      bgColor: 'bg-primary',
      available: true,
      premium: false
    },
    {
      id: 'resume-generator', 
      title: 'Resume Generator',
      description: 'Create professional resumes with AI assistance. Generate tailored content based on your experience and target role.',
      icon: FileText,
      route: '/resume-generator',
      status: 'Premium',
      bgColor: 'bg-amber-500',
      available: true,
      premium: true
    },
    {
      id: 'resume-grader',
      title: 'Resume Grader',
      description: 'Get detailed feedback on your resume. AI analysis provides scores and suggestions for improvement.',
      icon: CheckCircle,
      route: '/resume-grader', 
      status: 'Premium',
      bgColor: 'bg-amber-500',
      available: true,
      premium: true
    }
  ];

  // ... rest of your existing dashboard code

  return (
    <div className="min-h-screen bg-primary">
      <div className="min-h-screen bg-black/10 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-16">
          {/* Header - Add upgrade button */}
          <div className="text-center mb-16 relative">
            <div className="inline-flex items-center bg-primary-foreground/20 backdrop-blur-md border border-primary-foreground/30 rounded-full px-6 py-3 mb-8">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-3 animate-pulse"></div>
              <span className="text-primary-foreground font-medium">Career Prep Platform</span>
            </div>
            
            {/* Upgrade Button */}
            <div className="absolute top-0 right-0">
              <Link 
                to="/payment" 
                className="inline-flex items-center bg-gradient-to-r from-amber-500 to-orange-600 text-white px-6 py-3 rounded-full font-semibold hover:from-amber-600 hover:to-orange-700 transition-all shadow-lg hover:shadow-xl"
              >
                <Crown className="w-5 h-5 mr-2" />
                Upgrade to Premium
              </Link>
            </div>

            <h1 className="text-6xl font-bold text-primary-foreground mb-6 tracking-tight">
              AI Career Assistant
            </h1>
            <p className="text-xl text-primary-foreground/90 max-w-3xl mx-auto leading-relaxed">
              Prepare for your dream job with AI-powered mock interviews, resume generation, and professional feedback
            </p>
          </div>

          {/* Main Features - Updated with premium badges */}
          <div className="grid lg:grid-cols-3 gap-8 mb-16">
            {mainFeatures.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <div 
                  key={feature.id}
                  className={`group relative bg-white rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 ${
                    feature.available ? 'cursor-pointer hover:-translate-y-2' : 'opacity-75'
                  } ${feature.premium ? 'border-2 border-amber-300' : ''}`}
                  onClick={() => feature.available && (feature.premium ? window.location.href = '/payment' : console.log(`Navigate to: ${feature.route}`))}
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  {feature.premium && (
                    <div className="absolute -top-3 -right-3 bg-amber-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center">
                      <Crown className="w-3 h-3 mr-1" />
                      PREMIUM
                    </div>
                  )}
                  
                  <div className="flex items-start justify-between mb-6">
                    <div className={`${feature.bgColor} w-14 h-14 rounded-xl flex items-center justify-center shadow-lg`}>
                      <IconComponent className="w-7 h-7 text-white" />
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      feature.premium 
                        ? 'bg-amber-100 text-amber-700' 
                        : feature.available 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {feature.status}
                    </div>
                  </div>
                  
                  <h2 className="text-2xl font-bold text-gray-900 mb-3">{feature.title}</h2>
                  <p className="text-gray-600 mb-8 leading-relaxed text-sm">
                    {feature.description}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    {feature.available ? (
                      <button className={`px-6 py-3 rounded-lg font-semibold flex items-center group-hover:translate-x-1 transition-transform ${
                        feature.premium 
                          ? 'bg-amber-500 text-white hover:bg-amber-600' 
                          : 'bg-primary text-primary-foreground hover:bg-primary/90'
                      }`}>
                        {feature.premium ? 'Upgrade to Access' : 'Start Now'}
                        <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    ) : (
                      <div className="flex items-center text-gray-500">
                        <Clock className="w-4 h-4 mr-2" />
                        <span className="text-sm font-medium">In Development</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pricing Section */}
          <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 p-12 mb-16">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-white mb-4">
                Choose Your Plan
              </h2>
              <p className="text-white/80 text-xl">
                Flexible pricing to suit your career preparation needs
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Free Plan */}
              <div className="bg-white rounded-2xl p-8 text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Free</h3>
                <div className="text-4xl font-bold text-gray-900 mb-6">₹0</div>
                <ul className="space-y-4 mb-8">
                  <li className="text-gray-600">Basic AI Interviews</li>
                  <li className="text-gray-600">Limited to 3 sessions/month</li>
                  <li className="text-gray-600">Standard Support</li>
                  <li className="text-gray-400 line-through">Resume Generator</li>
                  <li className="text-gray-400 line-through">Advanced Analytics</li>
                </ul>
                <button className="w-full bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold">
                  Current Plan
                </button>
              </div>

              {/* Premium Plan */}
              <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-8 text-center transform scale-105 relative">
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-amber-500 text-white px-6 py-2 rounded-full font-bold">
                  MOST POPULAR
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">Premium</h3>
                <div className="text-4xl font-bold text-white mb-6">₹499<span className="text-xl">/month</span></div>
                <ul className="space-y-4 mb-8 text-white">
                  <li>Unlimited AI Interviews</li>
                  <li>Resume Generator Access</li>
                  <li>Resume Grader</li>
                  <li>Advanced Analytics</li>
                  <li>Priority Support</li>
                </ul>
                <Link 
                  to="/payment" 
                  className="w-full bg-white text-amber-600 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors block"
                >
                  Upgrade Now
                </Link>
              </div>

              {/* Pro Plan */}
              <div className="bg-white rounded-2xl p-8 text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Pro</h3>
                <div className="text-4xl font-bold text-gray-900 mb-6">₹999<span className="text-xl">/month</span></div>
                <ul className="space-y-4 mb-8">
                  <li className="text-gray-600">Everything in Premium</li>
                  <li className="text-gray-600">Custom Interview Sets</li>
                  <li className="text-gray-600">1-on-1 Career Coaching</li>
                  <li className="text-gray-600">Dedicated Support</li>
                  <li className="text-gray-600">Export Reports</li>
                </ul>
                <Link 
                  to="/payment" 
                  className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors block"
                >
                  Get Pro
                </Link>
              </div>
            </div>
          </div>

          {/* Rest of your existing dashboard code */}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;