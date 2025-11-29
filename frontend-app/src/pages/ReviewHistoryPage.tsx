// src/pages/ReviewHistoryPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/utils/SupabaseClient';
import {
  Calendar, Star, TrendingUp, Brain, Trophy,
  ChevronRight, Search, Filter, Loader2,
  AlertCircle, Crown, CheckCircle2, BarChart3,
  ArrowUpRight, LayoutDashboard,
  PieChart as PieIcon, Activity
} from 'lucide-react';

// Import chart components
import {
  LineChart, Line, BarChart, Bar, PieChart as RechartsPieChart,
  Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts';

interface Review {
  session_id: string;
  confidence: number;
  rating: number;
  knowledge?: number;
  selected: String;
  note?: string;
  created_at: string;
  question_breakdown?: any[];
}

const ReviewHistoryPage: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSelected, setFilterSelected] = useState<'all' | 'selected' | 'not-selected'>('all');
  const [activeChart, setActiveChart] = useState<'progress' | 'distribution' | 'comparison'>('progress');
  
  const auth = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const userid = auth.user?.id;
      if (!userid) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('inter_review')
        .select('*')
        .eq('user_id', userid)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReviews((data ?? []) as Review[]);
    } catch (err: any) {
      console.error('Error fetching reviews:', err);
      setError(err.message || 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  // --- Data Processors (Kept the same) ---
  const getProgressChartData = () => {
    return [...reviews]
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .map((review, index) => ({
        session: `S${index + 1}`,
        date: new Date(review.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        rating: review.rating * 20, // Scale to 100
        confidence: Math.round((review.confidence / 5) * 100),
        knowledge: review.knowledge ? (review.knowledge / 5) * 100 : null,
      }));
  };

  const getMetricComparisonData = () => {
    if (reviews.length === 0) return [];
    const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
    const avgConfidence = reviews.reduce((acc, r) => acc + r.confidence, 0) / reviews.length;
    const avgKnowledge = reviews.reduce((acc, r) => acc + (r.knowledge || 0), 0) / reviews.length;

    return [
      { metric: 'Rating', value: Math.round(avgRating * 20), target: 80, color: '#3b82f6' },
      { metric: 'Confidence', value: Math.round(avgConfidence * 20), target: 75, color: '#0ea5e9' }, // Changed to sky blue
      { metric: 'Knowledge', value: Math.round(avgKnowledge * 20), target: 70, color: '#6366f1' }  // Changed to indigo blue
    ];
  };

  const getSelectionData = () => {
    const selected = reviews.filter(review => review.selected === "Yes").length;
    const notSelected = reviews.length - selected;
    return [
      { name: 'Selected', value: selected, color: '#3b82f6' }, // Blue for positive
      { name: 'Not Selected', value: notSelected, color: '#94a3b8' } // Slate for negative
    ];
  };

  // --- Helper Functions ---
  const getReviewStats = () => {
    if (reviews.length === 0) return { avgRating: 0, avgConf: 0, selectedCount: 0 };
    return {
      avgRating: (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1),
      avgConf: Math.round((reviews.reduce((acc, r) => acc + r.confidence, 0) / reviews.length / 5) * 100),
      selectedCount: reviews.filter(r => r.selected === "Yes").length
    };
  };

  const filteredReviews = reviews.filter(review => {
    const matchesSearch = (review.note || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.session_id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterSelected === 'all' ||
      (filterSelected === 'selected' && review.selected === "Yes") ||
      (filterSelected === 'not-selected' && review.selected !== "Yes");
    return matchesSearch && matchesFilter;
  });

  // --- Render Loading/Error ---
  if (loading) return (
    <div className="min-h-screen bg-blue-50/50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        <p className="text-blue-900 font-medium">Loading your analytics...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-blue-50/50 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl p-8 max-w-md w-full border border-blue-100 shadow-xl text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-blue-900 text-lg font-bold mb-2">Unable to load data</h2>
        <p className="text-blue-700/70 mb-6">{error}</p>
        <button onClick={fetchReviews} className="w-full py-2.5 bg-blue-900 text-white rounded-lg font-medium hover:bg-blue-800 transition-colors">
          Retry
        </button>
      </div>
    </div>
  );

  const stats = getReviewStats();

  return (
    // Changed background to a subtle blue tint
    <div className="min-h-screen bg-blue-50/30 font-sans text-slate-900 selection:bg-blue-200 selection:text-blue-900">
      
      {/* 1. Header - Changed to dark blue gradient for stronger branding */}
      <header className="bg-gradient-to-r from-blue-800 to-blue-900 shadow-md sticky top-0 z-20 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5 text-blue-200" />
            <span className="font-bold text-lg tracking-tight">CareerPrep<span className="text-blue-300">AI</span></span>
          </div>
          <button 
            onClick={() => navigate('/payment')}
            className="hidden sm:flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-lg transition-colors border border-white/10"
          >
            <Crown className="w-4 h-4 text-yellow-400" />
            Upgrade Plan
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        
        {/* 2. Stats Grid (Bento Style) - Unified icons to Blue theme */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl border border-blue-100/50 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              {/* Changed to blue accent */}
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600"><Activity className="w-5 h-5" /></div>
              <span className="flex items-center text-xs font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-full">
                <ArrowUpRight className="w-3 h-3 mr-1" /> 12%
              </span>
            </div>
            <div className="text-2xl font-bold text-blue-900">{reviews.length}</div>
            <div className="text-sm text-blue-700/70">Total Sessions</div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-blue-100/50 shadow-sm">
            <div className="flex justify-between items-start mb-2">
               {/* Unified to blue accent */}
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600"><Star className="w-5 h-5" /></div>
              <span className="flex items-center text-xs font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-full">
                <ArrowUpRight className="w-3 h-3 mr-1" /> 0.3
              </span>
            </div>
            <div className="text-2xl font-bold text-blue-900">{stats.avgRating}</div>
            <div className="text-sm text-blue-700/70">Avg. Rating</div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-blue-100/50 shadow-sm">
            <div className="flex justify-between items-start mb-2">
               {/* Unified to blue accent */}
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600"><TrendingUp className="w-5 h-5" /></div>
              <span className="flex items-center text-xs font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-full">
                <ArrowUpRight className="w-3 h-3 mr-1" /> 5%
              </span>
            </div>
            <div className="text-2xl font-bold text-blue-900">{stats.avgConf}%</div>
            <div className="text-sm text-blue-700/70">Confidence Score</div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-blue-100/50 shadow-sm">
            <div className="flex justify-between items-start mb-2">
               {/* Unified to blue accent */}
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600"><Trophy className="w-5 h-5" /></div>
            </div>
            <div className="text-2xl font-bold text-blue-900">{stats.selectedCount}</div>
            <div className="text-sm text-blue-700/70">Selections</div>
          </div>
        </div>

        {/* 3. Analytics Section */}
        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          
          {/* Main Chart Card */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-blue-100 shadow-sm flex flex-col overflow-hidden">
            {/* Header background changed to light blue */}
            <div className="px-6 py-4 border-b border-blue-100 bg-blue-50/50 flex items-center justify-between">
              <h3 className="font-bold text-blue-900">Performance Trends</h3>
              <div className="flex bg-blue-100/50 p-1 rounded-lg border border-blue-100">
                <button 
                  onClick={() => setActiveChart('progress')}
                  // Active state is now strong blue
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${activeChart === 'progress' ? 'bg-blue-600 text-white shadow-sm' : 'text-blue-700 hover:text-blue-900'}`}
                >
                  History
                </button>
                <button 
                  onClick={() => setActiveChart('comparison')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${activeChart === 'comparison' ? 'bg-blue-600 text-white shadow-sm' : 'text-blue-700 hover:text-blue-900'}`}
                >
                  Metrics
                </button>
              </div>
            </div>
            
            <div className="p-6 flex-1 min-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                {activeChart === 'progress' ? (
                  <LineChart data={getProgressChartData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0f2fe" vertical={false} />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #bfdbfe', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }}/>
                    <Line type="monotone" dataKey="rating" name="Overall (0-100)" stroke="#3b82f6" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="confidence" name="Confidence %" stroke="#0ea5e9" strokeWidth={3} dot={false} />
                  </LineChart>
                ) : (
                  <BarChart data={getMetricComparisonData()} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e0f2fe"/>
                    <XAxis type="number" domain={[0, 100]} hide />
                    <YAxis dataKey="metric" type="category" width={100} tick={{fill: '#475569', fontSize: 12, fontWeight: 500}} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: '#f0f9ff'}} contentStyle={{ borderRadius: '8px', border: '1px solid #bfdbfe', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}/>
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
                       {getMetricComparisonData().map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                    </Bar>
                    <Bar dataKey="target" radius={[0, 4, 4, 0]} barSize={32} fill="transparent" stroke="#94a3b8" strokeDasharray="5 5" />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Secondary Stats Column */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-blue-100 shadow-sm p-6">
               <h3 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                 <PieIcon className="w-4 h-4 text-blue-500" />
                 Selection Rate
               </h3>
               <div className="h-48 relative">
                 <ResponsiveContainer width="100%" height="100%">
                   <RechartsPieChart>
                     <Pie
                       data={getSelectionData()}
                       innerRadius={60}
                       outerRadius={80}
                       paddingAngle={5}
                       dataKey="value"
                     >
                       {getSelectionData().map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                     </Pie>
                     <Tooltip contentStyle={{border: '1px solid #bfdbfe', borderRadius: '8px'}}/>
                   </RechartsPieChart>
                 </ResponsiveContainer>
                 {/* Center Text */}
                 <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xl font-bold text-blue-900">{stats.selectedCount}</span>
                    <span className="text-xs text-blue-500 uppercase tracking-wider">Selected</span>
                 </div>
               </div>
               
               {/* Contextual Diagram Tag - Blue tinted background */}
               <div className="mt-4 pt-4 border-t border-blue-100 bg-blue-50/30 -mx-6 px-6 -mb-6 pb-6 rounded-b-xl">
                  <p className="text-xs text-blue-700 mb-2 font-medium">Understanding distribution:</p>
                  
               </div>
            </div>
          </div>
        </div>

        {/* 4. List View Section */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-blue-900">Session History</h2>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search notes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  // Inputs have slight blue background
                  className="pl-10 pr-4 py-2 bg-blue-50/50 border border-blue-100 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full sm:w-64 text-blue-900 placeholder-blue-400"
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400 w-4 h-4" />
                <select
                  value={filterSelected}
                  onChange={(e) => setFilterSelected(e.target.value as any)}
                  className="pl-10 pr-8 py-2 bg-blue-50/50 border border-blue-100 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 appearance-none w-full text-blue-900"
                >
                  <option value="all">All Outcomes</option>
                  <option value="selected">Selected Only</option>
                  <option value="not-selected">Not Selected</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {filteredReviews.length === 0 ? (
              <div className="bg-white rounded-xl p-12 text-center border border-blue-100 border-dashed">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-blue-900 font-bold mb-1">No sessions found</h3>
                <p className="text-blue-700/70 mb-6">Try adjusting your filters or search terms.</p>
                <button 
                  onClick={() => navigate('/voice-chat')}
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200"
                >
                  Start New Session
                </button>
              </div>
            ) : (
              filteredReviews.map((review, i) => (
                <div 
                  key={review.session_id || i}
                  onClick={() => navigate('/review-detail', { state: { review } })}
                  // Added blue hover effect and border
                  className="group bg-white rounded-xl p-5 border border-blue-100/50 hover:border-blue-300 hover:bg-blue-50/30 transition-all cursor-pointer flex flex-col md:flex-row md:items-center gap-6 shadow-sm"
                >
                  {/* Left: Icon & Date */}
                  <div className="flex items-center gap-4 min-w-[180px]">
                    {/* Icon background always blue tint now */}
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-blue-100 border border-blue-200`}>
                      {review.selected === "Yes" ? (
                        <CheckCircle2 className="w-5 h-5 text-blue-600" />
                      ) : (
                        <BarChart3 className="w-5 h-5 text-blue-400" />
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-blue-900">Session {filteredReviews.length - i}</div>
                      <div className="flex items-center text-xs text-blue-500 gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(review.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {/* Middle: Metrics Grid */}
                  <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <div className="text-xs text-blue-500 mb-1">Rating</div>
                      <div className="flex items-center gap-1 font-bold text-blue-900">
                        <Star className="w-3.5 h-3.5 text-blue-500 fill-blue-500" />
                        {review.rating}/5
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-blue-500 mb-1">Confidence</div>
                      <div className={`font-bold ${review.confidence >= 4 ? 'text-blue-700' : 'text-blue-900'}`}>
                        {Math.round((review.confidence/5)*100)}%
                      </div>
                    </div>
                    <div className="col-span-2">
                       <div className="text-xs text-blue-500 mb-1">Feedback Summary</div>
                       <p className="text-sm text-blue-700/80 truncate max-w-[200px]">
                         {review.note || "No specific notes recorded."}
                       </p>
                    </div>
                  </div>

                  {/* Right: Action */}
                  <div className="flex items-center justify-between md:justify-end gap-4 min-w-[120px]">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      review.selected === "Yes" 
                        ? 'bg-blue-100 text-blue-700 border-blue-200' 
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}>
                      {review.selected === "Yes" ? "Selected" : "Not Selected"}
                    </span>
                    <ChevronRight className="w-5 h-5 text-blue-300 group-hover:text-blue-600 transition-colors" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
      </main>
    </div>
  );
};

export default ReviewHistoryPage;