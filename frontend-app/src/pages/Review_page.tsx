import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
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
  MessageSquare
} from 'lucide-react';

const SessionResultPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get result data from navigation state
  const result = location.state?.result;
  
  // Handle case where no result data is available
  if (!result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 max-w-md w-full border border-white/20 shadow-2xl text-center">
          <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-white text-xl font-bold mb-4">No Results Available</h2>
          <p className="text-white/80 mb-6">Unable to load interview results. Please try again.</p>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  const { Confidence, Rating, Feedback, Selected } = result;

  // Helper function to get rating color
  const getRatingColor = (rating:number) => {
    if (rating >= 8) return 'text-green-400';
    if (rating >= 6) return 'text-yellow-400';
    if (rating >= 4) return 'text-orange-400';
    return 'text-red-400';
  };

  // Helper function to get confidence color
  const getConfidenceColor = (confidence:number) => {
    if (confidence >= 80) return 'text-green-400';
    if (confidence >= 60) return 'text-yellow-400';
    if (confidence >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  // Helper function to get selection status
  const getSelectionStatus = () => {
    if (Selected === true || Selected === "true" || Selected === "Yes") {
      return { status: "Selected", color: "text-green-400", icon: CheckCircle, bgColor: "bg-green-500/20" };
    } else {
      return { status: "Not Selected", color: "text-red-400", icon: XCircle, bgColor: "bg-red-500/20" };
    }
  };

  const selectionInfo = getSelectionStatus();

  const handleDownloadResults = () => {
    const resultData = {
      timestamp: new Date().toISOString(),
      confidence: Confidence,
      rating: Rating,
      feedback: Feedback,
      selected: Selected,
    };
    
    const dataStr = JSON.stringify(resultData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `interview-results-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30"
           style={{backgroundImage: 'url("/Interviewer_image.png")'}} />
      <div className="absolute inset-0 bg-black opacity-50" />

      <div className="relative z-10 min-h-screen py-8 px-6">
        {/* Header */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">Interview Results</h1>
                  <p className="text-blue-200">Session completed successfully</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-2 text-white mb-1">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">{new Date().toLocaleDateString()}</span>
                </div>
                <div className="flex items-center space-x-2 text-white">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">{new Date().toLocaleTimeString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Results Grid */}
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Selection Status */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <div className="text-center">
              <div className={`w-16 h-16 mx-auto mb-4 rounded-full ${selectionInfo.bgColor} flex items-center justify-center`}>
                <selectionInfo.icon className={`w-8 h-8 ${selectionInfo.color}`} />
              </div>
              <h3 className="text-white font-medium mb-2">Selection Status</h3>
              <p className={`text-2xl font-bold ${selectionInfo.color}`}>{selectionInfo.status}</p>
            </div>
          </div>

          {/* Rating */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-yellow-500/20 rounded-full flex items-center justify-center">
                <Star className={`w-8 h-8 ${getRatingColor(Rating)}`} />
              </div>
              <h3 className="text-white font-medium mb-2">Overall Rating</h3>
              <p className={`text-2xl font-bold ${getRatingColor(Rating)}`}>
                {Rating}/10
              </p>
              <div className="flex justify-center mt-2">
                {[...Array(10)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3 h-3 ${i < Rating ? getRatingColor(Rating) : 'text-gray-600'}`}
                    fill={i < Rating ? 'currentColor' : 'none'}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Confidence */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-500/20 rounded-full flex items-center justify-center">
                <TrendingUp className={`w-8 h-8 ${getConfidenceColor(Confidence)}`} />
              </div>
              <h3 className="text-white font-medium mb-2">Confidence Level</h3>
              <p className={`text-2xl font-bold ${getConfidenceColor(Confidence)}`}>
                {Confidence}%
              </p>
              <div className="w-full bg-white/20 rounded-full h-2 mt-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-1000 ${
                    Confidence >= 80 ? 'bg-green-400' :
                    Confidence >= 60 ? 'bg-yellow-400' :
                    Confidence >= 40 ? 'bg-orange-400' : 'bg-red-400'
                  }`}
                  style={{ width: `${Confidence}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Feedback Section */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <div className="flex items-center space-x-3 mb-4">
              <MessageSquare className="w-6 h-6 text-blue-300" />
              <h2 className="text-xl font-bold text-white">Detailed Feedback</h2>
            </div>
            <div className="bg-black/20 rounded-lg p-6">
              <p className="text-white/90 leading-relaxed whitespace-pre-wrap">
                {Feedback || "No feedback provided."}
              </p>
            </div>
          </div>
        </div>

        {/* Performance Summary */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <div className="flex items-center space-x-3 mb-4">
              <Award className="w-6 h-6 text-purple-300" />
              <h2 className="text-xl font-bold text-white">Performance Summary</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-white/80">Communication Skills</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-white/20 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full bg-blue-400 transition-all duration-1000"
                        style={{ width: `${Math.min(Rating * 10, 100)}%` }}
                      />
                    </div>
                    <span className="text-white font-medium">{Rating}/10</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/80">Overall Confidence</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-white/20 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full bg-green-400 transition-all duration-1000"
                        style={{ width: `${Confidence}%` }}
                      />
                    </div>
                    <span className="text-white font-medium">{Confidence}%</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="bg-black/20 rounded-lg p-4 text-center">
                  <Target className="w-8 h-8 text-green-400 mx-auto mb-2" />
                  <p className="text-white font-medium">Interview Status</p>
                  <p className={`text-lg font-bold ${selectionInfo.color}`}>
                    {selectionInfo.status}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <div className="flex flex-col md:flex-row gap-4">
              <button
                onClick={handleDownloadResults}
                className="flex items-center justify-center space-x-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-medium transition-colors"
              >
                <Download className="w-5 h-5" />
                <span>Download Results</span>
              </button>
              
              <button
                onClick={() => navigate('/')}
                className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors"
              >
                <RotateCcw className="w-5 h-5" />
                <span>New Interview</span>
              </button>
              
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center justify-center space-x-2 px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-xl font-medium transition-colors"
              >
                <Home className="w-5 h-5" />
                <span>Dashboard</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="max-w-4xl mx-auto mt-8">
          <div className="bg-white/5 backdrop-blur-md rounded-xl p-4 border border-white/10">
            <div className="flex items-center justify-center text-white/60 text-sm">
              <span>Results generated on {new Date().toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionResultPage;