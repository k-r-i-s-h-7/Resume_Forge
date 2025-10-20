// src/pages/ReviewHistoryPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate,Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/utils/SupabaseClient';
import { 
  Calendar, 
  Clock, 
  Star, 
  TrendingUp, 
  Brain, 
  Trophy, 
  XCircle,
  ChevronRight,
  Search,
  Filter,
  Loader,
  AlertCircle,
  Crown,
  CheckCircle,
  Users,
  Award,
  Shield,
  BarChart3,
  PieChart,
  TrendingUp as TrendingUpIcon,
  Target
} from 'lucide-react';

// Import chart components
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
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
  const serverUrl = 'http://localhost:8000';

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const userid = auth.user?.id;
      if (!userid) {
        throw new Error('User not authenticated');
      }

      const sessionResponse = await supabase.auth.getSession();
      const accessToken = sessionResponse.data.session?.access_token;

      const response = await fetch(`${serverUrl}/get_reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ user_id: userid })
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch reviews: ${response.status}`);
      }

      const reviewsData = await response.json();
      const safeReviewsData = Array.isArray(reviewsData) ? reviewsData : [];
      setReviews(safeReviewsData);
    } catch (err: any) {
      console.error('Error fetching reviews:', err);
      setError(err.message || 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  // Chart Data Calculations
  const getProgressChartData = () => {
    return reviews
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .map((review, index) => ({
        session: `Session ${index + 1}`,
        date: new Date(review.created_at).toLocaleDateString(),
        rating: review.rating,
        confidence: Math.round((review.confidence / 5) * 100),
        knowledge: review.knowledge ? (review.knowledge / 5) * 100 : null,
        timestamp: new Date(review.created_at).getTime()
      }));
  };

  const getRatingDistributionData = () => {
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach(review => {
      distribution[review.rating as keyof typeof distribution]++;
    });
    
    return Object.entries(distribution).map(([rating, count]) => ({
      rating: `${rating} Star${rating !== '1' ? 's' : ''}`,
      count,
      percentage: Math.round((count / reviews.length) * 100)
    }));
  };

  const getMetricComparisonData = () => {
    const avgRating = reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length;
    const avgConfidence = (reviews.reduce((acc, review) => acc + review.confidence, 0) / reviews.length) * 20;
    const avgKnowledge = reviews.reduce((acc, review) => acc + (review.knowledge || 0), 0) / reviews.length * 20;
    
    return [
      { metric: 'Rating', value: Math.round(avgRating * 20), target: 80, color: '#3b82f6' },
      { metric: 'Confidence', value: Math.round(avgConfidence), target: 75, color: '#10b981' },
      { metric: 'Knowledge', value: Math.round(avgKnowledge), target: 70, color: '#8b5cf6' }
    ];
  };

  const getSelectionData = () => {
    const selected = reviews.filter(review => review.selected === "Yes").length;
    const notSelected = reviews.length - selected;
    
    return [
      { name: 'Selected', value: selected, color: '#10b981' },
      { name: 'Not Selected', value: notSelected, color: '#ef4444' }
    ];
  };

  // Helper functions
  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'text-green-600';
    if (rating >= 3) return 'text-amber-500';
    if (rating >= 2) return 'text-orange-500';
    return 'text-red-500';
  };

  const getConfidenceColor = (confidence: number) => {
    const percentage = Math.round((confidence / 5) * 100);
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-amber-500';
    if (percentage >= 40) return 'text-orange-500';
    return 'text-red-500';
  };

  const getSafeFeedback = (review: Review): string => {
    return review.note || 'No feedback available for this interview.';
  };

  const getSafeSessionId = (review: Review): string => {
    return review.session_id || `session-${Math.random().toString(36).substr(2, 9)}`;
  };

  const filteredReviews = reviews.filter(review => {
    const safeFeedback = getSafeFeedback(review).toLowerCase();
    const safeSessionId = getSafeSessionId(review).toLowerCase();
    const searchTermLower = searchTerm.toLowerCase();
    
    const matchesSearch = safeFeedback.includes(searchTermLower) ||
                         safeSessionId.includes(searchTermLower);
    
    const matchesFilter = filterSelected === 'all' || 
                         (filterSelected === 'selected' && review.selected) ||
                         (filterSelected === 'not-selected' && !review.selected);
    
    return matchesSearch && matchesFilter;
  });

  const handleReviewClick = (review: Review) => {
    navigate('/review-detail', { state: { review } });
  };

  // Stats calculations
  const stats = [
    { 
      value: reviews.length.toString(), 
      label: 'Total Interviews', 
      icon: Users,
      change: '+12%',
      trend: 'up'
    },
    { 
      value: `${(reviews.reduce((acc, review) => acc + review.rating, 0) / (reviews.length || 1)).toFixed(1)}/5`, 
      label: 'Avg Rating', 
      icon: Award,
      change: '+0.3',
      trend: 'up'
    },
    { 
      value: `${Math.round((reviews.reduce((acc, review) => acc + review.confidence, 0) / (reviews.length || 1) / 5) * 100)}%`, 
      label: 'Avg Confidence', 
      icon: TrendingUpIcon,
      change: '+5%',
      trend: 'up'
    },
    { 
      value: `${reviews.filter(r => r.selected === "Yes").length}`, 
      label: 'Selected', 
      icon: Shield,
      change: '+2',
      trend: 'up'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-400 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl p-10 max-w-md w-full border border-gray-200 shadow-lg text-center">
          <Loader className="w-16 h-16 text-blue-600 mx-auto mb-6 animate-spin" />
          <h2 className="text-gray-900 text-2xl font-bold mb-4">Loading Reviews</h2>
          <p className="text-gray-600 text-lg">Please wait while we fetch your interview history...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-400 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl p-10 max-w-md w-full border border-red-200 shadow-lg text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
          <h2 className="text-gray-900 text-2xl font-bold mb-4">Error Loading Reviews</h2>
          <p className="text-gray-600 text-lg mb-8">{error}</p>
          <button
            onClick={fetchReviews}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl font-semibold transition-all duration-300 shadow-md"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-blue-400 py-8 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
            <span className="text-blue-800 font-semibold text-lg">CareerPrep AI</span>
          </div>
          
          <Link 
            to="/payment" 
            className="inline-flex items-center bg-gradient-to-r from-blue-700 to-blue-800 text-white px-6 py-2.5 rounded-lg font-semibold hover:from-blue-800 hover:to-blue-900 transition-all shadow-md text-sm"
          >
            <Crown className="w-4 h-4 mr-2" />
            Upgrade to Premium
          </Link>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          {/* Analytics Dashboard */}
          <div className="  rounded-2xl p-8">  
          {/* bg-white/40 shadow-lg border border-blue-400 */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Interview Analytics</h1>
                <p className="text-gray-600">Track your progress and performance metrics</p>
              </div>
              <div className="flex items-center space-x-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-lg">
                <BarChart3 className="w-5 h-5" />
                <span className="font-semibold">{reviews.length} Sessions Analyzed</span>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {stats.map((stat, index) => {
                const IconComponent = stat.icon;
                return (
                  <div key={index} className="bg-white rounded-xl p-6 border border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                        <IconComponent className="w-6 h-6 text-blue-100" />
                      </div>
                      <div className={`flex items-center text-sm font-semibold ${
                        stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        <TrendingUpIcon className="w-4 h-4 mr-1" />
                        {stat.change}
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
                    <div className="text-gray-500 text-sm">{stat.label}</div>
                  </div>
                );
              })}
            </div>

            {/* Chart Navigation */}
            <div className="flex space-x-4 mb-6">
              <button
                onClick={() => setActiveChart('progress')}
                className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  activeChart === 'progress'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-blue-200'
                }`}
              >
                Progress Over Time
              </button>
              <button
                onClick={() => setActiveChart('distribution')}
                className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  activeChart === 'distribution'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-blue-200'
                }`}
              >
                Rating Distribution
              </button>
              <button
                onClick={() => setActiveChart('comparison')}
                className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  activeChart === 'comparison'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-blue-200'
                }`}
              >
                Metric Comparison
              </button>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Main Chart */}
              <div className="bg-white rounded-xl p-6  border-gray-200 border">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {activeChart === 'progress' && 'Performance Progress'}
                  {activeChart === 'distribution' && 'Rating Distribution'}
                  {activeChart === 'comparison' && 'Metrics vs Targets'}
                </h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    {(() => {
                      if (activeChart === 'progress') {
                        return (
                          <LineChart data={getProgressChartData()}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis 
                              dataKey="session" 
                              stroke="#6b7280"
                              fontSize={12}
                            />
                            <YAxis 
                              stroke="#6b7280"
                              fontSize={12}
                              domain={[0, 100]}
                            />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: 'white', 
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                              }}
                            />
                            <Legend />
                            <Line 
                              type="monotone" 
                              dataKey="rating" 
                              stroke="#3b82f6" 
                              strokeWidth={3}
                              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                              name="Rating (x20)"
                            />
                            <Line 
                              type="monotone" 
                              dataKey="confidence" 
                              stroke="#10b981" 
                              strokeWidth={3}
                              dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                              name="Confidence %"
                            />
                            <Line 
                              type="monotone" 
                              dataKey="knowledge" 
                              stroke="#8b5cf6" 
                              strokeWidth={3}
                              dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                              name="Knowledge %"
                            />
                          </LineChart>
                        );
                      } else if (activeChart === 'distribution') {
                        return (
                          <BarChart data={getRatingDistributionData()}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis 
                              dataKey="rating" 
                              stroke="#6b7280"
                              fontSize={12}
                            />
                            <YAxis 
                              stroke="#6b7280"
                              fontSize={12}
                            />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: 'white', 
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                              }}
                            />
                            <Bar 
                              dataKey="count" 
                              fill="#3b82f6"
                              radius={[4, 4, 0, 0]}
                            >
                              {getRatingDistributionData().map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={[
                                  '#ef4444',
                                  '#f97316',
                                  '#eab308',
                                  '#84cc16',
                                  '#10b981'
                                ][index]} />
                              ))}
                            </Bar>
                          </BarChart>
                        );
                      } else {
                        return (
                          <BarChart data={getMetricComparisonData()}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis 
                              dataKey="metric" 
                              stroke="#6b7280"
                              fontSize={12}
                            />
                            <YAxis 
                              stroke="#6b7280"
                              fontSize={12}
                              domain={[0, 100]}
                            />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: 'white', 
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                              }}
                            />
                            <Bar 
                              dataKey="value" 
                              radius={[4, 4, 0, 0]}
                            >
                              {getMetricComparisonData().map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Bar>
                            <Bar 
                              dataKey="target" 
                              radius={[4, 4, 0, 0]}
                              fill="none"
                              stroke="#6b7280"
                              strokeDasharray="5 5"
                            />
                          </BarChart>
                        );
                      }
                    })()}
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Side Charts */}
              <div className="space-y-6">
                {/* Selection Pie Chart */}
                <div className="bg-white rounded-xl p-6 border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Selection Rate</h3>
                  <div className="h-40">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={getSelectionData()}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={60}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {getSelectionData().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Metric Summary */}
                <div className="bg-white rounded-xl p-6 border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Summary</h3>
                  <div className="space-y-4">
                    {getMetricComparisonData().map((metric, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: metric.color }}
                          ></div>
                          <span className="text-gray-700 font-medium">{metric.metric}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-gray-900 font-bold">{metric.value}%</div>
                          <div className="text-gray-500 text-sm">Target: {metric.target}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Reviews List Section */}
          <div className=" bg-white/40 rounded-2xl shadow-lg border  p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Interview History</h2>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-600 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search reviews..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  />
                </div>
                <select
                  value={filterSelected}
                  onChange={(e) => setFilterSelected(e.target.value as any)}
                  className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Reviews</option>
                  <option value="selected">Selected</option>
                  <option value="not-selected">Not Selected</option>
                </select>
              </div>
            </div>

            {/* Reviews List */}
            <div className="space-y-0 max-h-[600px] overflow-y-auto border border-gray-200 rounded-xl">
              {filteredReviews.length === 0 ? (
                <div className="bg-white rounded-xl p-12 border-b border-gray-200 text-center">
                  <Trophy className="w-16 h-16 text-blue-600 mx-auto mb-6" />
                  <h3 className="text-gray-900 text-2xl font-bold mb-4">
                    {reviews.length === 0 ? 'No Reviews Yet' : 'No Matching Reviews'}
                  </h3>
                  <p className="text-gray-600 text-lg mb-8">
                    {reviews.length === 0 
                      ? 'Complete your first interview to see your reviews here!'
                      : 'Try adjusting your search or filter criteria.'
                    }
                  </p>
                  {reviews.length === 0 && (
                    <button
                      onClick={() => navigate('/voice-chat')}
                      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl font-semibold transition-all duration-300 shadow-md"
                    >
                      Start Your First Interview
                    </button>
                  )}
                </div>
              ) : (
                filteredReviews.map((review, index) => (
                  <div
                    key={getSafeSessionId(review)}
                    onClick={() => handleReviewClick(review)}
                    className="bg-white border-b border-gray-200 last:border-b-0 p-6 cursor-pointer transition-all duration-300 hover:bg-blue-50 group"
                  >
                    <div className="flex items-center justify-between">
                      {/* Left Section - Session Info */}
                      <div className="flex items-center space-x-6 min-w-0 flex-1">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${
                          review.selected === "Yes" 
                            ? 'bg-gradient-to-r from-green-500 to-green-600' 
                            : 'bg-gradient-to-r from-red-500 to-red-600'
                        }`}>
                          {review.selected === "Yes" ? (
                            <CheckCircle className="w-6 h-6 text-white" />
                          ) : (
                            <XCircle className="w-6 h-6 text-white" />
                          )}
                        </div>
                        
                        <div className="min-w-0 flex-1">
                          <h3 className="text-gray-900 font-semibold text-lg mb-1 truncate">
                            Interview Session #{index + 1}
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-4 h-4" />
                              <span>{new Date(review.created_at).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4" />
                              <span>{new Date(review.created_at).toLocaleTimeString()}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Vertical Separator */}
                      <div className="w-px h-12 bg-gray-200 mx-6"></div>

                      {/* Middle Section - Metrics */}
                      <div className="flex items-center space-x-8 min-w-0 flex-1">
                        {/* Rating */}
                        <div className="text-center">
                          <div className="flex items-center space-x-1 mb-1">
                            <Star className={`w-5 h-5 ${getRatingColor(review.rating)}`} fill="currentColor" />
                            <span className={`text-lg font-semibold ${getRatingColor(review.rating)}`}>
                              {review.rating}/5
                            </span>
                          </div>
                          <div className="text-gray-500 text-sm">Rating</div>
                        </div>

                        {/* Vertical Separator */}
                        <div className="w-px h-12 bg-gray-200"></div>

                        {/* Confidence */}
                        <div className="text-center">
                          <div className="flex items-center space-x-1 mb-1">
                            <TrendingUp className={`w-5 h-5 ${getConfidenceColor(review.confidence)}`} />
                            <span className={`text-lg font-semibold ${getConfidenceColor(review.confidence)}`}>
                              {Math.round((review.confidence / 5) * 100)}%
                            </span>
                          </div>
                          <div className="text-gray-500 text-sm">Confidence</div>
                        </div>

                        {/* Vertical Separator */}
                        <div className="w-px h-12 bg-gray-200"></div>

                        {/* Knowledge */}
                        {review.knowledge && (
                          <div className="text-center">
                            <div className="flex items-center space-x-1 mb-1">
                              <Brain className="w-5 h-5 text-purple-600" />
                              <span className="text-lg font-semibold text-purple-600">
                                {review.knowledge}/5
                              </span>
                            </div>
                            <div className="text-gray-500 text-sm">Knowledge</div>
                          </div>
                        )}
                      </div>

                      {/* Vertical Separator */}
                      <div className="w-px h-12 bg-gray-200 mx-6"></div>

                      {/* Right Section - Status & Action */}
                      <div className="flex items-center space-x-4 min-w-0">
                        <div className={`px-4 py-2 rounded-lg font-semibold text-sm ${
                          review.selected === "Yes"
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          {review.selected === "Yes" ? 'Selected' : 'Not Selected'}
                        </div>
                        <ChevronRight className="w-5 h-5 text-blue-600 transform group-hover:translate-x-1 transition-transform duration-300" />
                      </div>
                    </div>

                    {/* Feedback Preview */}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <p className="text-gray-600 text-sm line-clamp-2">
                        {getSafeFeedback(review)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <section className="text-center bg-blue-600 rounded-2xl p-8 mt-8">
          <h2 className="text-2xl font-bold text-white mb-4">
            Ready to Improve Your Interview Skills?
          </h2>
          <p className="text-blue-100 text-lg mb-6 max-w-2xl mx-auto">
            Practice with our AI interviewer and get detailed feedback to ace your next interview.
          </p>
          <div className="flex justify-center space-x-4">
            <button 
              onClick={() => navigate('/voice-chat')}
              className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors shadow-md"
            >
              Start New Interview
            </button>
            <Link 
              to="/payment" 
              className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              Upgrade for Analytics
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ReviewHistoryPage;