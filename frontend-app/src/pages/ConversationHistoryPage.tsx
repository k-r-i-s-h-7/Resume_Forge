/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { 
  MessageSquare, User, Bot, Calendar, Clock, ArrowLeft,
  Download, FileText, Sparkles, MoreHorizontal,
  Share2, Copy, Check, Briefcase, ChevronRight, Hash
} from 'lucide-react';
import { supabase } from '@/utils/SupabaseClient';

// --- Types ---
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

// --- Components ---

const SkeletonLoader = () => (
  <div className="animate-pulse space-y-8 max-w-4xl mx-auto pt-8">
    {[1, 2, 3].map((i) => (
      <div key={i} className="flex gap-4">
        <div className="w-10 h-10 bg-slate-200 rounded-full flex-shrink-0" />
        <div className="flex-1 space-y-3">
          <div className="h-4 bg-slate-200 rounded w-1/4" />
          <div className="h-4 bg-slate-200 rounded w-3/4" />
          <div className="h-4 bg-slate-200 rounded w-1/2" />
        </div>
      </div>
    ))}
  </div>
);

const ConversationHistoryPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [conversation, setConversation] = useState<ConversationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sessionId = location.state?.session_id;

  // --- Data Fetching ---
  useEffect(() => {
    const fetchConversation = async () => {
      if (!sessionId) {
        setError("Session ID missing. Please return to the dashboard.");
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('interview_sessions')
          .select('*')
          .eq('session_id', sessionId)
          .single();

        if (error) throw error;
        setConversation(data as ConversationData);
      } catch (err: any) {
        console.error('Error fetching conversation:', err);
        setError(err.message || 'Failed to retrieve session data.');
      } finally {
        setLoading(false);
      }
    };

    fetchConversation();
  }, [sessionId]);

  // --- Handlers ---
  const handleDownload = () => {
    if (!conversation) return;
    const dataStr = JSON.stringify({
      meta: conversation.meta,
      history: conversation.conversation_history,
      exportedAt: new Date().toISOString()
    }, null, 2);
    
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `interview-transcript-${conversation.session_id.slice(0, 8)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const copySessionId = () => {
    if (conversation?.session_id) {
      navigator.clipboard.writeText(conversation.session_id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Unknown Date';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  };

  const formatTime = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit'
    });
  };

  // --- Render: Loading & Error ---
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
         <div className="max-w-6xl mx-auto">
            <div className="h-8 w-32 bg-slate-200 rounded mb-8 animate-pulse" />
            <SkeletonLoader />
         </div>
      </div>
    );
  }

  if (error || !conversation) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl p-10 max-w-md w-full border border-red-100 shadow-xl text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <FileText className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-slate-900 text-xl font-bold mb-2">Unable to Load Transcript</h2>
          <p className="text-slate-500 mb-8">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full py-3 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // --- Render: Main UI ---
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      
      {/* 1. Header Navigation */}
      <header className="sticky top-30 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <h1 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                Interview Transcript
                <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] uppercase tracking-wider font-bold">
                  Completed
                </span>
              </h1>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Calendar className="w-3 h-3" />
                {formatDate(conversation.created_at)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={handleDownload}
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 text-sm font-medium rounded-lg transition-all"
            >
              <Download className="w-4 h-4" />
              Export JSON
            </button>
            <button 
              onClick={() => navigate('/voice-chat')}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-all"
            >
              <Sparkles className="w-4 h-4" />
              New Session
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* 2. Sidebar: Context & Metadata */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            
            {/* Session Info Card */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Session Details</span>
                <button onClick={copySessionId} className="text-slate-400 hover:text-blue-600 transition-colors">
                  {copiedId ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <div className="p-4 space-y-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Session ID</label>
                  <div className="font-mono text-xs text-slate-600 bg-slate-100 p-2 rounded truncate">
                    {conversation.session_id}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Time</label>
                    <div className="text-sm font-medium text-slate-700 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {conversation.created_at ? formatTime(conversation.created_at) : '--:--'}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Messages</label>
                    <div className="text-sm font-medium text-slate-700 flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {conversation.conversation_history.length}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Context Card */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
              <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-slate-500" />
                Context Provided
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 w-2 h-2 rounded-full ${conversation.meta.resume ? 'bg-green-500' : 'bg-slate-300'}`} />
                  <div>
                    <p className="text-sm font-medium text-slate-700">Resume Analysis</p>
                    <p className="text-xs text-slate-500">
                      {conversation.meta.resume 
                        ? "Resume was parsed and used for questions." 
                        : "No resume provided for this session."}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 w-2 h-2 rounded-full ${conversation.meta.job_description ? 'bg-green-500' : 'bg-slate-300'}`} />
                  <div>
                    <p className="text-sm font-medium text-slate-700">Target Role</p>
                    {conversation.meta.job_description ? (
                      <p className="text-xs text-slate-500 line-clamp-3 mt-1 italic border-l-2 border-slate-200 pl-2">
                        "{conversation.meta.job_description}"
                      </p>
                    ) : (
                      <p className="text-xs text-slate-500">No specific job description used.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Card */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl p-5 text-white shadow-lg">
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Want detailed feedback?
              </h3>
              <p className="text-blue-100 text-sm mb-4">
                Get a comprehensive analysis of your tone, confidence, and answer quality.
              </p>
              <button 
                 onClick={() => navigate('/review-history')}
                 className="w-full py-2 bg-white text-blue-600 rounded-lg text-sm font-bold hover:bg-blue-50 transition-colors"
              >
                View Analytics
              </button>
            </div>
          </div>

          {/* 3. Main Transcript Area */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden min-h-[600px] flex flex-col">
              
              {/* Transcript Header */}
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <h2 className="text-base font-bold text-slate-800">Transcript</h2>
                <div className="flex gap-2">
                   <span className="w-3 h-3 rounded-full bg-red-400 border-2 border-white shadow-sm" title="Closed"></span>
                   <span className="w-3 h-3 rounded-full bg-yellow-400 border-2 border-white shadow-sm" title="Saved"></span>
                   <span className="w-3 h-3 rounded-full bg-green-400 border-2 border-white shadow-sm" title="Completed"></span>
                </div>
              </div>

              {/* Messages Feed - Script Style */}
              <div className="p-6 space-y-8">
                {conversation.conversation_history.length === 0 ? (
                  <div className="text-center py-20 opacity-50">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3" />
                    <p>No messages recorded in this session.</p>
                  </div>
                ) : (
                  conversation.conversation_history.map((msg, idx) => {
                    const isAi = msg.role === 'interviewer' || msg.role === 'system';
                    
                    return (
                      <div key={idx} className="flex gap-4 md:gap-6 group">
                        {/* Avatar */}
                        <div className="flex-shrink-0 pt-1">
                          {isAi ? (
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center shadow-sm shadow-blue-200">
                              <Bot className="w-5 h-5 text-white" />
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center border border-slate-300">
                              <User className="w-5 h-5 text-slate-500" />
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`font-bold text-sm ${isAi ? 'text-blue-700' : 'text-slate-900'}`}>
                              {isAi ? 'AI Interviewer' : 'You'}
                            </span>
                            <span className="text-xs text-slate-400 font-medium">
                              {formatTime(msg.timestamp)}
                            </span>
                          </div>
                          
                          <div className={`text-[15px] leading-relaxed whitespace-pre-wrap ${
                            isAi 
                              ? 'text-slate-700 bg-blue-50/50 -mx-4 px-4 py-3 rounded-lg border border-transparent' 
                              : 'text-slate-600 bg-sky-50 -mx-4 px-4 py-3 rounded-lg border border-transparent'
                          }`}>
                            {msg.content}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>
              
              {/* End of Transcript Indicator */}
              <div className="p-6 text-center border-t border-slate-100 bg-slate-50/30">
                <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold flex items-center justify-center gap-4">
                  <span className="h-px w-12 bg-slate-200"></span>
                  End of Session
                  <span className="h-px w-12 bg-slate-200"></span>
                </p>
              </div>

            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ConversationHistoryPage;