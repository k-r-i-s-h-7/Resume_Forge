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
  PieChart as PieIcon, Activity, Sparkles, XCircle
} from 'lucide-react';

// Import chart components
import {
  LineChart, Line, BarChart, Bar, PieChart as RechartsPieChart,
  Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts';
import { StaticWavyBackground } from '@/components/StaticWavy';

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

  // --- Data Processors ---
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
      { metric: 'Rating', value: Math.round(avgRating * 20), target: 80, color: '#2563eb' }, // Blue 600
      { metric: 'Confidence', value: Math.round(avgConfidence * 20), target: 75, color: '#3b82f6' }, // Blue 500
      { metric: 'Knowledge', value: Math.round(avgKnowledge * 20), target: 70, color: '#60a5fa' }  // Blue 400
    ];
  };

  const getSelectionData = () => {
    const selected = reviews.filter(review => review.selected === "Yes").length;
    const notSelected = reviews.length - selected;
    return [
      { name: 'Selected', value: selected, color: '#2563eb' }, // Strong Blue
      { name: 'Not Selected', value: notSelected, color: '#e2e8f0' } // Slate 200 (subtle)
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
    <div className="min-h-screen bg-white/80  flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        <p className="text-slate-600 font-medium">Analyzing performance history...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-blue-50/50 flex items-center justify-center p-6">
      <div className="bg-white/80  rounded-2xl p-8 max-w-md w-full border border-red-100 shadow-xl text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-slate-900 text-lg font-bold mb-2">Unable to load data</h2>
        <p className="text-slate-500 mb-6">{error}</p>
        <button onClick={fetchReviews} className="w-full py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors">
          Retry
        </button>
      </div>
    </div>
  );

  const stats = getReviewStats();

  return (
    <div className="min-h-screen bg-slate-50/50 font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <StaticWavyBackground
    backgroundFill='rgb(242 251 255)'
  colors={["#A3E2FF", "#1D3FFF", "#22d3ee", "#00B7FF", "#0533FF"]}
  noiseOffset={3} // Change this number to get a different static wave pattern
>
  
      {/* 1. Navbar - Clean Glass Effect */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center border border-slate-200 bg-white shadow-sm text-slate-700">
                <LayoutDashboard size={18} strokeWidth={1.5} />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900">
              Interview<span className="text-blue-600">AI</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button 
                onClick={() => navigate('/payment')}
                className="hidden sm:flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-amber-100 to-amber-50 text-amber-700 text-sm font-semibold rounded-full border border-amber-200 hover:from-amber-200 transition-all"
            >
                <Crown className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Pro Plan</span>
            </button>
            <div className="w-8 h-8 bg-slate-200 rounded-full border border-white shadow-sm overflow-hidden">
                {/* Placeholder Avatar */}
                <div className="w-full h-full bg-slate-300 flex items-center justify-center text-xs text-slate-600 font-bold">
                    {auth.user?.email?.[0].toUpperCase()}
                </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-10">
        
        {/* Page Title */}
        <div className="mb-10">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Performance Review</h1>
            <p className="text-slate-500 mt-2">Track your progress and analyze your interview patterns.</p>
        </div>

        {/* 2. Stats Grid - Bento Style Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          <div className="bg-white/80  p-6 rounded-2xl border border-slate-100 shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-slate-50 rounded-xl text-slate-600 border border-slate-100"><Activity className="w-5 h-5" strokeWidth={1.5} /></div>
              <span className="flex items-center text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">
                <ArrowUpRight className="w-3 h-3 mr-1" strokeWidth={1.5} /> +12%
              </span>
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">{reviews.length}</div>
            <div className="text-sm font-medium text-slate-500">Total Sessions</div>
          </div>

          <div className="bg-white/80  p-6 rounded-2xl border border-slate-100 shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-slate-50 rounded-xl text-slate-600 border border-slate-100"><Star className="w-5 h-5" strokeWidth={1.5} /></div>
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">{stats.avgRating}</div>
            <div className="text-sm font-medium text-slate-500">Avg. Rating</div>
          </div>

          <div className="bg-white/80  p-6 rounded-2xl border border-slate-100 shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-slate-50 rounded-xl text-slate-600 border border-slate-100"><TrendingUp className="w-5 h-5" strokeWidth={1.5} /></div>
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">{stats.avgConf}%</div>
            <div className="text-sm font-medium text-slate-500">Confidence Score</div>
          </div>

          <div className="bg-white/80  p-6 rounded-2xl border border-slate-100 shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-slate-50 rounded-xl text-slate-600 border border-slate-100"><Trophy className="w-5 h-5" strokeWidth={1.5} /></div>
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">{stats.selectedCount}</div>
            <div className="text-sm font-medium text-slate-500">Selections</div>
          </div>
        </div>

        {/* 3. Analytics Section */}
        <div className="grid lg:grid-cols-3 gap-6 mb-10">
          
          {/* Main Chart Card */}
          <div className="lg:col-span-2 bg-white/80  rounded-3xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                  <h3 className="font-bold text-slate-900 text-lg">Metrics Overview</h3>
                  <p className="text-sm text-slate-500">Compare your progress over time</p>
              </div>
              
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <button 
                  onClick={() => setActiveChart('progress')}
                  className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${activeChart === 'progress' ? 'bg-white/80  text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  History
                </button>
                <button 
                  onClick={() => setActiveChart('comparison')}
                  className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${activeChart === 'comparison' ? 'bg-white/80  text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Radar
                </button>
              </div>
            </div>
            
            <div className="p-8 flex-1 min-h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                {activeChart === 'progress' ? (
                  <LineChart data={getProgressChartData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                      itemStyle={{ color: '#1e293b', fontSize: '13px', fontWeight: 600 }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '13px' }}/>
                    <Line type="monotone" dataKey="rating" name="Overall Rating" stroke="#2563eb" strokeWidth={3} dot={{r:4, fill:'#2563eb', strokeWidth:0}} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="confidence" name="Confidence" stroke="#94a3b8" strokeWidth={3} strokeDasharray="5 5" dot={false} />
                  </LineChart>
                ) : (
                  <BarChart data={getMetricComparisonData()} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9"/>
                    <XAxis type="number" domain={[0, 100]} hide />
                    <YAxis dataKey="metric" type="category" width={100} tick={{fill: '#64748b', fontSize: 13, fontWeight: 600}} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}/>
                    <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={40}>
                       {getMetricComparisonData().map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                    </Bar>
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Secondary Stats Column */}
          <div className="space-y-6">
            <div className="bg-white/80  rounded-3xl border border-slate-100 shadow-sm p-8 flex flex-col h-full">
               <h3 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
                 <PieIcon className="w-5 h-5 text-slate-400" strokeWidth={1.5} />
                 Outcome Distribution
               </h3>
               <p className="text-sm text-slate-500 mb-6">Ratio of successful simulations</p>
               
               <div className="h-56 relative flex-grow">
                 <ResponsiveContainer width="100%" height="100%">
                   <RechartsPieChart>
                     <Pie
                       data={getSelectionData()}
                       innerRadius={65}
                       outerRadius={85}
                       paddingAngle={5}
                       dataKey="value"
                       startAngle={90}
                       endAngle={-270}
                     >
                       {getSelectionData().map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                     </Pie>
                     <Tooltip contentStyle={{border: '1px solid #e2e8f0', borderRadius: '12px'}}/>
                   </RechartsPieChart>
                 </ResponsiveContainer>
                 {/* Center Text */}
                 <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-4xl font-bold text-slate-900">{stats.selectedCount}</span>
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">Hired</span>
                 </div>
               </div>

               {/* Educational Context with Diagram Trigger */}
               <div className="mt-4 p-4 bg-slate-50/50 rounded-xl border border-slate-100">
                  <div className="flex gap-2 items-start">
                    <Sparkles className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" strokeWidth={1.5} />
                    <div>
                        <p className="text-xs text-blue-800 font-medium leading-relaxed">
                            Improve your selection rate by understanding the stages of an interview.
                        </p>
                        <div className="mt-3">
                            
                        </div>
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </div>

        {/* 4. List View Section */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Recent Sessions</h2>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder="Search by notes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2.5 bg-white/80  border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full sm:w-64 text-slate-900 placeholder-slate-400 shadow-sm"
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" strokeWidth={1.5} />
                <select
                title='Select'
                  value={filterSelected}
                  onChange={(e) => setFilterSelected(e.target.value as any)}
                  className="pl-10 pr-10 py-2.5 bg-white/80   border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 appearance-none w-full text-slate-900 shadow-sm cursor-pointer"
                >
                  <option value="all">All Outcomes</option>
                  <option value="selected">Selected</option>
                  <option value="not-selected">Not Selected</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <ChevronRight className="w-4 h-4 text-slate-400 rotate-90" strokeWidth={1.5} />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {filteredReviews.length === 0 ? (
              <div className="bg-white/80   rounded-3xl p-16 text-center border border-dashed border-slate-200">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                  <Search className="w-6 h-6 text-slate-400" strokeWidth={1.5} />
                </div>
                <h3 className="text-slate-900 font-bold mb-1 text-lg">No sessions found</h3>
                <p className="text-slate-500 mb-8 max-w-sm mx-auto">We couldn't find any reviews matching your current filters.</p>
                <button 
                  onClick={() => navigate('/voice-chat')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20"
                >
                  Start New Practice
                </button>
              </div>
            ) : (
              filteredReviews.map((review, i) => (
                <div 
                  key={review.session_id || i}
                  onClick={() => navigate('/review-detail', { state: { review } })}
                  className="group bg-white/80   rounded-2xl p-6 border border-slate-100 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-900/5 transition-all cursor-pointer flex flex-col md:flex-row md:items-center gap-6 relative overflow-hidden"
                >
                  {/* Hover Accent Bar */}
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />

                  {/* Left: Icon & Date */}
                  <div className="flex items-center gap-5 min-w-[200px]">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
                        review.selected === "Yes" ? 'bg-blue-50 border border-blue-100' : 'bg-slate-50 border border-slate-100'
                    }`}>
                      {review.selected === "Yes" ? (
                        <CheckCircle2 className="w-7 h-7 text-blue-600" strokeWidth={1.5} />
                      ) : (
                        <BarChart3 className="w-7 h-7 text-slate-400" strokeWidth={1.5} />
                      )}
                    </div>
                    <div>
                      {/* <div className="text-base font-bold text-slate-900"></div> */}
                      <div className="flex items-center text-sm text-slate-500 gap-1.5 mt-0.5">
                        <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                        {new Date(review.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>
                  </div>

                  {/* Middle: Metrics Grid */}
                  <div className="flex-1 grid grid-cols-2 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-2">
                      <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Rating</div>
                      <div className="flex items-center gap-1 font-bold text-slate-900 text-lg">
                        <Star className="w-4 h-4 text-amber-400 fill-amber-400" strokeWidth={0} />
                        {review.rating}<span className="text-slate-400 text-sm">/5</span>
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Confidence</div>
                      <div className={`font-bold text-lg ${review.confidence >= 4 ? 'text-blue-600' : 'text-slate-900'}`}>
                        {Math.round((review.confidence/5)*100)}%
                      </div>
                    </div>
                    <div className="col-span-2 md:col-span-8">
                       <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Feedback Note</div>
                       <p className="text-sm text-slate-600 truncate">
                         {review.note || <span className="text-slate-300 italic">No notes added...</span>}
                       </p>
                    </div>
                  </div>

                  {/* Right: Action */}
                  <div className="flex items-center justify-between md:justify-end gap-6 min-w-[140px]">
                    {review.selected === "Yes" ? (
                         <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200">
                             Selected
                         </span>
                    ) : (
                        <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-500 border border-slate-200">
                            Not Selected
                        </span>
                    )}
                    
                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" strokeWidth={1.5} />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
      </main>
      
</StaticWavyBackground>
    </div>
  );
};

export default ReviewHistoryPage;