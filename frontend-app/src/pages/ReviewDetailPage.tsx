// src/pages/ReviewDetailPage.tsx
import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { 
  CheckCircle, 
  XCircle, 
  Star, 
  TrendingUp, 
  FileText, 
  Calendar,
  Clock,
  Download,
  Home,
  RotateCcw,
  Award,
  MessageSquare,
  Sparkles,
  BarChart3,
  Trophy,
  Brain,
  Lightbulb,
  ArrowLeft,
  Crown,
  Target,
  Zap,
  Users,
  Shield
} from 'lucide-react';
import remarkGfm from 'remark-gfm';

interface ReviewDetail {
  session_id: string;
  confidence: number;
  rating: number;
  knowledge: number;
  selected: boolean;
  note: string;
  created_at: string;
  question_breakdown?: any[];
}

const ReviewDetailPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  
  const review = location.state?.review as ReviewDetail;
  const session_id = review?.session_id;

  if (!review) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-400 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl p-10 max-w-md w-full border border-red-200 shadow-lg text-center">
          <XCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
          <h2 className="text-gray-900 text-2xl font-bold mb-4">Review Not Found</h2>
          <p className="text-gray-600 text-lg mb-8">Unable to load review details.</p>
          <button
            onClick={() => navigate('/review-history')}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl font-semibold transition-all duration-300 shadow-md"
          >
            Back to Reviews
          </button>
        </div>
      </div>
    );
  }

  const { confidence, rating, note, selected, knowledge, question_breakdown = [], created_at } = review;

  const confidencePercentage = Math.round((confidence / 5) * 100);

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'text-green-600';
    if (rating >= 3) return 'text-amber-500';
    if (rating >= 2) return 'text-orange-500';
    return 'text-red-500';
  };

  const getConfidenceColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-amber-500';
    if (percentage >= 40) return 'text-orange-500';
    return 'text-red-500';
  };

  const getSelectionStatus = () => {
    if (selected === true || selected === "true" || selected === "Yes") {
      return { 
        status: "Selected", 
        color: "text-green-600", 
        icon: Trophy, 
        bgColor: "bg-green-50",
        borderColor: "border-green-200"
      };
    } else {
      return { 
        status: "Not Selected", 
        color: "text-red-500", 
        icon: XCircle, 
        bgColor: "bg-red-50",
        borderColor: "border-red-200"
      };
    }
  };

  const selectionInfo = getSelectionStatus();

  const stats = [
    { 
      label: "Overall Rating", 
      value: `${rating}/5`, 
      icon: Star, 
      color: getRatingColor(rating),
      bgColor: "bg-amber-50",
      description: "Interview Performance"
    },
    { 
      label: "Confidence", 
      value: `${confidencePercentage}%`, 
      icon: TrendingUp, 
      color: getConfidenceColor(confidencePercentage),
      bgColor: "bg-blue-50",
      description: "Speaking Confidence"
    },
    { 
      label: "Knowledge", 
      value: `${knowledge}/5`, 
      icon: Brain, 
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      description: "Subject Knowledge"
    }
  ];

  const handleDownloadResults = () => {
    const resultData = {
      sessionId: review.session_id,
      timestamp: created_at,
      confidence: confidence,
      confidencePercentage: confidencePercentage,
      rating: rating,
      knowledge: knowledge,
      feedback: note,
      selected: selected,
      questionBreakdown: question_breakdown,
    };
    
    const dataStr = JSON.stringify(resultData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `interview-results-${new Date(created_at).toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-400 py-24">
      {/* Header */}
      {/* <div className="w-[90%] justify-center justify-self-center  bg-white border-b border-gray-200 rounded-lg">
        <div className=" max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              
              <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
              <span className="text-blue-800 font-semibold text-lg">CareerPrep AI</span>
            </div>
            
            <button 
              onClick={() => navigate('/payment')}
              className="inline-flex items-center bg-gradient-to-r from-blue-700 to-blue-800 text-white px-6 py-2.5 rounded-lg font-semibold hover:from-blue-800 hover:to-blue-900 transition-all shadow-md text-sm"
            >
              <Crown className="w-4 h-4 mr-2" />
              Upgrade to Premium
            </button>
          </div>
        </div>
      </div> */}

      <div className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Main Content Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 mb-8">
          {/* Header Section */}
          <button
                onClick={() => navigate('/reviews')}
                className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center hover:bg-gray-200 transition-colors "
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            {/* <button 
              onClick={() => navigate('/payment')}
              className="inline-flex items-end bg-gradient-to-r from-blue-700 to-blue-800 text-white px-6 py-2.5 rounded-lg font-semibold hover:from-blue-800 hover:to-blue-900 transition-all shadow-md text-sm justify-end "
            >
              <Crown className="w-4 h-4 mr-2" />
              Upgrade to Premium
            </button> */}
          <div className="text-center mb-12">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Award className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Interview Review Details
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
              Detailed analysis of your interview performance from {new Date(created_at).toLocaleDateString()}
            </p>

            {/* Selection Status Badge */}
            <div className={`inline-flex items-center space-x-3 px-6 py-3 rounded-xl ${selectionInfo.bgColor} border ${selectionInfo.borderColor} mb-8`}>
              <selectionInfo.icon className={`w-6 h-6 ${selectionInfo.color}`} />
              <span className={`text-lg font-semibold ${selectionInfo.color}`}>
                {selectionInfo.status}
              </span>
              {selected && <Sparkles className="w-5 h-5 text-yellow-500 animate-pulse" />}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
              {stats.map((stat, index) => {
                const IconComponent = stat.icon;
                return (
                  <div key={index} className={`${stat.bgColor} rounded-xl p-6 border border-gray-200 text-center`}>
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                      <IconComponent className={`w-6 h-6 ${stat.color}`} />
                    </div>
                    <div className={`text-2xl font-bold ${stat.color} mb-2`}>{stat.value}</div>
                    <div className="text-gray-900 font-semibold mb-1">{stat.label}</div>
                    <div className="text-gray-500 text-sm">{stat.description}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="border-b border-gray-200 mb-8">
            <nav className="flex space-x-8">
              {[
                { id: 'overview', label: 'Performance Overview', icon: BarChart3 },
                { id: 'feedback', label: 'Detailed Feedback', icon: FileText },
                { id: 'questions', label: 'Question Analysis', icon: Lightbulb },
              ].map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === tab.id
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <IconComponent className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="min-h-[400px]">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Confidence Meter */}
                  <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                    <div className="flex items-center space-x-3 mb-6">
                      <TrendingUp className="w-6 h-6 text-blue-600" />
                      <h3 className="text-lg font-semibold text-gray-900">Confidence Level</h3>
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Current Level</span>
                        <span className={`text-lg font-bold ${getConfidenceColor(confidencePercentage)}`}>
                          {confidencePercentage}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                        <div 
                          className={`h-3 rounded-full transition-all duration-2000 ${
                            confidencePercentage >= 80 ? 'bg-gradient-to-r from-green-500 to-green-600' :
                            confidencePercentage >= 60 ? 'bg-gradient-to-r from-amber-500 to-amber-600' :
                            confidencePercentage >= 40 ? 'bg-gradient-to-r from-orange-500 to-orange-600' : 'bg-gradient-to-r from-red-500 to-red-600'
                          }`}
                          style={{ width: `${confidencePercentage}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>Low</span>
                        <span>High</span>
                      </div>
                    </div>
                  </div>

                  {/* Rating Breakdown */}
                  <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                    <div className="flex items-center space-x-3 mb-6">
                      <Star className="w-6 h-6 text-amber-500" />
                      <h3 className="text-lg font-semibold text-gray-900">Rating Breakdown</h3>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Overall Score</span>
                        <div className="flex items-center space-x-2">
                          <div className="flex space-x-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-5 h-5 transition-all ${
                                  i < rating ? getRatingColor(rating) : 'text-gray-300'
                                }`}
                                fill={i < rating ? 'currentColor' : 'none'}
                              />
                            ))}
                          </div>
                          <span className={`font-bold ${getRatingColor(rating)}`}>{rating}/5</span>
                        </div>
                      </div>
                      
                      {knowledge && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Knowledge Depth</span>
                          <div className="flex items-center space-x-2">
                            <div className="flex space-x-1">
                              {[...Array(5)].map((_, i) => (
                                <Brain
                                  key={i}
                                  className={`w-5 h-5 transition-all ${
                                    i < knowledge ? 'text-purple-500' : 'text-gray-300'
                                  }`}
                                  fill={i < knowledge ? 'currentColor' : 'none'}
                                />
                              ))}
                            </div>
                            <span className="font-bold text-purple-600">{knowledge}/5</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Session Information */}
                <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Session Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center space-x-3">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <div>
                        <div className="text-gray-600">Date</div>
                        <div className="text-gray-900 font-medium">{new Date(created_at).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Clock className="w-4 h-4 text-blue-600" />
                      <div>
                        <div className="text-gray-600">Time</div>
                        <div className="text-gray-900 font-medium">{new Date(created_at).toLocaleTimeString()}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Feedback Tab */}
            {activeTab === 'feedback' && (
              <div className="bg-gray-50 rounded-xl p-8 border border-gray-200">
                <div className="flex items-center space-x-3 mb-6">
                  <FileText className="w-6 h-6 text-blue-600" />
                  <h3 className="text-xl font-semibold text-gray-900">Detailed Feedback</h3>
                </div>
                <div className="prose prose-lg max-w-none bg-white rounded-xl p-6 border border-gray-200">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {note || "No feedback provided."}
                  </ReactMarkdown>
                </div>
              </div>
            )}

            {/* Question Analysis Tab */}
            {activeTab === 'questions' && question_breakdown.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center space-x-3 mb-6">
                  <Lightbulb className="w-6 h-6 text-amber-500" />
                  <h3 className="text-xl font-semibold text-gray-900">Question Analysis</h3>
                  <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-sm font-medium">
                    {question_breakdown.length} questions analyzed
                  </span>
                </div>
                
                {question_breakdown.map((question, index) => (
                  <div key={index} className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                    <div className="flex items-start space-x-4 mb-4">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                        <span className="text-white font-bold text-sm">{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900 mb-4">{question.Question}</h4>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-4">
                          <div className="space-y-3">
                            <div className="flex items-center space-x-2">
                              <Target className="w-4 h-4 text-green-600" />
                              <span className="text-green-600 font-semibold">Expected Answer</span>
                            </div>
                            <p className="text-gray-700 text-sm bg-white rounded-lg p-4 border border-gray-200">
                              {question.ExpectedAnswer}
                            </p>
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-center space-x-2">
                              <Zap className="w-4 h-4 text-red-500" />
                              <span className="text-red-500 font-semibold">Main Flaw</span>
                            </div>
                            <p className="text-gray-700 text-sm bg-white rounded-lg p-4 border border-gray-200">
                              {question.MainFlaw}
                            </p>
                          </div>
                        </div>

                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <div className="flex items-center space-x-2 mb-2">
                            <TrendingUp className="w-4 h-4 text-blue-500" />
                            <span className="text-blue-500 font-semibold">Confidence & Behavior</span>
                          </div>
                          <p className="text-gray-700 text-sm">{question.ConfidenceBehavior}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <button
            onClick={handleDownloadResults}
            className="flex items-center justify-center space-x-2 px-6 py-4 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <Download className="w-5 h-5 text-gray-600" />
            <span className="text-gray-700 font-semibold">Download Results</span>
          </button>
          
          <button
            onClick={() => navigate('/conversation-history', { state: { session_id } })}
            className="flex items-center justify-center space-x-2 px-6 py-4 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <MessageSquare className="w-5 h-5 text-gray-600" />
            <span className="text-gray-700 font-semibold">View Conversation</span>
          </button>
          
          <button
            onClick={() => navigate('/voice-chat')}
            className="flex items-center justify-center space-x-2 px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
            <span className="font-semibold">New Interview</span>
          </button>
          
          <button
            onClick={() => navigate('/review-history')}
            className="flex items-center justify-center space-x-2 px-6 py-4 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <Home className="w-5 h-5 text-gray-600" />
            <span className="text-gray-700 font-semibold">Back to Reviews</span>
          </button>
        </div>

        {/* Footer Info */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 text-center">
          <div className="flex items-center justify-center text-gray-500 text-sm space-x-2">
            <Clock className="w-4 h-4" />
            <span>Interview conducted on {new Date(created_at).toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewDetailPage;