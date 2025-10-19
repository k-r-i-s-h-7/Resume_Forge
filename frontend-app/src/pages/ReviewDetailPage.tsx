// src/pages/ReviewDetailPage.tsx
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { 
  CheckCircle, 
  XCircle, 
  Star, 
  TrendingUp, 
  FileText, 
  User, 
  Calendar,
  Clock,
  Download,
  Home,
  RotateCcw,
  Award,
  Target,
  MessageSquare,
  Sparkles,
  Activity,
  BarChart3,
  Trophy,
  ChevronDown,
  ChevronUp,
  Brain,
  AlertCircle,
  Lightbulb,
  ArrowLeft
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
  const [showQuestionAnalysis, setShowQuestionAnalysis] = React.useState(false);
  
  const review = location.state?.review as ReviewDetail;

  if (!review) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-6">
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-10 max-w-md w-full border border-red-500/30 shadow-2xl text-center">
          <AlertCircle className="w-20 h-20 text-red-400 mx-auto mb-6" />
          <h2 className="text-white text-2xl font-bold mb-4">Review Not Found</h2>
          <p className="text-white/80 text-lg mb-8">Unable to load review details.</p>
          <button
            onClick={() => navigate('/reviews')}
            className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Back to Reviews
          </button>
        </div>
      </div>
    );
  }

  const { confidence, rating, note, selected, knowledge, question_breakdown = [], created_at } = review;

  // Convert confidence (out of 5) to percentage
  const confidencePercentage = Math.round((confidence / 5) * 100);

  // Helper function to get rating color
  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'text-emerald-400';
    if (rating >= 3) return 'text-amber-400';
    if (rating >= 2) return 'text-orange-400';
    return 'text-red-400';
  };

  // Helper function to get confidence color
  const getConfidenceColor = (percentage: number) => {
    if (percentage >= 80) return 'text-emerald-400';
    if (percentage >= 60) return 'text-amber-400';
    if (percentage >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  // Helper function to get knowledge color
  const getKnowledgeColor = (knowledge: number) => {
    if (knowledge >= 4) return 'text-emerald-400';
    if (knowledge >= 3) return 'text-amber-400';
    if (knowledge >= 2) return 'text-orange-400';
    return 'text-red-400';
  };

  // Helper function to get selection status
  const getSelectionStatus = () => {
    if (selected === true || selected === "true" || selected === "Yes") {
      return { 
        status: "Selected", 
        color: "text-emerald-400", 
        icon: Trophy, 
        bgColor: "bg-gradient-to-br from-emerald-500/20 to-green-500/20",
        borderColor: "border-emerald-500/30"
      };
    } else {
      return { 
        status: "Not Selected", 
        color: "text-red-400", 
        icon: XCircle, 
        bgColor: "bg-gradient-to-br from-red-500/20 to-pink-500/20",
        borderColor: "border-red-500/30"
      };
    }
  };

  const selectionInfo = getSelectionStatus();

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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Animated Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      <div className="relative z-10 min-h-screen py-8 px-6">
        {/* Enhanced Header */}
        <div className="max-w-6xl mx-auto mb-12">
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
              <div className="flex items-center space-x-6">
                <button
                  onClick={() => navigate('/reviews')}
                  className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg hover:scale-105 transition-transform duration-300"
                >
                  <ArrowLeft className="w-6 h-6 text-white" />
                </button>
                <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Activity className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
                    Interview Review Details
                  </h1>
                  <p className="text-cyan-200 text-lg mt-2">Detailed analysis of your interview performance</p>
                </div>
              </div>
              <div className="text-right space-y-2">
                <div className="flex items-center justify-end space-x-2 text-white">
                  <Calendar className="w-5 h-5 text-cyan-400" />
                  <span className="font-medium">{new Date(created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center justify-end space-x-2 text-white">
                  <Clock className="w-5 h-5 text-blue-400" />
                  <span className="font-medium">{new Date(created_at).toLocaleTimeString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Results Grid */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6 mb-12">
          {/* Selection Status */}
          <div className={`${selectionInfo.bgColor} backdrop-blur-xl rounded-3xl p-6 border ${selectionInfo.borderColor} shadow-2xl relative overflow-hidden group hover:scale-105 transition-all duration-300`}>
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-black/20 flex items-center justify-center backdrop-blur-sm">
                <selectionInfo.icon className={`w-8 h-8 ${selectionInfo.color}`} />
              </div>
              <h3 className="text-white font-semibold text-sm mb-2">Selection Status</h3>
              <p className={`text-2xl font-bold ${selectionInfo.color}`}>{selectionInfo.status}</p>
              {selected && <Sparkles className="w-5 h-5 text-yellow-400 mx-auto mt-1 animate-pulse" />}
            </div>
          </div>

          {/* Rating */}
          <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 backdrop-blur-xl rounded-3xl p-6 border border-amber-500/30 shadow-2xl relative overflow-hidden group hover:scale-105 transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-black/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <Star className={`w-8 h-8 ${getRatingColor(rating)}`} fill="currentColor" />
              </div>
              <h3 className="text-white font-semibold text-sm mb-2">Overall Rating</h3>
              <p className={`text-2xl font-bold ${getRatingColor(rating)} mb-2`}>
                {rating}/5
              </p>
              <div className="flex justify-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 transition-all duration-300 ${
                      i < rating ? getRatingColor(rating) : 'text-gray-600'
                    }`}
                    fill={i < rating ? 'currentColor' : 'none'}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Confidence */}
          <div className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 backdrop-blur-xl rounded-3xl p-6 border border-cyan-500/30 shadow-2xl relative overflow-hidden group hover:scale-105 transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-black/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <TrendingUp className={`w-8 h-8 ${getConfidenceColor(confidencePercentage)}`} />
              </div>
              <h3 className="text-white font-semibold text-sm mb-2">Confidence Level</h3>
              <p className={`text-2xl font-bold ${getConfidenceColor(confidencePercentage)} mb-2`}>
                {confidencePercentage}%
              </p>
              <div className="w-full bg-black/30 rounded-full h-2 overflow-hidden backdrop-blur-sm">
                <div 
                  className={`h-2 rounded-full transition-all duration-2000 ${
                    confidencePercentage >= 80 ? 'bg-gradient-to-r from-emerald-400 to-green-500' :
                    confidencePercentage >= 60 ? 'bg-gradient-to-r from-amber-400 to-orange-400' :
                    confidencePercentage >= 40 ? 'bg-gradient-to-r from-orange-400 to-red-400' : 'bg-gradient-to-r from-red-400 to-red-600'
                  }`}
                  style={{ width: `${confidencePercentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Knowledge */}
          {knowledge && (
            <div className="bg-gradient-to-br from-violet-500/20 to-purple-500/20 backdrop-blur-xl rounded-3xl p-6 border border-violet-500/30 shadow-2xl relative overflow-hidden group hover:scale-105 transition-all duration-300">
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-black/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <Brain className={`w-8 h-8 ${getKnowledgeColor(knowledge)}`} />
                </div>
                <h3 className="text-white font-semibold text-sm mb-2">Knowledge Depth</h3>
                <p className={`text-2xl font-bold ${getKnowledgeColor(knowledge)} mb-2`}>
                  {knowledge}/5
                </p>
                <div className="flex justify-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Brain
                      key={i}
                      className={`w-4 h-4 transition-all duration-300 ${
                        i < knowledge ? getKnowledgeColor(knowledge) : 'text-gray-600'
                      }`}
                      fill={i < knowledge ? 'currentColor' : 'none'}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced Feedback Section */}
        <div className="max-w-6xl mx-auto mb-8">
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Detailed Feedback</h2>
            </div>
            <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-8 text-white border border-white/10">
              <div className="prose prose-invert prose-lg max-w-none">
                <ReactMarkdown>
                  {note || "No feedback provided."}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        </div>

        {/* Question Analysis Section */}
        {question_breakdown && question_breakdown.length > 0 && (
          <div className="max-w-6xl mx-auto mb-8">
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
              <button
                onClick={() => setShowQuestionAnalysis(!showQuestionAnalysis)}
                className="flex items-center justify-between w-full text-left mb-6"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Question-by-Question Analysis</h2>
                    <p className="text-cyan-200">Click to {showQuestionAnalysis ? 'collapse' : 'expand'} detailed breakdown</p>
                  </div>
                </div>
                {showQuestionAnalysis ? (
                  <ChevronUp className="w-6 h-6 text-cyan-400" />
                ) : (
                  <ChevronDown className="w-6 h-6 text-cyan-400" />
                )}
              </button>

              {showQuestionAnalysis && (
                <div className="space-y-6">
                  {question_breakdown.map((question, index) => (
                    <div key={index} className="bg-black/20 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                      <div className="flex items-start space-x-4 mb-4">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                          <span className="text-white font-bold text-sm">{index + 1}</span>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-white font-semibold text-lg mb-3">{question.Question}</h3>
                          
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Expected Answer */}
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <Lightbulb className="w-4 h-4 text-amber-400" />
                                <span className="text-amber-400 font-semibold">Expected Answer</span>
                              </div>
                              <p className="text-white/90 text-sm">{question.ExpectedAnswer}</p>
                            </div>

                            {/* Main Flaw */}
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <AlertCircle className="w-4 h-4 text-red-400" />
                                <span className="text-red-400 font-semibold">Main Flaw</span>
                              </div>
                              <p className="text-white/90 text-sm">{question.MainFlaw}</p>
                            </div>
                          </div>

                          {/* Confidence Behavior */}
                          <div className="mt-4 p-4 bg-white/5 rounded-xl border border-white/5">
                            <div className="flex items-center space-x-2 mb-2">
                              <TrendingUp className="w-4 h-4 text-cyan-400" />
                              <span className="text-cyan-400 font-semibold">Confidence & Behavior</span>
                            </div>
                            <p className="text-white/90 text-sm">{question.ConfidenceBehavior}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Enhanced Action Buttons */}
        <div className="max-w-6xl mx-auto mb-8">
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={handleDownloadResults}
                className="flex items-center justify-center space-x-3 px-8 py-4 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                <Download className="w-5 h-5" />
                <span>Download Results</span>
              </button>
              
              <button
                onClick={() => navigate('/voice-chat')}
                className="flex items-center justify-center space-x-3 px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                <RotateCcw className="w-5 h-5" />
                <span>New Interview</span>
              </button>
              
              <button
                onClick={() => navigate('/reviews')}
                className="flex items-center justify-center space-x-3 px-8 py-4 bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                <Home className="w-5 h-5" />
                <span>Back to Reviews</span>
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Footer */}
        <div className="max-w-6xl mx-auto">
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 text-center">
            <div className="flex items-center justify-center text-white/60 text-sm space-x-2">
              <Clock className="w-4 h-4" />
              <span>Interview conducted on {new Date(created_at).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewDetailPage;