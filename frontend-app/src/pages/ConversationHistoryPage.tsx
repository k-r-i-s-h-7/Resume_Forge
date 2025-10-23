import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { 
  MessageSquare, 
  User, 
  Bot, 
  Calendar, 
  Clock, 
  ArrowLeft,
  Download,
  Loader,
  FileText,
  Sparkles,
  MessageCircle,
  Crown,
  Home,
  BarChart3,
  ChevronRight,
  Share2,
  Copy,
  CheckCircle2
} from 'lucide-react';
import { supabase } from '@/utils/SupabaseClient';

interface ConversationMessage {
  role: string;
  content: string;
  timestamp?: string;
}

interface ConversationData {
  session_id: string;
  user_id: string;
  meta: {
    resume?: string;
    job_description?: string;
    created_at?: string;
  };
  conversation_history: ConversationMessage[];
  created_at?: string;
  updated_at?: string;
}

const ConversationHistoryPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [conversation, setConversation] = useState<ConversationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const serverUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
  const sessionId = location.state?.session_id;

  useEffect(() => {
    const fetchConversation = async () => {
      if (!sessionId) {
        setError("No session ID provided");
        setLoading(false);
        return;
      }

      try {
        const sessionResponse = await supabase.auth.getSession();
        const accessToken = sessionResponse.data.session?.access_token;

        const response = await fetch(`${serverUrl}/get_conversation`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
          },
          body: JSON.stringify({ session_id: sessionId }),
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch conversation: ${response.status}`);
        }

        const data = await response.json();
        setConversation(data);
      } catch (err: any) {
        console.error('Error fetching conversation:', err);
        setError(err.message || 'Failed to load conversation history');
      } finally {
        setLoading(false);
      }
    };

    fetchConversation();
  }, [sessionId]);

  useEffect(() => {
    scrollToBottom();
  }, [conversation]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleDownloadConversation = () => {
    if (!conversation) return;

    const conversationData = {
      sessionId: conversation.session_id,
      timestamp: new Date().toISOString(),
      meta: conversation.meta,
      conversation: conversation.conversation_history
    };
    
    const dataStr = JSON.stringify(conversationData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `conversation-${conversation.session_id}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySessionId = async () => {
    if (conversation?.session_id) {
      await navigator.clipboard.writeText(conversation.session_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center p-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 max-w-md w-full border border-blue-100 shadow-xl text-center">
          <div className="relative mb-8">
            <div className="relative">
              <Loader className="w-20 h-20 text-blue-600 mx-auto animate-spin" />
              <Sparkles className="w-8 h-8 text-blue-400 absolute -top-2 -right-2 animate-pulse" />
            </div>
          </div>
          <h2 className="text-gray-900 text-2xl font-bold mb-4">Loading Conversation</h2>
          <p className="text-gray-600 text-lg">Fetching your interview dialogue...</p>
        </div>
      </div>
    );
  }

  if (error || !conversation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center p-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 max-w-md w-full border border-red-100 shadow-xl text-center">
          <div className="w-24 h-24 bg-gradient-to-br from-red-100 to-red-200 rounded-2xl flex items-center justify-center mx-auto mb-8">
            <MessageCircle className="w-12 h-12 text-red-500" />
          </div>
          <h2 className="text-gray-900 text-2xl font-bold mb-4">
            {error ? 'Error Loading Conversation' : 'No Conversation Found'}
          </h2>
          <p className="text-gray-600 text-lg mb-8">
            {error || 'Unable to load conversation history. Please try again.'}
          </p>
          <div className="space-y-4">
            <button
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Try Again
            </button>
            <button
              onClick={() => navigate('/review-history')}
              className="w-full py-4 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-semibold transition-all duration-300"
            >
              Back to Reviews
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Enhanced Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-blue-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/review-history')}
                className="group w-12 h-12 bg-white border border-blue-100 rounded-xl flex items-center justify-center hover:bg-blue-50 hover:border-blue-200 transition-all duration-300 shadow-sm"
              >
                <ArrowLeft className="w-5 h-5 text-blue-600 group-hover:text-blue-700" />
              </button>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                  <MessageSquare className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">CareerPrep AI</h1>
                  <p className="text-sm text-blue-600 font-medium">Interview Transcript</p>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => navigate('/payment')}
              className="group inline-flex items-center bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <Crown className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
              Upgrade to Premium
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Enhanced Main Content Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-blue-100 overflow-hidden mb-8">
          {/* Enhanced Header Section */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-8 text-white">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <MessageSquare className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold mb-2">Interview Conversation</h1>
                  <p className="text-blue-100 text-lg">Complete transcript of your interview session</p>
                </div>
              </div>
              <div className="text-right">
                <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {conversation.created_at ? formatDate(conversation.created_at) : 'Unknown date'}
                  </span>
                </div>
              </div>
            </div>

            {/* Session Info & Actions */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pt-4 border-t border-blue-500/30">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-blue-200" />
                  <span className="text-blue-100 text-sm">
                    {conversation.created_at && formatTimestamp(conversation.created_at)}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleCopySessionId}
                    className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg px-3 py-1.5 transition-all duration-200 group"
                  >
                    {copied ? (
                      <CheckCircle2 className="w-4 h-4 text-green-300" />
                    ) : (
                      <Copy className="w-4 h-4 text-blue-200" />
                    )}
                    <span className="text-blue-100 text-sm font-medium">
                      {copied ? 'Copied!' : 'Copy Session ID'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleDownloadConversation}
                  className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl px-5 py-2.5 transition-all duration-200 hover:shadow-lg group"
                >
                  <Download className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
                  <span className="text-white font-semibold text-sm">Download Transcript</span>
                </button>
                
                <button
                  onClick={() => navigate('/review-history')}
                  className="flex items-center space-x-2 bg-white text-blue-700 hover:bg-blue-50 rounded-xl px-5 py-2.5 transition-all duration-200 hover:shadow-lg group"
                >
                  <BarChart3 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  <span className="font-semibold text-sm">Back to Reviews</span>
                </button>
              </div>
            </div>
          </div>

          {/* Enhanced Chat Container */}
          <div className="max-w-5xl mx-auto p-2">
            <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl border border-blue-100 overflow-hidden shadow-lg">
              {/* Enhanced Chat Header */}
              <div className="bg-white border-b border-blue-100 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-gray-900 font-semibold text-lg">Interview Transcript</h3>
                      <p className="text-gray-500 text-sm">{conversation.conversation_history.length} messages</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-500 bg-gray-100 rounded-lg px-3 py-1.5">
                      Session: {conversation.session_id.slice(0, 8)}...
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Messages Container */}
              <div className="h-[600px] overflow-y-auto p-6 space-y-6 bg-gradient-to-br from-gray-50/50 to-blue-50/50">
                {conversation.conversation_history.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-20 h-20 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <MessageCircle className="w-10 h-10 text-blue-400" />
                    </div>
                    <p className="text-gray-500 text-lg font-medium">No conversation messages found</p>
                    <p className="text-gray-400 text-sm mt-2">Start a new interview to see your conversation here</p>
                  </div>
                ) : (
                  conversation.conversation_history.map((message, index) => (
                    <div
                      key={index}
                      className={`flex gap-4 ${
                        message.role === 'candidate' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {/* Interviewer Message */}
                      {message.role === 'interviewer' && (
                        <div className="flex gap-3 max-w-[80%] group">
                          <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
                            <Bot className="w-5 h-5 text-white" />
                          </div>
                          <div className="bg-white rounded-2xl rounded-tl-none px-5 py-4 border border-blue-100 shadow-sm group-hover:shadow-md transition-all duration-200">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="text-blue-600 font-semibold text-sm">Interviewer</span>
                              {message.timestamp && (
                                <span className="text-gray-400 text-xs bg-gray-100 rounded-full px-2 py-1">
                                  {formatTimestamp(message.timestamp)}
                                </span>
                              )}
                            </div>
                            <p className="text-gray-800 leading-relaxed whitespace-pre-wrap text-[15px]">
                              {message.content}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Candidate Message */}
                      {message.role === 'candidate' && (
                        <div className="flex gap-3 max-w-[80%] group">
                          <div className="flex-1"></div>
                          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl rounded-tr-none px-5 py-4 shadow-sm group-hover:shadow-md transition-all duration-200">
                            <div className="flex items-center space-x-2 mb-2 justify-end">
                              {message.timestamp && (
                                <span className="text-blue-100 text-xs bg-blue-500/30 rounded-full px-2 py-1">
                                  {formatTimestamp(message.timestamp)}
                                </span>
                              )}
                              <span className="text-white font-semibold text-sm">You</span>
                            </div>
                            <p className="text-white leading-relaxed whitespace-pre-wrap text-[15px]">
                              {message.content}
                            </p>
                          </div>
                          <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-gray-600 to-gray-700 rounded-full flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
                            <User className="w-5 h-5 text-white" />
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Bottom Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="group flex items-center justify-center space-x-3 px-6 py-5 bg-white border border-blue-100 rounded-2xl hover:bg-blue-50 hover:border-blue-200 transition-all duration-300 shadow-sm hover:shadow-md"
          >
            <Home className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform" />
            <span className="text-gray-700 font-semibold">Dashboard</span>
          </button>
          
          <button
            onClick={() => navigate('/voice-chat')}
            className="group flex items-center justify-center space-x-3 px-6 py-5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-2xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            <MessageSquare className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="font-semibold">New Interview</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button
            onClick={() => navigate('/payment')}
            className="group flex items-center justify-center space-x-3 px-6 py-5 bg-white border border-blue-100 rounded-2xl hover:bg-blue-50 hover:border-blue-200 transition-all duration-300 shadow-sm hover:shadow-md"
          >
            <Crown className="w-5 h-5 text-yellow-500 group-hover:scale-110 transition-transform" />
            <span className="text-gray-700 font-semibold">Upgrade Features</span>
          </button>
        </div>

        {/* Enhanced Footer Info */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-blue-100 text-center shadow-sm">
          <div className="flex items-center justify-center space-x-3 text-gray-500 text-sm">
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>Conversation loaded on {new Date().toLocaleString()}</span>
            </div>
            <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
            <span>{conversation.conversation_history.length} total messages</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConversationHistoryPage;