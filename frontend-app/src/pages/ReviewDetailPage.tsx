// src/pages/ReviewDetailPage.tsx
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { 
  CheckCircle, XCircle, Star, TrendingUp, FileText, Calendar,
  Clock, Download, ArrowLeft, MessageSquare, RotateCcw,
  BarChart3, Brain, Target, Zap, ChevronRight, Share2, Printer,
  Home, Award, Loader2, Sparkles, Trophy, Lightbulb, Crown, Shield, Users,
  CheckCircle2, AlertTriangle
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/utils/SupabaseClient';
import remarkGfm from 'remark-gfm';
import { StaticWavyBackground } from '@/components/StaticWavy';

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
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
          <p className="text-slate-600 font-medium">Generating performance analysis...</p>
        </div>
      </div>
    );
  }

  // Error or no review state
  if (error || !review) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white/80 rounded-2xl p-10 max-w-md w-full border border-slate-200 shadow-xl text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
          <h2 className="text-slate-900 text-xl font-bold mb-2">
            {error ? 'Error Loading Report' : 'Report Not Found'}
          </h2>
          <p className="text-slate-500 mb-8">
            {error || 'We couldn\'t locate the data for this session.'}
          </p>
          <button
            onClick={() => navigate('/review-history')}
            className="w-full py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors"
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
    <div className="min-h-screen bg-slate-50/50 font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <StaticWavyBackground
                backgroundFill='rgb(242 251 255)'
              colors={["#A3E2FF", "#1D3FFF", "#22d3ee", "#00B7FF", "#0533FF"]}
              noiseOffset={3} // Change this number to get a different static wave pattern
            >
      {/* 1. Sticky Header - Glassmorphism */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/review-history')}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors group"
              title='cLOSE'
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-900 flex items-center gap-2">
                Session Report
                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[11px] uppercase tracking-wider font-bold border border-slate-200">
                  {new Date(created_at).toLocaleDateString()}
                </span>
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button onClick={handleDownloadResults} className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
              <Download className="w-4 h-4" />
              Export
            </button>
            <button 
              onClick={() => navigate('/voice-chat')}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg shadow-sm hover:shadow-md transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              Retake
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        
        {/* 2. Hero Scorecards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {/* Status Card */}
          <div className={`p-6 rounded-2xl border flex flex-col justify-between shadow-sm ${
            selected === "Yes" 
              ? 'bg-gradient-to-br from-emerald-50 to-white border-emerald-100' 
              : 'bg-white/80 border-slate-200'
          }`}>
            <div className="flex justify-between items-start">
              <div className={`p-2.5 rounded-xl ${selected === "Yes" ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                {selected === "Yes" ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
              </div>
              <span className={`text-xs font-bold uppercase tracking-wider py-1 px-2 rounded-full ${selected === "Yes" ? 'bg-emerald-100/50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                Result
              </span>
            </div>
            <div>
              <div className={`text-3xl font-bold mt-4 ${selected === "Yes" ? 'text-emerald-900' : 'text-slate-900'}`}>
                {selected === "Yes" ? "Selected" : "Not Selected"}
              </div>
              <p className={`text-sm mt-1 font-medium ${selected === "Yes" ? 'text-emerald-600' : 'text-slate-400'}`}>
                Interview Outcome
              </p>
            </div>
          </div>

          {/* Overall Rating */}
          <div className="bg-white/80 p-6 rounded-2xl border border-slate-100 shadow-[0_2px_8px_rgb(0,0,0,0.04)] flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
                <Star className="w-6 h-6 fill-blue-600" />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-1 mt-4">
                <span className="text-4xl font-bold text-slate-900">{rating}</span>
                <span className="text-slate-400 font-semibold text-lg">/5</span>
              </div>
              <div className="text-sm text-slate-500 font-medium mt-1">Overall Rating</div>
            </div>
          </div>

          {/* Confidence */}
          <div className="bg-white/80 p-6 rounded-2xl border border-slate-100 shadow-[0_2px_8px_rgb(0,0,0,0.04)] flex flex-col justify-between">
             <div className="flex justify-between items-start">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-1 mt-4">
                <span className="text-4xl font-bold text-slate-900">{confidencePercentage}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
                <div 
                  className="bg-indigo-500 h-full rounded-full transition-all duration-1000" 
                  style={{ width: `${confidencePercentage}%` }}
                />
              </div>
              <div className="text-sm text-slate-500 font-medium mt-1">Confidence Score</div>
            </div>
          </div>

          {/* Knowledge */}
          <div className="bg-white/80 p-6 rounded-2xl border border-slate-100 shadow-[0_2px_8px_rgb(0,0,0,0.04)] flex flex-col justify-between">
             <div className="flex justify-between items-start">
              <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
                <Brain className="w-6 h-6" />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-1 mt-4">
                <span className="text-4xl font-bold text-slate-900">{knowledge}</span>
                <span className="text-slate-400 font-semibold text-lg">/5</span>
              </div>
              <div className="text-sm text-slate-500 font-medium mt-1">Technical Accuracy</div>
            </div>
          </div>
        </div>

        {/* 3. Main Content Area */}
        <div className="bg-white/80 rounded-3xl border border-slate-200 shadow-sm min-h-[600px] flex flex-col lg:flex-row overflow-hidden">
          
          {/* Sidebar Tabs */}
          <div className="lg:w-64 bg-slate-50/50 border-b lg:border-b-0 lg:border-r border-slate-200 p-2 lg:p-4 flex lg:flex-col gap-2 overflow-x-auto">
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
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                    activeTab === tab.id 
                      ? 'bg-white/80 text-blue-700 shadow-sm ring-1 ring-slate-200/60' 
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-blue-600' : 'text-slate-400'}`} />
                  {tab.label}
                </button>
              );
            })}
            
            <div className="mt-auto hidden lg:block px-4 py-6">
               <div className="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    <h4 className="font-bold text-blue-900 text-sm">Quick Tip</h4>
                  </div>
                  <p className="text-xs text-blue-800/80 leading-relaxed font-medium">
                    Check the "Q&A Analysis" tab to see exactly where your answers deviated from the expected technical standard.
                  </p>
               </div>
            </div>
          </div>

          {/* Tab Content */}
          <div className="flex-1 p-6 lg:p-10 overflow-y-auto max-h-[800px] bg-white">
            
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Performance Summary</h2>
                        <p className="text-slate-500 text-sm">A holistic view of your interview metrics.</p>
                    </div>
                </div>
                
                {/* Visualizing Success Factors */}
                <div className="bg-white/20 p-8 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden">
                    <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
                        <div>
                             <h3 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
                              <Target className="w-5 h-5 text-blue-600" />
                              Metrics Visualization
                            </h3>
                            <p className="text-slate-600 text-sm leading-relaxed mb-6">
                                Your performance is balanced between technical knowledge, confidence, and overall rating. See how you stack up across these dimensions.
                            </p>
                            
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-slate-500 font-medium">Rating</span>
                                    <span className="font-bold text-slate-900">{rating}/5</span>
                                </div>
                                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                    <div className="bg-blue-500 h-full" style={{width: `${(rating/5)*100}%`}}></div>
                                </div>

                                <div className="flex items-center justify-between text-sm mt-2">
                                    <span className="text-slate-500 font-medium">Confidence</span>
                                    <span className="font-bold text-slate-900">{confidencePercentage}%</span>
                                </div>
                                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                    <div className="bg-indigo-500 h-full" style={{width: `${confidencePercentage}%`}}></div>
                                </div>
                            </div>
                        </div>

                        {/* Diagram Injection: Radar Chart */}
                        <div className="bg-slate-50 rounded-xl border border-slate-100 p-4 flex items-center justify-center min-h-[200px]">
                           <div className="text-center">
                                
                                <p className="text-xs text-slate-400 mt-2 font-medium">Visualizing balance across key metrics</p>
                           </div>
                        </div>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-white/80 p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-slate-100 rounded-lg"><Clock className="w-4 h-4 text-slate-600" /></div>
                      <h3 className="font-bold text-slate-900">Session Metadata</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm py-2 border-b border-slate-50">
                        <span className="text-slate-500 font-medium">Session ID</span>
                        <span className="font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-xs">{review.session_id.substring(0,8)}</span>
                      </div>
                      <div className="flex justify-between text-sm py-2 border-b border-slate-50">
                        <span className="text-slate-500 font-medium">Date</span>
                        <span className="text-slate-700 font-semibold">{new Date(created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between text-sm py-2 border-b border-slate-50">
                        <span className="text-slate-500 font-medium">Duration</span>
                        <span className="text-slate-700 font-semibold">~15 Mins</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/80 p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-blue-50 rounded-lg"><Lightbulb className="w-4 h-4 text-blue-600" /></div>
                      <h3 className="font-bold text-slate-900">Actionable Steps</h3>
                    </div>
                    <ul className="space-y-3">
                      <li className="flex gap-3 text-sm text-slate-600 items-start">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                        <span>Review the "Main Flaw" in Question 2 to improve technical depth.</span>
                      </li>
                      <li className="flex gap-3 text-sm text-slate-600 items-start">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                        <span>Work on reducing pauses to boost your confidence score above 80%.</span>
                      </li>
                      <li className="flex gap-3 text-sm text-slate-600 items-start">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                        <span>Retake the interview to validate these improvements.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* FEEDBACK TAB */}
            {activeTab === 'feedback' && (
              <div className="animate-in fade-in duration-300 max-w-3xl mx-auto">
                <div className="mb-8 text-center">
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">AI Interviewer Notes</h2>
                  <p className="text-slate-500">Qualitative feedback on your soft skills and delivery.</p>
                </div>
                
                {/* Educational Context for Feedback */}
                <div className="mb-8 bg-blue-50/50 p-6 rounded-2xl border border-blue-100 flex flex-col sm:flex-row gap-5 items-start">
                  <div className="shrink-0 p-3 bg-white/80 rounded-xl shadow-sm border border-blue-100">
                    <Lightbulb className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-base font-bold text-blue-900 mb-2">Structuring Your Answers (STAR Method)</h4>
                    <p className="text-sm text-blue-800/80 mb-4 leading-relaxed">
                      The AI evaluates your responses based on clarity and structure. Review the diagram below to understand how to structure future answers using the Situation, Task, Action, Result (STAR) method.
                    </p>
                    
                    {/* Diagram Injection: STAR Method */}
                    <div className="bg-white/80 rounded-xl border border-blue-100 p-4 flex items-center justify-center">
                         
                    </div>
                  </div>
                </div>

                <div className="prose prose-slate prose-headings:font-bold prose-a:text-blue-600 max-w-none">
                  <div className="bg-white/80 p-8 rounded-2xl border border-slate-200 shadow-sm leading-relaxed">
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
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 mb-1">Question Analysis</h2>
                    <p className="text-slate-500 text-sm">Deep dive into each response vs. expected answer.</p>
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
                      <div key={idx} className="relative pl-0 md:pl-4">
                        
                        <div className="flex gap-5">
                          {/* Number Badge */}
                          <div className="hidden md:flex shrink-0 w-8 h-8 bg-slate-800 text-white rounded-lg items-center justify-center font-bold text-sm shadow-md h-fit mt-1">
                            {idx + 1}
                          </div>

                          <div className="flex-1 space-y-4">
                            {/* Question Header */}
                            <div className="flex items-start gap-3">
                                <span className="md:hidden w-6 h-6 bg-slate-800 text-white rounded-md flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">{idx + 1}</span>
                                <h3 className="font-bold text-slate-900 text-lg leading-snug">{q.Question}</h3>
                            </div>

                            <div className="grid lg:grid-cols-2 gap-6">
                              {/* Left: Critique */}
                              <div className="space-y-4">
                                <div className="bg-red-50/50 p-5 rounded-2xl border border-red-100">
                                  <h4 className="text-xs font-bold text-red-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                                    <AlertTriangle className="w-3.5 h-3.5" />
                                    Identified Flaw
                                  </h4>
                                  <p className="text-sm text-slate-700 leading-relaxed font-medium">
                                    {q.MainFlaw}
                                  </p>
                                </div>
                                <div className="bg-white/80 p-5 rounded-2xl border border-slate-200">
                                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                                    <TrendingUp className="w-3.5 h-3.5" />
                                    Behavioral Note
                                  </h4>
                                  <p className="text-sm text-slate-600 leading-relaxed">
                                    {q.ConfidenceBehavior}
                                  </p>
                                </div>
                              </div>

                              {/* Right: Ideal Answer */}
                              <div className="bg-emerald-50/30 p-6 rounded-2xl border border-emerald-100 h-full">
                                <h4 className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                                  <Target className="w-4 h-4" />
                                  Ideal Response Strategy
                                </h4>
                                <p className="text-sm text-slate-800 leading-relaxed">
                                  {q.ExpectedAnswer}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Divider */}
                        {idx !== question_breakdown.length - 1 && (
                            <div className="h-px bg-slate-100 my-10 ml-12" />
                        )}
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
             className="flex items-center gap-2 px-6 py-3 bg-white/80 text-slate-600 border border-slate-200 hover:border-blue-300 hover:text-blue-600 font-bold rounded-xl transition-all shadow-sm group"
           >
             <MessageSquare className="w-4 h-4 text-slate-400 group-hover:text-blue-500" />
             View Full Transcript
           </button>
        </div>

      </main>
      </StaticWavyBackground>
    </div>
  );
};

export default ReviewDetailPage;