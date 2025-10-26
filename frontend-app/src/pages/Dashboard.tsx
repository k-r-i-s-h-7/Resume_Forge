// Enhanced Professional Dashboard Component with Sparkling Background
import React from 'react';
import { Mic, FileText, CheckCircle, MessageCircle, Camera, Clock, Crown, Users, Award, Shield, TrendingUp, Target, Star, Zap, ArrowRight, Sparkle } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const features = [
    {
      id: 'ai-interviewer',
      title: 'Realistic AI Interviews',
      description: 'Experience interviews as real as they get. Our advanced AI simulates actual interview scenarios with dynamic follow-up questions and real-time analysis.',
      icon: Mic,
      route: '/voice-chat',
      highlights: ['Real-time feedback', 'Dynamic questioning', 'Performance analytics']
    }
  ];

  const problemSolutionFlow = [
    {
      problem: "Interviews Feel Like Luck",
      solution: "Eliminate chance by mastering every aspect",
      icon: Target,
      color: "from-blue-500 to-blue-600"
    },
    {
      problem: "Unclear Weaknesses", 
      solution: "Pinpoint exact areas for improvement",
      icon: TrendingUp,
      color: "from-blue-600 to-blue-700"
    },
    {
      problem: "Lack of Confidence",
      solution: "Build unshakable interview confidence",
      icon: Shield,
      color: "from-blue-700 to-blue-800"
    }
  ];

  const howItWorks = [
    {
      step: "01",
      title: "Practice with Realistic AI",
      description: "Engage in dynamic conversations that mimic real interview scenarios with adaptive questioning.",
      icon: Mic,
      bgColor: "bg-blue-50"
    },
    {
      step: "02", 
      title: "Identify Your Weaknesses",
      description: "Get detailed analysis on knowledge gaps, speech patterns, body language, and confidence levels.",
      icon: TrendingUp,
      bgColor: "bg-blue-100"
    },
    {
      step: "03",
      title: "Master Every Aspect", 
      description: "Transform weaknesses into strengths with targeted practice and actionable feedback.",
      icon: Award,
      bgColor: "bg-blue-50"
    }
  ];

  const stats = [
    { value: '10,000+', label: 'Interviews Completed', icon: Users },
    { value: '95%', label: 'Success Rate Improvement', icon: Award },
    { value: '24/7', label: 'AI Practice Available', icon: Shield }
  ];

  // Sparkle positions and animations
  const sparkles = [
    { id: 1, top: '10%', left: '5%', size: 'w-4 h-4', delay: 'delay-0' },
    { id: 2, top: '15%', left: '85%', size: 'w-3 h-3', delay: 'delay-300' },
    { id: 3, top: '40%', left: '10%', size: 'w-20 h-20', delay: 'delay-700' },
    { id: 4, top: '60%', left: '90%', size: 'w-4 h-4', delay: 'delay-1000' },
    { id: 5, top: '80%', left: '15%', size: 'w-3 h-3', delay: 'delay-500' },
    { id: 6, top: '25%', left: '50%', size: 'w-6 h-6', delay: 'delay-1200' },
    { id: 7, top: '70%', left: '70%', size: 'w-4 h-4', delay: 'delay-900' },
    { id: 8, top: '45%', left: '95%', size: 'w-3 h-3', delay: 'delay-1500' },
    { id: 9, top: '85%', left: '45%', size: 'w-5 h-5', delay: 'delay-600' },
    { id: 10, top: '30%', left: '25%', size: 'w-4 h-4', delay: 'delay-1100' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-500 to-blue-700 relative overflow-hidden">
      {/* Static Sparkle Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {sparkles.map((sparkle) => (
          <div
            key={sparkle.id}
            className={`absolute ${sparkle.size}`}
            style={{ top: sparkle.top, left: sparkle.left }}
          >
            <Sparkle className="w-full h-full text-blue-400/20" />
          </div>
        ))}
      </div>

      {/* Enhanced Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Larger, more vibrant gradient orbs */}
        <div className="absolute -top-60 -right-60 w-96 h-96 bg-gradient-to-r from-blue-300 to-blue-400 rounded-full blur-3xl opacity-40"></div>
        <div className="absolute -bottom-60 -left-60 w-96 h-96 bg-gradient-to-r from-blue-200 to-blue-300 rounded-full blur-3xl opacity-40"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-500 rounded-full blur-3xl opacity-20"></div>
        
        {/* Additional floating elements */}
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
        <div className="absolute bottom-1/3 right-1/3 w-24 h-24 bg-blue-600/20 rounded-full blur-2xl"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        {/* Header Section */}
        <header className="flex justify-between items-center mb-20 pt-8">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-white rounded-full animate-pulse shadow-lg"></div>
            <span className="text-white font-bold text-xl drop-shadow-lg">CareerPrep AI</span>
          </div>
          
          <Link 
            to="/voice-chat" 
            className="group inline-flex items-center bg-white/20 backdrop-blur-sm text-white px-8 py-3 rounded-xl font-semibold hover:bg-white/30 transition-all shadow-lg hover:shadow-xl hover:scale-105 border border-white/20"
          >
            Try Interview AI
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </header>

        {/* Hero Section */}
        <section className="text-center mb-28">
          <div className="inline-flex items-center bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-medium mb-8 border border-white/20">
            <Zap className="w-4 h-4 mr-2" />
            Transform Your Interview Performance
          </div>
          
          <h1 className="text-6xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
            Beat Interview Luck
            <span className="block text-blue-900 mt-2 drop-shadow-md">Through Mastery</span>
          </h1>
          
          <p className="text-xl text-blue-900 max-w-3xl mx-auto leading-relaxed mb-12 font-medium drop-shadow-sm">
            People say interviews are luck-based. The only way to beat luck is by leaving no room for failure. 
            <span className="font-semibold text-white"> Discover your weaknesses and transform them into strengths.</span>
          </p>

          {/* Stats Section */}
          <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto">
            {stats.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <div key={index} className="text-center group">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all border border-white/20">
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-white drop-shadow-lg">{stat.value}</div>
                  <div className="text-blue-900 text-sm font-medium drop-shadow-sm">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Problem-Solution Flow */}
        <section className="mb-28">
          <div className="grid md:grid-cols-3 gap-6">
            {problemSolutionFlow.map((item, index) => {
              const IconComponent = item.icon;
              return (
                <div key={index} className="relative group">
                  <div className={`bg-gradient-to-br ${item.color} text-white p-8 rounded-2xl shadow-2xl h-full transform group-hover:scale-105 transition-all duration-300 border border-white/20 backdrop-blur-sm`}>
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-6 backdrop-blur-sm">
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold mb-3 opacity-95 drop-shadow-sm">{item.problem}</h3>
                    <p className="text-blue-100 font-medium drop-shadow-sm">{item.solution}</p>
                  </div>
                  
                  {/* Connector lines for desktop */}
                  {index < problemSolutionFlow.length - 1 && (
                    <div className="hidden md:block absolute top-1/2 -right-3 w-6 h-0.5 bg-white/40 transform -translate-y-1/2 z-10 backdrop-blur-sm"></div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Main Feature Showcase */}
        <section className="mb-28">
          <div className="bg-white/20 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-white/20">
            <div className="grid lg:grid-cols-2 gap-0">
              {/* Content Side */}
              <div className="p-12">
                <div className="inline-flex items-center bg-white/30 text-white px-4 py-2 rounded-full text-sm font-medium mb-6 backdrop-blur-sm border border-white/20">
                  <Star className="w-4 h-4 mr-2" />
                  Featured Tool
                </div>
                
                <h2 className="text-4xl font-bold text-white mb-6 drop-shadow-lg">
                  Realistic AI Interviewer
                </h2>
                
                <p className="text-lg text-blue-900 mb-8 leading-relaxed font-medium drop-shadow-sm">
                  Experience interviews that feel 100% real. Our AI adapts to your responses, asks follow-up questions, 
                  and provides instant feedback on your performance, communication skills, and knowledge gaps.
                </p>

                <div className="space-y-4 mb-8">
                  {['Real-time performance analytics', 'Speech pattern analysis', 'Confidence scoring', 'Knowledge gap identification'].map((item, index) => (
                    <div key={index} className="flex items-center">
                      <CheckCircle className="w-5 h-5 text-green-300 mr-3 drop-shadow-sm" />
                      <span className="text-white font-medium drop-shadow-sm">{item}</span>
                    </div>
                  ))}
                </div>

                <Link 
                  to="/voice-chat" 
                  className="inline-flex items-center bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl hover:scale-105"
                >
                  <Mic className="w-5 h-5 mr-2" />
                  Start Practice Interview
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </div>

              {/* Visual Side */}
              <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-12 flex items-center justify-center relative">
                <div className="text-white text-center">
                  <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                    <Mic className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 drop-shadow-lg">Try It Now</h3>
                  <p className="text-blue-200 mb-6 drop-shadow-sm">Experience the future of interview preparation</p>
                  <div className="inline-flex items-center bg-white/20 px-4 py-2 rounded-lg backdrop-blur-sm border border-white/20">
                    <Clock className="w-4 h-4 mr-2" />
                    <span className="drop-shadow-sm">Instant Setup</span>
                  </div>
                </div>
                
                {/* Floating elements */}
                <div className="absolute top-8 left-8 w-4 h-4 bg-white/30 rounded-full animate-pulse"></div>
                <div className="absolute bottom-8 right-8 w-6 h-6 bg-white/20 rounded-full animate-pulse delay-75"></div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-28">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4 drop-shadow-lg">
              How We Transform Your Interview Skills
            </h2>
            <p className="text-blue-900 text-lg max-w-2xl mx-auto font-medium drop-shadow-sm">
              A systematic approach to identifying weaknesses and building interview mastery
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((step, index) => {
              const IconComponent = step.icon;
              return (
                <div key={index} className="relative group">
                  <div className={`bg-white/20 backdrop-blur-sm p-8 rounded-2xl h-full transform group-hover:scale-105 transition-all duration-300 border border-white/20`}>
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-12 h-12 bg-white/30 rounded-xl flex items-center justify-center text-white font-bold text-lg backdrop-blur-sm">
                        {step.step}
                      </div>
                      <IconComponent className="w-8 h-8 text-white drop-shadow-sm" />
                    </div>
                    
                    <h3 className="text-xl font-semibold text-white mb-4 drop-shadow-lg">{step.title}</h3>
                    <p className="text-blue-900 leading-relaxed font-medium drop-shadow-sm">{step.description}</p>
                  </div>
                  
                  {/* Progress line */}
                  {index < howItWorks.length - 1 && (
                    <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-white/40 transform -translate-y-1/2 z-10 backdrop-blur-sm"></div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Final CTA */}
        <section className="text-center bg-white/20 backdrop-blur-sm rounded-3xl p-16 shadow-2xl border border-white/20">
          <h2 className="text-4xl font-bold text-white mb-6 drop-shadow-lg">
            Ready to Eliminate Interview Luck?
          </h2>
          <p className="text-blue-900 text-xl mb-8 max-w-2xl mx-auto leading-relaxed font-medium drop-shadow-sm">
            Start your journey to interview mastery today. Discover your weaknesses, 
            build unshakable confidence, and ace your next interview.
          </p>
          
          <div className="flex justify-center space-x-6">
            <Link 
              to="/voice-chat" 
              className="bg-white text-blue-600 px-10 py-4 rounded-xl font-semibold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl hover:scale-105 flex items-center"
            >
              <Mic className="w-5 h-5 mr-2" />
              Start Free Practice
            </Link>
            
            <button className="border-2 border-white text-white px-10 py-4 rounded-xl font-semibold hover:bg-white hover:text-blue-600 transition-all flex items-center backdrop-blur-sm">
              <Target className="w-5 h-5 mr-2" />
              View Demo
            </button>
          </div>
          
          <div className="mt-8 text-blue-900 text-sm font-medium drop-shadow-sm">
            No credit card required • Instant access • Real-time feedback
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;