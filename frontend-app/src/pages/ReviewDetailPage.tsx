// src/pages/ReviewDetailPage.tsx
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { 
  CheckCircle, XCircle, Star, TrendingUp, FileText, Calendar,
  Clock, Download, ArrowLeft, MessageSquare, RotateCcw,
  BarChart3, Brain, Target, Zap, ChevronRight, Share2, Printer,
  Home, Award, Loader, Sparkles, Trophy, Lightbulb, Crown, Shield, Users
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/utils/SupabaseClient';
import remarkGfm from 'remark-gfm';

interface QuestionBreakdown {
  Question: string;
  ExpectedAnswer: string;
  MainFlaw: string;
  ConfidenceBehavior: string;
}

interface ReviewDetail {
  session_id: string;
  confidence: number;
  rating: number;
  knowledge: number;
  selected: string;
  note: string;
  created_at: string;
  question_breakdown: QuestionBreakdown[];
}

interface LocationState {
  sessionId?: string;
  review?: ReviewDetail;
}

const ReviewDetailPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState;
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [review, setReview] = useState<ReviewDetail | null>(null);
  const auth = useAuth();
  const userid = auth.user?.id ?? "";
  const serverUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

  // If review comes from location state (first page scenario)
  const staticReview = state?.review;

  useEffect(() => {
    const fetchReviewFromSessionId = async () => {
      // If we have static review data, use it
      if (staticReview) {
        setReview(staticReview);
        setLoading(false);
        return;
      }

      // Otherwise fetch from sessionId (second page scenario)
      const sessionId = state?.sessionId;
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
          const data = await res.json();
          const message = data?.detail ? data.detail : "Error";
          throw new Error(message);
        }

        const resultData = await res.json();
        
        // Transform the response to match ReviewDetail interface
        const transformedReview: ReviewDetail = {
          session_id: sessionId,
          confidence: resultData.Confidence || 0,
          rating: resultData.Rating || 0,
          knowledge: resultData.Knowledge || 0,
          selected: resultData.Selected === true || resultData.Selected === "true" || resultData.Selected === "Yes" ? "Yes" : "No",
          note: resultData.Feedback || "",
          created_at: new Date().toISOString(), // Or get from API if available
          question_breakdown: resultData.QuestionBreakdown || []
        };

        setReview(transformedReview);
      } catch (err: any) {
        console.error('Error fetching results:', err);
        setError(err.message || 'Failed to load interview results');
      } finally {
        setLoading(false);
      }
    };

    fetchReviewFromSessionId();
  }, [staticReview, state?.sessionId, serverUrl, userid]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl p-10 max-w-md w-full border border-slate-200 shadow-xl text-center">
          <div className="relative mb-6">
            <Loader className="w-16 h-16 text-blue-600 mx-auto animate-spin" />
            <Sparkles className="w-6 h-6 text-yellow-500 absolute -top-1 -right-1 animate-pulse" />
          </div>
          <h2 className="text-slate-900 text-xl font-bold mb-4">Analyzing Performance</h2>
          <p className="text-slate-500 mb-8">Please wait while we process your interview results...</p>
          <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 animate-pulse rounded-full"></div>
          </div>
        </div>
      </div>
    );
  }

  // Error or no review state
  if (error || !review) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl p-10 max-w-md w-full border border-slate-200 shadow-xl text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
          <h2 className="text-slate-900 text-xl font-bold mb-2">
            {error ? 'Error Loading Report' : 'Report Not Found'}
          </h2>
          <p className="text-slate-500 mb-8">
            {error || 'We couldn\'t locate the data for this session.'}
          </p>
          <button
            onClick={() => navigate('/review-history')}
            className="w-full py-3 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors"
          >
            Return to Reviews
          </button>
        </div>
      </div>
    );
  }

  const { confidence, rating, note, selected, knowledge, question_breakdown = [], created_at } = review;
  const confidencePercentage = Math.round((confidence / 5) * 100);

  // --- Helpers ---
  const getScoreColor = (score: number, max: number = 5) => {
    const percentage = (score / max) * 100;
    if (percentage >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (percentage >= 60) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const handleDownloadResults = () => {
    const resultData = { ...review, exportedAt: new Date().toISOString() };
    const dataStr = JSON.stringify(resultData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `report-${review.session_id.slice(0, 8)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // --- Render ---
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      
      {/* 1. Sticky Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/review-history')}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-900 flex items-center gap-2">
                Interview Report
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] uppercase tracking-wider font-bold border border-slate-200">
                  {new Date(created_at).toLocaleDateString()}
                </span>
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button onClick={handleDownloadResults} className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-200 transition-all">
              <Download className="w-4 h-4" />
              Export
            </button>
            <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block" />
            <button 
              onClick={() => navigate('/voice-chat')}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              Retake
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        
        {/* 2. Hero Scorecards (Bento Grid) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Status Card */}
          <div className={`p-6 rounded-2xl border flex flex-col justify-between ${selected === "Yes" ? 'bg-emerald-50 border-emerald-100' : 'bg-white border-slate-200'}`}>
            <div className="flex justify-between items-start">
              <div className="p-2 bg-white rounded-lg shadow-sm">
                {selected === "Yes" ? <CheckCircle className="w-6 h-6 text-emerald-500" /> : <XCircle className="w-6 h-6 text-slate-400" />}
              </div>
              <span className={`text-xs font-bold uppercase tracking-wider ${selected === "Yes" ? 'text-emerald-600' : 'text-slate-500'}`}>
                Outcome
              </span>
            </div>
            <div>
              <div className={`text-2xl font-bold ${selected === "Yes" ? 'text-emerald-900' : 'text-slate-900'}`}>
                {selected === "Yes" ? "Selected" : "Not Selected"}
              </div>
              <p className={`text-sm ${selected === "Yes" ? 'text-emerald-700' : 'text-slate-500'}`}>
                Based on AI Analysis
              </p>
            </div>
          </div>

          {/* Overall Rating */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Star className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overall</span>
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-slate-900">{rating}</span>
                <span className="text-slate-400 font-medium">/5</span>
              </div>
              <div className="flex gap-0.5 mt-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className={`h-1.5 flex-1 rounded-full ${i < rating ? 'bg-blue-500' : 'bg-slate-100'}`} />
                ))}
              </div>
            </div>
          </div>

          {/* Confidence */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
             <div className="flex justify-between items-start">
              <div className="p-2 bg-purple-50 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Confidence</span>
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-slate-900">{confidencePercentage}%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                <div 
                  className="bg-purple-600 h-full rounded-full transition-all duration-1000" 
                  style={{ width: `${confidencePercentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Knowledge */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
             <div className="flex justify-between items-start">
              <div className="p-2 bg-amber-50 rounded-lg">
                <Brain className="w-6 h-6 text-amber-600" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Knowledge</span>
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-slate-900">{knowledge}</span>
                <span className="text-slate-400 font-medium">/5</span>
              </div>
              <p className="text-sm text-slate-500 mt-1">Technical Accuracy</p>
            </div>
          </div>
        </div>

        {/* 3. Main Content Area */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm min-h-[600px] flex flex-col lg:flex-row overflow-hidden">
          
          {/* Sidebar Tabs (Desktop) / Top Tabs (Mobile) */}
          <div className="lg:w-64 bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-200 p-2 lg:p-4 flex lg:flex-col gap-2 overflow-x-auto">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'feedback', label: 'AI Feedback', icon: FileText },
              { id: 'questions', label: 'Q&A Analysis', icon: MessageSquare },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                    activeTab === tab.id 
                      ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200' 
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-blue-600' : 'text-slate-400'}`} />
                  {tab.label}
                </button>
              );
            })}
            
            <div className="mt-auto hidden lg:block px-4 py-6">
               <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <h4 className="font-bold text-blue-900 text-sm mb-2">Pro Tip</h4>
                  <p className="text-xs text-blue-700/80 leading-relaxed">
                    Review the "Q&A Analysis" to see specifically where your answer differed from the expected technical response.
                  </p>
               </div>
            </div>
          </div>

          {/* Tab Content */}
          <div className="flex-1 p-6 lg:p-10 overflow-y-auto max-h-[800px]">
            
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 mb-2">Performance Summary</h2>
                  <p className="text-slate-500">A high-level view of your interview metrics.</p>
                </div>
                
                {/* Visualizing Success Factors */}
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                   <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                     <Target className="w-4 h-4 text-blue-600" />
                     Success Factors Visualized
                   </h3>
                   <div className="flex justify-center py-4">
                     {/* Diagram Placeholder */}
                     <div className="relative w-64 h-64">
                       <div className="absolute inset-0 flex items-center justify-center">
                         <div className="w-48 h-48 rounded-full border-4 border-slate-200 flex items-center justify-center">
                           <div className="text-center">
                             <div className="text-3xl font-bold text-slate-900">{rating}/5</div>
                             <div className="text-sm text-slate-500">Overall Score</div>
                           </div>
                         </div>
                       </div>
                       <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2">
                         <div className="text-xs font-bold text-blue-600">Confidence</div>
                       </div>
                       <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-2">
                         <div className="text-xs font-bold text-amber-600">Knowledge</div>
                       </div>
                     </div>
                   </div>
                   <p className="text-xs text-center text-slate-500 mt-2">
                     Your score is a weighted average of these three key pillars.
                   </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-white p-5 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-3 mb-4">
                      <Clock className="w-5 h-5 text-slate-400" />
                      <h3 className="font-semibold text-slate-900">Session Metadata</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm py-2 border-b border-slate-100">
                        <span className="text-slate-500">Session ID</span>
                        <span className="font-mono text-slate-700">{review.session_id.substring(0,8)}...</span>
                      </div>
                      <div className="flex justify-between text-sm py-2 border-b border-slate-100">
                        <span className="text-slate-500">Date</span>
                        <span className="text-slate-700">{new Date(created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between text-sm py-2 border-b border-slate-100">
                        <span className="text-slate-500">Duration</span>
                        <span className="text-slate-700">~15 Mins</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-3 mb-4">
                      <BarChart3 className="w-5 h-5 text-slate-400" />
                      <h3 className="font-semibold text-slate-900">Next Steps</h3>
                    </div>
                    <ul className="space-y-3">
                      <li className="flex gap-3 text-sm text-slate-600">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5" />
                        Review the "Main Flaw" in Question 2.
                      </li>
                      <li className="flex gap-3 text-sm text-slate-600">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5" />
                        Improve confidence score by reducing pauses.
                      </li>
                      <li className="flex gap-3 text-sm text-slate-600">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5" />
                        Retake interview to validate improvements.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* FEEDBACK TAB */}
            {activeTab === 'feedback' && (
              <div className="animate-in fade-in duration-300 max-w-3xl">
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-slate-900 mb-2">AI Interviewer Feedback</h2>
                  <p className="text-slate-500">Detailed notes on your overall performance and soft skills.</p>
                </div>
                
                {/* Educational Context for Feedback */}
                <div className="mb-8 bg-blue-50 p-4 rounded-lg border border-blue-100 flex gap-4">
                  <div className="shrink-0">
                    <Lightbulb className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-blue-900">Structuring Your Answers</h4>
                    <p className="text-xs text-blue-800 mt-1">
                      The AI evaluates your responses based on clarity and structure. Use the diagram above to structure future answers using the Situation, Task, Action, Result (STAR) method.
                    </p>
                  </div>
                </div>

                <div className="prose prose-slate prose-lg max-w-none">
                  <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm leading-relaxed">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {note || "No textual feedback generated for this session."}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            )}

            {/* QUESTIONS TAB */}
            {activeTab === 'questions' && (
              <div className="animate-in fade-in duration-300 space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 mb-1">Question Analysis</h2>
                    <p className="text-slate-500">Deep dive into each response.</p>
                  </div>
                  <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold border border-slate-200">
                    {question_breakdown.length} Questions
                  </span>
                </div>

                <div className="space-y-12">
                  {question_breakdown.length === 0 ? (
                    <div className="text-center py-20 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <p className="text-slate-400">No question data available.</p>
                    </div>
                  ) : (
                    question_breakdown.map((q, idx) => (
                      <div key={idx} className="relative pl-8 md:pl-0">
                        {/* Timeline Connector */}
                        {idx !== question_breakdown.length - 1 && (
                          <div className="absolute left-3.5 top-12 bottom-0 w-px bg-slate-200 md:hidden" />
                        )}

                        <div className="flex gap-4">
                          {/* Number Badge */}
                          <div className="hidden md:flex shrink-0 w-8 h-8 bg-slate-900 text-white rounded-lg items-center justify-center font-bold text-sm">
                            {idx + 1}
                          </div>

                          <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden group hover:border-blue-300 transition-colors">
                            {/* Question Header */}
                            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-start justify-between">
                              <div>
                                <span className="md:hidden text-xs font-bold text-blue-600 mb-1 block">Question {idx + 1}</span>
                                <h3 className="font-semibold text-slate-900">{q.Question}</h3>
                              </div>
                              <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-400" />
                            </div>

                            <div className="p-6 grid lg:grid-cols-2 gap-8">
                              {/* Left: Critique */}
                              <div className="space-y-6">
                                <div>
                                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                                    <Zap className="w-3 h-3 text-red-500" />
                                    Identified Flaw
                                  </h4>
                                  <p className="text-sm text-slate-700 bg-red-50 p-3 rounded-lg border border-red-100">
                                    {q.MainFlaw}
                                  </p>
                                </div>
                                <div>
                                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                                    <TrendingUp className="w-3 h-3 text-purple-500" />
                                    Behavioral Note
                                  </h4>
                                  <p className="text-sm text-slate-600">
                                    {q.ConfidenceBehavior}
                                  </p>
                                </div>
                              </div>

                              {/* Right: Ideal Answer */}
                              <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100/50">
                                <h4 className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                                  <Target className="w-3 h-3" />
                                  Ideal Response Strategy
                                </h4>
                                <p className="text-sm text-slate-700 leading-relaxed">
                                  {q.ExpectedAnswer}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
            
          </div>
        </div>

        {/* 4. Action Footer */}
        <div className="mt-8 flex justify-end gap-4">
           <button 
             onClick={() => navigate('/conversation-history', { state: { session_id: review.session_id } })}
             className="flex items-center gap-2 px-6 py-3 bg-white text-slate-600 border border-slate-200 hover:border-blue-300 hover:text-blue-600 font-semibold rounded-xl transition-all shadow-sm"
           >
             <MessageSquare className="w-4 h-4" />
             View Full Transcript
           </button>
        </div>

      </main>
    </div>
  );
};

export default ReviewDetailPage;