import React, { useState, useEffect } from 'react';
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
  MessageCircle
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

  const sessionId = location.state?.sessionId;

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

        const response = await fetch('http://localhost:8000/get_conversation', {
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

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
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
    link.download = `conversation-${conversation.session_id}-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900 flex items-center justify-center p-6">
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-10 max-w-md w-full border border-white/20 shadow-2xl text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-pink-400/20 animate-pulse"></div>
          <div className="relative z-10">
            <div className="relative mb-6">
              <Loader className="w-16 h-16 text-purple-400 mx-auto animate-spin" />
              <Sparkles className="w-6 h-6 text-pink-400 absolute -top-1 -right-1 animate-pulse" />
            </div>
            <h2 className="text-white text-2xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Loading Conversation
            </h2>
            <p className="text-white/80 text-lg">Fetching your interview dialogue...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !conversation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900/80 via-slate-900 to-gray-900 flex items-center justify-center p-6">
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-10 max-w-md w-full border border-red-500/30 shadow-2xl text-center">
          <MessageCircle className="w-20 h-20 text-red-400 mx-auto mb-6" />
          <h2 className="text-white text-2xl font-bold mb-4">
            {error ? 'Error Loading Conversation' : 'No Conversation Found'}
          </h2>
          <p className="text-white/80 text-lg mb-8">
            {error || 'Unable to load conversation history. Please try again.'}
          </p>
          <div className="space-y-4">
            <button
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Try Again
            </button>
            <button
              onClick={() => navigate('/reviews')}
              className="w-full py-4 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105"
            >
              Back to Reviews
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 min-h-screen py-8 px-6">
        {/* Header */}
        <div className="max-w-6xl mx-auto mb-8">
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
              <div className="flex items-center space-x-6">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <MessageSquare className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent">
                    Conversation History
                  </h1>
                  <p className="text-purple-200 text-lg mt-2">
                    Session: {conversation.session_id}
                  </p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => navigate('/reviews')}
                  className="flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Reviews</span>
                </button>
                
                <button
                  onClick={handleDownloadConversation}
                  className="flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                  <Download className="w-4 h-4" />
                  <span>Download JSON</span>
                </button>
              </div>
            </div>

            {/* Session Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="flex items-center space-x-3 text-white/80">
                <Calendar className="w-5 h-5 text-purple-400" />
                <span>
                  {conversation.meta?.created_at 
                    ? new Date(conversation.meta.created_at).toLocaleDateString()
                    : 'Unknown date'
                  }
                </span>
              </div>
              <div className="flex items-center space-x-3 text-white/80">
                <Clock className="w-5 h-5 text-pink-400" />
                <span>
                  {conversation.created_at 
                    ? new Date(conversation.created_at).toLocaleTimeString()
                    : 'Unknown time'
                  }
                </span>
              </div>
              <div className="flex items-center space-x-3 text-white/80">
                <FileText className="w-5 h-5 text-indigo-400" />
                <span>{conversation.conversation_history.length} messages</span>
              </div>
            </div>
          </div>
        </div>

        {/* Conversation Messages */}
        <div className="max-w-6xl mx-auto">
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
            <div className="space-y-6">
              {conversation.conversation_history.length === 0 ? (
                <div className="text-center py-12">
                  <MessageCircle className="w-16 h-16 text-white/40 mx-auto mb-4" />
                  <p className="text-white/60 text-lg">No conversation messages found</p>
                </div>
              ) : (
                conversation.conversation_history.map((message, index) => (
                  <div
                    key={index}
                    className={`flex gap-4 p-6 rounded-2xl transition-all duration-300 hover:scale-[1.02] ${
                      message.role === 'user' 
                        ? 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30' 
                        : 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30'
                    }`}
                  >
                    {/* Avatar */}
                    <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${
                      message.role === 'user' 
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-600' 
                        : 'bg-gradient-to-r from-purple-500 to-pink-600'
                    }`}>
                      {message.role === 'user' ? (
                        <User className="w-6 h-6 text-white" />
                      ) : (
                        <Bot className="w-6 h-6 text-white" />
                      )}
                    </div>

                    {/* Message Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className={`font-semibold ${
                          message.role === 'user' ? 'text-cyan-300' : 'text-pink-300'
                        }`}>
                          {message.role === 'user' ? 'You' : 'Interviewer'}
                        </span>
                        {message.timestamp && (
                          <span className="text-white/50 text-sm">
                            {formatTimestamp(message.timestamp)}
                          </span>
                        )}
                      </div>
                      <p className="text-white/90 leading-relaxed whitespace-pre-wrap">
                        {message.content}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="max-w-6xl mx-auto mt-8">
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 text-center">
            <p className="text-white/60 text-sm">
              Conversation loaded on {new Date().toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConversationHistoryPage;