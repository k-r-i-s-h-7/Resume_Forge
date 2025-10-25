import React from 'react';
import { Mic, CheckCircle, Users, Award, Shield, ArrowRight, Zap, Target, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const benefits = [
    {
      icon: Target,
      title: 'Identify Your Weak Spots',
      description: 'Get detailed insights into where your knowledge gaps, confidence levels, and communication skills need improvement.'
    },
    {
      icon: Zap,
      title: 'Real-Time Feedback',
      description: 'Receive instant, actionable feedback on every answer to help you improve faster and build stronger interview skills.'
    },
    {
      icon: TrendingUp,
      title: 'Track Progress',
      description: 'Monitor your improvement across knowledge, confidence, and speech skills with comprehensive performance analytics.'
    }
  ];

  const stats = [
    { value: '10,000+', label: 'Users Trained', icon: Users },
    { value: '95%', label: 'Success Rate', icon: Award },
    { value: '24/7', label: 'AI Support', icon: Shield }
  ];

  return (
    <div className="bg-gradient-to-r from-white to-blue-400 min-h-screen">
      {/* Navigation */}
      <nav className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
          <span className="text-blue-800 font-semibold text-lg">CareerPrep AI</span>
        </div>
        <button className="text-blue-700 hover:text-blue-800 font-semibold transition-colors">
          Sign In
        </button>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Master Interviews with
            <span className="text-blue-700"> Realistic AI Practice</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
            Interviews are often seen as luck-based. The truth? There's no room for luck when you leave no room for failure. Practice with interviews as realistic as they get, identify your weaknesses, and become interview-ready.
          </p>
          
          <button className="inline-flex items-center bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-4 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl text-lg">
            Try It Out Now
            <ArrowRight className="w-5 h-5 ml-3" />
          </button>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto mb-12">
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <div key={index} className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <IconComponent className="w-6 h-6 text-blue-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-gray-500 text-sm">{stat.label}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Feature Section */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="grid lg:grid-cols-2 gap-12 items-center p-12">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                <span className="text-blue-600 font-semibold text-sm uppercase tracking-wide">Core Feature</span>
              </div>
              
              <h2 className="text-4xl font-bold text-gray-900 mb-6 leading-tight">
                AI Mock Interviewer Built for Excellence
              </h2>
              
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Experience interviews that feel exactly like the real thing. Our advanced AI conducts realistic interviews, analyzes your responses, and provides comprehensive feedback on every aspect of your performance.
              </p>

              <div className="space-y-4 mb-10">
                <div className="flex items-start space-x-4">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Realistic Interview Experience</h3>
                    <p className="text-gray-600 text-sm">Practice with interviews that mirror real-world scenarios and questioning patterns</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Deep Performance Analysis</h3>
                    <p className="text-gray-600 text-sm">Get detailed insights into your knowledge, confidence, and communication skills</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Actionable Feedback</h3>
                    <p className="text-gray-600 text-sm">Receive specific, implementable recommendations to improve with every practice session</p>
                  </div>
                </div>
              </div>

              <button className="inline-flex items-center bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                Start Your First Interview
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>

            <div className="relative">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8 border-2 border-blue-200 h-96 flex flex-col items-center justify-center">
                <div className="bg-white rounded-full w-24 h-24 flex items-center justify-center mb-6 shadow-lg">
                  <Mic className="w-12 h-12 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 text-center mb-2">Interactive AI Interviews</h3>
                <p className="text-gray-600 text-center text-sm">Real-time voice interaction with advanced AI</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">What You'll Discover</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Our platform reveals the gaps between where you are and where you need to be
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => {
            const IconComponent = benefit.icon;
            return (
              <div key={index} className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-all border border-gray-100">
                <div className="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
                  <IconComponent className="w-7 h-7 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{benefit.title}</h3>
                <p className="text-gray-600 leading-relaxed">{benefit.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-12 text-white text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold mb-6">No Room for Failure</h2>
            <p className="text-lg leading-relaxed mb-8 text-blue-50">
              Everyone says interviews are luck-based. But luck is just another word for being unprepared. By practicing with our realistic AI interviews, you'll leave no stone unturned. You'll know your strengths, understand your weaknesses, and master the skills that matter. When you walk into that interview room, luck won't be a factor—your preparation will be.
            </p>
            <button className="inline-flex items-center bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              Start Practicing Today
              <ArrowRight className="w-4 h-4 ml-2" />
            </button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Ready to Master Your Interviews?
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of professionals who've transformed their interview skills with our AI platform.
          </p>
          <button className="inline-flex items-center bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-4 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl text-lg">
            Try It Out Now
            <ArrowRight className="w-5 h-5 ml-3" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 text-center text-gray-500 text-sm border-t border-gray-200 mt-8">
        <p>© 2024 CareerPrep AI. All rights reserved. | Master interviews through intelligent practice.</p>
      </footer>
    </div>
  );
};

export default Dashboard;