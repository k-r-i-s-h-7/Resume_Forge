import React, { useState, useEffect } from 'react';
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
  Loader,
  Sparkles,
  BarChart3,
  Trophy,
  ChevronRight,
  Brain,
  Lightbulb,
  Target,
  Zap,
  Users,
  Crown,
  Shield
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/utils/SupabaseClient';
import remarkGfm from 'remark-gfm';

// Type definitions
interface QuestionBreakdown {
  Question: string;
  ExpectedAnswer: string;
  MainFlaw: string;
  ConfidenceBehavior: string;
}

interface SessionResult {
  Confidence: number;
  Rating: number;
  Feedback: string;
  Selected: boolean | string;
  Knowledge: number;
  QuestionBreakdown?: QuestionBreakdown[];
}

interface StatItem {
  label: string;
  value: string;
  icon: React.ComponentType<any>;
  color: string;
  bgColor: string;
  description: string;
}

interface SelectionInfo {
  status: string;
  color: string;
  icon: React.ComponentType<any>;
  bgColor: string;
  borderColor: string;
}

interface TabItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
}

interface LocationState {
  sessionId?: string;
}

const SessionResultPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const sessionId = (location.state as LocationState)?.sessionId;
  const serverUrl = 'http://localhost:8000';
  
  const [result, setResult] = useState<SessionResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('overview');
  const auth = useAuth();
  const userid = auth.user?.id ?? "";

  useEffect(() => {
    const fetchResults = async (): Promise<void> => {
      if (!sessionId) {
        setError("No session ID provided");
        setLoading(false);
        return;
      }

      try {
        const formdata = new FormData();
        formdata.append('session_id', sessionId);
        formdata.append('user_id', userid);

        const sessionResponse = await supabase.auth.getSession();
        const accessToken = sessionResponse.data.session?.access_token;

        const res = await fetch(`${serverUrl}/end_session`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`
          },
          body: formdata,
        });

        if (!res.ok) {
          throw new Error(`Failed to process session: ${res.status} ${res.statusText}`);
        }

        const resultData: SessionResult = await res.json();
        setResult(resultData);
      } catch (err: any) {
        console.error('Error fetching results:', err);
        setError(err.message || 'Failed to load interview results');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [sessionId, serverUrl, userid]);

  const getRatingColor = (rating: number): string => {
    if (rating >= 4) return 'text-green-600';
    if (rating >= 3) return 'text-amber-500';
    if (rating >= 2) return 'text-orange-500';
    return 'text-red-500';
  };

  const getConfidenceColor = (percentage: number): string => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-amber-500';
    if (percentage >= 40) return 'text-orange-500';
    return 'text-red-500';
  };

  const getSelectionStatus = (): SelectionInfo => {
    const selected = result?.Selected;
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

  const handleDownloadResults = (): void => {
    if (!result || !sessionId) return;

    const resultData = {
      sessionId: sessionId,
      timestamp: new Date().toISOString(),
      confidence: result.Confidence,
      confidencePercentage: Math.round((result.Confidence / 5) * 100),
      rating: result.Rating,
      knowledge: result.Knowledge,
      feedback: result.Feedback,
      selected: result.Selected,
      questionBreakdown: result.QuestionBreakdown,
    };
    
    const dataStr = JSON.stringify(resultData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `interview-results-${sessionId}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-400 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl p-10 max-w-md w-full border border-gray-200 shadow-lg text-center">
          <div className="relative mb-6">
            <Loader className="w-16 h-16 text-blue-600 mx-auto animate-spin" />
            <Sparkles className="w-6 h-6 text-yellow-500 absolute -top-1 -right-1 animate-pulse" />
          </div>
          <h2 className="text-gray-900 text-2xl font-bold mb-4">Analyzing Performance</h2>
          <p className="text-gray-600 text-lg mb-6">Please wait while we process your interview results...</p>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 animate-pulse rounded-full"></div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-400 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl p-10 max-w-md w-full border border-red-200 shadow-lg text-center">
          <XCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
          <h2 className="text-gray-900 text-2xl font-bold mb-4">
            {error ? 'Error Loading Results' : 'No Results Available'}
          </h2>
          <p className="text-gray-600 text-lg mb-8">
            {error || 'Unable to load interview results. Please try again.'}
          </p>
          <div className="space-y-4">
            <button
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl font-semibold transition-all duration-300 shadow-md"
            >
              Retry Analysis
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full py-4 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-semibold transition-all duration-300"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { Confidence, Rating, Feedback, Selected, Knowledge, QuestionBreakdown = [] } = result;
  const confidencePercentage = Math.round((Confidence / 5) * 100);
  const selectionInfo = getSelectionStatus();

  const stats: StatItem[] = [
    { 
      label: "Overall Rating", 
      value: `${Rating}/5`, 
      icon: Star, 
      color: getRatingColor(Rating),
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
      value: `${Knowledge}/5`, 
      icon: Brain, 
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      description: "Subject Knowledge"
    }
  ];

  const tabs: TabItem[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'feedback', label: 'Detailed Feedback', icon: FileText },
    { id: 'questions', label: 'Question Analysis', icon: Lightbulb },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-400">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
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
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Main Content Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 mb-8">
          {/* Header Section */}
          <div className="text-center mb-12">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Award className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Interview Results
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
              Your performance analysis and detailed feedback are ready for review
            </p>

            {/* Selection Status Badge */}
            <div className={`inline-flex items-center space-x-3 px-6 py-3 rounded-xl ${selectionInfo.bgColor} border ${selectionInfo.borderColor} mb-8`}>
              <selectionInfo.icon className={`w-6 h-6 ${selectionInfo.color}`} />
              <span className={`text-lg font-semibold ${selectionInfo.color}`}>
                {selectionInfo.status}
              </span>
              {Selected && <Sparkles className="w-5 h-5 text-yellow-500 animate-pulse" />}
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
              {tabs.map((tab) => {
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
                            confidencePercentage >= 40 ? 'bg-gradient-to-r from-orange-500 to-amber-600' : 'bg-gradient-to-r from-red-500 to-red-600'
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
                                  i < Rating ? getRatingColor(Rating) : 'text-gray-300'
                                }`}
                                fill={i < Rating ? 'currentColor' : 'none'}
                              />
                            ))}
                          </div>
                          <span className={`font-bold ${getRatingColor(Rating)}`}>{Rating}/5</span>
                        </div>
                      </div>
                      
                      {Knowledge && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Knowledge Depth</span>
                          <div className="flex items-center space-x-2">
                            <div className="flex space-x-1">
                              {[...Array(5)].map((_, i) => (
                                <Brain
                                  key={i}
                                  className={`w-5 h-5 transition-all ${
                                    i < Knowledge ? 'text-purple-500' : 'text-gray-300'
                                  }`}
                                  fill={i < Knowledge ? 'currentColor' : 'none'}
                                />
                              ))}
                            </div>
                            <span className="font-bold text-purple-600">{Knowledge}/5</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button
                      onClick={handleDownloadResults}
                      className="flex items-center justify-center space-x-2 px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <Download className="w-4 h-4 text-gray-600" />
                      <span className="text-gray-700 font-medium">Download Results</span>
                    </button>
                    <button
                      onClick={() => navigate('/conversation-history', { state: { sessionId } })}
                      className="flex items-center justify-center space-x-2 px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <MessageSquare className="w-4 h-4 text-gray-600" />
                      <span className="text-gray-700 font-medium">View Conversation</span>
                    </button>
                    <button
                      onClick={() => navigate('/voice-chat')}
                      className="flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span className="font-medium">New Interview</span>
                    </button>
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
                    {Feedback || "No feedback provided."}
                  </ReactMarkdown>
                </div>
              </div>
            )}

            {/* Question Analysis Tab */}
            {activeTab === 'questions' && QuestionBreakdown.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center space-x-3 mb-6">
                  <Lightbulb className="w-6 h-6 text-amber-500" />
                  <h3 className="text-xl font-semibold text-gray-900">Question Analysis</h3>
                </div>
                
                {QuestionBreakdown.map((question, index) => (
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

        {/* Bottom Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center justify-center space-x-2 px-6 py-4 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <Home className="w-5 h-5 text-gray-600" />
            <span className="text-gray-700 font-semibold">Dashboard</span>
          </button>
          
          <button
            onClick={() => navigate('/review-history')}
            className="flex items-center justify-center space-x-2 px-6 py-4 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <BarChart3 className="w-5 h-5 text-gray-600" />
            <span className="text-gray-700 font-semibold">Review History</span>
          </button>
          
          <button
            onClick={() => navigate('/payment')}
            className="flex items-center justify-center space-x-2 px-6 py-4 bg-gradient-to-r from-blue-700 to-blue-800 text-white rounded-xl hover:from-blue-800 hover:to-blue-900 transition-colors"
          >
            <Crown className="w-5 h-5" />
            <span className="font-semibold">Upgrade Features</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SessionResultPage;