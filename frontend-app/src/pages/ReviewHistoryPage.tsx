// src/pages/ReviewHistoryPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  AlertCircle
} from 'lucide-react';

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
      // Ensure we have an array and handle potential undefined values
      const safeReviewsData = Array.isArray(reviewsData) ? reviewsData : [];
      setReviews(safeReviewsData);
    } catch (err: any) {
      console.error('Error fetching reviews:', err);
      setError(err.message || 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get rating color
  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'text-emerald-400';
    if (rating >= 3) return 'text-amber-400';
    if (rating >= 2) return 'text-orange-400';
    return 'text-red-400';
  };

  // Helper function to get confidence color
  const getConfidenceColor = (confidence: number) => {
    const percentage = Math.round((confidence / 5) * 100);
    if (percentage >= 80) return 'text-emerald-400';
    if (percentage >= 60) return 'text-amber-400';
    if (percentage >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  // Safe getter for feedback with fallback
  const getSafeFeedback = (review: Review): string => {
    return review.note || 'No feedback available for this interview.';
  };

  // Safe getter for session ID with fallback
  const getSafeSessionId = (review: Review): string => {
    return review.session_id || `session-${Math.random().toString(36).substr(2, 9)}`;
  };

  // Filter reviews based on search and filter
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-6">
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-10 max-w-md w-full border border-white/20 shadow-2xl text-center">
          <Loader className="w-16 h-16 text-cyan-400 mx-auto mb-6 animate-spin" />
          <h2 className="text-white text-2xl font-bold mb-4">Loading Reviews</h2>
          <p className="text-white/80 text-lg">Please wait while we fetch your interview history...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-6">
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-10 max-w-md w-full border border-red-500/30 shadow-2xl text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-6" />
          <h2 className="text-white text-2xl font-bold mb-4">Error Loading Reviews</h2>
          <p className="text-white/80 text-lg mb-8">{error}</p>
          <button
            onClick={fetchReviews}
            className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 py-8 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
              <div className="flex items-center space-x-6">
                <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
                    My Interview Reviews
                  </h1>
                  <p className="text-cyan-200 text-lg mt-2">
                    Track your progress across all interviews
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-white text-2xl font-bold">
                  {reviews.length} Interview{reviews.length !== 1 ? 's' : ''}
                </div>
                <div className="text-cyan-200">
                  Total completed
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20 shadow-2xl mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-cyan-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search reviews by feedback or session ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl text-white placeholder-cyan-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-300"
              />
            </div>

            {/* Filter */}
            <div className="flex space-x-4">
              <button
                onClick={() => setFilterSelected('all')}
                className={`flex-1 px-6 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                  filterSelected === 'all'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                    : 'bg-black/20 text-white/80 border border-white/10 hover:bg-white/5'
                }`}
              >
                All Reviews
              </button>
              <button
                onClick={() => setFilterSelected('selected')}
                className={`flex-1 px-6 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                  filterSelected === 'selected'
                    ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-lg'
                    : 'bg-black/20 text-white/80 border border-white/10 hover:bg-white/5'
                }`}
              >
                Selected
              </button>
              <button
                onClick={() => setFilterSelected('not-selected')}
                className={`flex-1 px-6 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                  filterSelected === 'not-selected'
                    ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-lg'
                    : 'bg-black/20 text-white/80 border border-white/10 hover:bg-white/5'
                }`}
              >
                Not Selected
              </button>
            </div>
          </div>
        </div>

        {/* Reviews List */}
        <div className="space-y-6 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
          {filteredReviews.length === 0 ? (
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-12 border border-white/20 shadow-2xl text-center">
              <Trophy className="w-16 h-16 text-cyan-400 mx-auto mb-6" />
              <h3 className="text-white text-2xl font-bold mb-4">
                {reviews.length === 0 ? 'No Reviews Yet' : 'No Matching Reviews'}
              </h3>
              <p className="text-cyan-200 text-lg mb-8">
                {reviews.length === 0 
                  ? 'Complete your first interview to see your reviews here!'
                  : 'Try adjusting your search or filter criteria.'
                }
              </p>
              {reviews.length === 0 && (
                <button
                  onClick={() => navigate('/voice-chat')}
                  className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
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
                className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20 shadow-2xl cursor-pointer transform transition-all duration-300 hover:scale-105 hover:bg-white/15 group"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                  {/* Left Section - Basic Info */}
                  <div className="flex items-center space-x-6">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${
                      review.selected 
                        ? 'bg-gradient-to-r from-emerald-500 to-green-600' 
                        : 'bg-gradient-to-r from-red-500 to-pink-600'
                    }`}>
                      {review.selected ? (
                        <Trophy className="w-8 h-8 text-white" />
                      ) : (
                        <XCircle className="w-8 h-8 text-white" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-xl mb-2">
                        Interview Session #{index + 1}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-cyan-200">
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

                  {/* Middle Section - Metrics */}
                  <div className="flex items-center space-x-8">
                    {/* Rating */}
                    <div className="text-center">
                      <div className="flex items-center space-x-1 mb-1">
                        <Star className={`w-5 h-5 ${getRatingColor(review.rating)}`} fill="currentColor" />
                        <span className={`text-lg font-bold ${getRatingColor(review.rating)}`}>
                          {review.rating}/5
                        </span>
                      </div>
                      <div className="text-cyan-200 text-sm">Rating</div>
                    </div>

                    {/* Confidence */}
                    <div className="text-center">
                      <div className="flex items-center space-x-1 mb-1">
                        <TrendingUp className={`w-5 h-5 ${getConfidenceColor(review.confidence)}`} />
                        <span className={`text-lg font-bold ${getConfidenceColor(review.confidence)}`}>
                          {Math.round((review.confidence / 5) * 100)}%
                        </span>
                      </div>
                      <div className="text-cyan-200 text-sm">Confidence</div>
                    </div>

                    {/* Knowledge */}
                    {review.knowledge && (
                      <div className="text-center">
                        <div className="flex items-center space-x-1 mb-1">
                          <Brain className="w-5 h-5 text-violet-400" />
                          <span className="text-lg font-bold text-violet-400">
                            {review.knowledge}/5
                          </span>
                        </div>
                        <div className="text-cyan-200 text-sm">Knowledge</div>
                      </div>
                    )}
                  </div>

                  {/* Right Section - Action */}
                  <div className="flex items-center space-x-4">
                    <div className={`px-4 py-2 rounded-xl font-semibold ${
                      review.selected
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-red-500/20 text-red-400 border border-red-500/30'
                    }`}>
                      {review.selected==="Yes" ? 'Selected' : 'Not Selected'}
                    </div>
                    <ChevronRight className="w-6 h-6 text-cyan-400 transform group-hover:translate-x-2 transition-transform duration-300" />
                  </div>
                </div>

                {/* Feedback Preview */}
                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-white/80 text-sm line-clamp-2">
                    {getSafeFeedback(review)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Custom Scrollbar Styles */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(6, 182, 212, 0.6);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(6, 182, 212, 0.8);
        }
      `}</style>
    </div>
  );
};

export default ReviewHistoryPage;