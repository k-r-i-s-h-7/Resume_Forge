import React from 'react';
import { Mic, FileText, CheckCircle, MessageCircle, Camera, Clock } from 'lucide-react';

const Dashboard = () => {
  const mainFeatures = [
    {
      id: 'ai-interviewer',
      title: 'AI Mock Interviewer',
      description: 'Practice interviews with AI-powered feedback. Real-time voice interaction to help you prepare for your next job interview.',
      icon: Mic,
      route: '/voice-chat',
      status: 'Available',
      bgColor: 'bg-blue-500',
      available: true
    },
    {
      id: 'resume-generator', 
      title: 'Resume Generator',
      description: 'Create professional resumes with AI assistance. Generate tailored content based on your experience and target role.',
      icon: FileText,
      route: '/resume-generator',
      status: 'Coming Soon',
      bgColor: 'bg-green-500',
      available: false
    },
    {
      id: 'resume-grader',
      title: 'Resume Grader',
      description: 'Get detailed feedback on your resume. AI analysis provides scores and suggestions for improvement.',
      icon: CheckCircle,
      route: '/resume-grader', 
      status: 'Coming Soon',
      bgColor: 'bg-purple-500',
      available: false
    }
  ];

  const additionalFeatures = [
    {
      id: 'websocket-chat',
      title: 'Text Chat',
      description: 'Real-time messaging for quick questions and support.',
      icon: MessageCircle,
      route: '/websocket-chat',
      available: true
    },
    {
      id: 'face-detection',
      title: 'Face Detection',
      description: 'Camera monitoring for interview practice sessions.',
      icon: Camera,
      route: '/face-detection',
      available: true
    }
  ];

  return (
    <div className="min-h-screen bg-blue-500">
      <div className="min-h-screen bg-black/10 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-16">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center bg-white/20 backdrop-blur-md border border-white/30 rounded-full px-6 py-3 mb-8">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-3 animate-pulse"></div>
              <span className="text-white font-medium">Career Prep Platform</span>
            </div>
            <h1 className="text-6xl font-bold text-white mb-6 tracking-tight">
              AI Career Assistant
            </h1>
            <p className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
              Prepare for your dream job with AI-powered mock interviews, resume generation, and professional feedback
            </p>
          </div>

          {/* Main Features */}
          <div className="grid lg:grid-cols-3 gap-8 mb-16">
            {mainFeatures.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <div 
                  key={feature.id}
                  className={`group relative bg-white rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 ${
                    feature.available ? 'cursor-pointer hover:-translate-y-2' : 'opacity-75'
                  }`}
                  onClick={() => feature.available && console.log(`Navigate to: ${feature.route}`)}
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  <div className="flex items-start justify-between mb-6">
                    <div className={`${feature.bgColor} w-14 h-14 rounded-xl flex items-center justify-center shadow-lg`}>
                      <IconComponent className="w-7 h-7 text-white" />
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      feature.available 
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
                      <button className="bg-gray-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors flex items-center group-hover:translate-x-1 transition-transform">
                        Start Now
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

          {/* Additional Features */}
          <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 p-8 mb-16">
            <h3 className="text-2xl font-bold text-white mb-2 text-center">
              Additional Tools
            </h3>
            <p className="text-white/80 text-center mb-8">
              Supporting features to enhance your experience
            </p>
            
            <div className="grid md:grid-cols-2 gap-6">
              {additionalFeatures.map((feature) => {
                const IconComponent = feature.icon;
                return (
                  <div 
                    key={feature.id}
                    className="bg-white/20 backdrop-blur-sm rounded-xl p-6 border border-white/30 hover:bg-white/30 transition-all cursor-pointer group"
                    onClick={() => console.log(`Navigate to: ${feature.route}`)}
                  >
                    <div className="flex items-center mb-3">
                      <div className="bg-white/20 p-2 rounded-lg mr-3">
                        <IconComponent className="w-5 h-5 text-white" />
                      </div>
                      <h4 className="font-semibold text-white">{feature.title}</h4>
                    </div>
                    <p className="text-white/80 text-sm leading-relaxed mb-4">
                      {feature.description}
                    </p>
                    <button className="text-white/90 hover:text-white text-sm font-medium flex items-center group-hover:translate-x-1 transition-transform">
                      Open Tool
                      <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-8 mb-16">
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">95%</div>
              <div className="text-white/80 text-sm">Success Rate</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">10k+</div>
              <div className="text-white/80 text-sm">Interviews Practiced</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">24/7</div>
              <div className="text-white/80 text-sm">AI Availability</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">&lt;2s</div>
              <div className="text-white/80 text-sm">Response Time</div>
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="text-center">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-8">
              <h3 className="text-2xl font-bold text-white mb-4">
                Ready to Land Your Dream Job?
              </h3>
              <p className="text-white/80 mb-6 max-w-2xl mx-auto">
                Start with our AI Mock Interviewer and get personalized feedback to improve your interview skills
              </p>
              <button className="bg-white text-gray-900 px-8 py-4 rounded-xl font-bold hover:bg-gray-100 transition-colors shadow-lg hover:shadow-xl">
                Begin Interview Practice
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;