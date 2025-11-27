// App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Dashboard from './pages/Dashboard';
import VoiceClient from './pages/VoiceClient';
// import FaceDetectionApp from './pages/Face_Detection';
import WebSocketChat from './pages/WebSocketChat';
import Login from './components/AuthComponents';
import SessionSetup from './pages/Session_page';
import InterviewPage from './pages/Interview_Page';
import SessionResultPage from './pages/Review_page';
import ReviewHistoryPage from './pages/ReviewHistoryPage';
import ReviewDetailPage from './pages/ReviewDetailPage';
import ProtectedRoute from './components/ProtectedRoute';
import PaymentPage from './pages/PaymentPage';
import ConversationHistoryPage from './pages/ConversationHistoryPage';
import Resumechat from './pages/WebSocketChat';
import { Mic, Camera, Home, MessageCircle, LogOut, User, History, Crown, ChevronDown } from 'lucide-react';

// App.tsx - Updated Navigation Component
const Navigation: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  // Don't show navigation on the interview page
  if (location.pathname === '/interview' || location.pathname==='/websocket-chat') {
    return null;
  }

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <nav className="fixed top-4 left-1/2 transform -translate-x-1/2 w-[70%] max-w-7xl bg-white/65 backdrop-blur-md border border-blue-200/60 shadow-2xl rounded-2xl z-50">
      {/* fixed, absolute */}
      {/* Decorative top accent */}
      {/* <div className="h-1 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 rounded-t-2xl"></div> */}

      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center h-16 bg-origin-padding">
          {/* Left Section - Logo with enhanced design */}
          <div className="flex items-center space-x-8">
            <Link
              to="/"
              className="flex items-center space-x-3 group transition-all duration-300"
            >
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                  <div className="w-6 h-6 bg-white/20 rounded-md flex items-center justify-center">
                    <div className="w-3 h-3 bg-white rounded-sm"></div>
                  </div>
                </div>
                <div className="absolute -inset-1 bg-blue-400/20 rounded-xl blur-sm group-hover:blur-md transition-all duration-300 opacity-0 group-hover:opacity-100"></div>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg bg-gradient-to-r from-blue-800 to-blue-600 bg-clip-text text-transparent">
                  CareerPrep AI
                </span>
                <div className="h-1 w-0 group-hover:w-full bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-300 rounded-full"></div>
              </div>
            </Link>

            {/* Navigation Links with enhanced design */}
            {user && (
              <div className="flex items-center space-x-1 ml-4">
                <Link
                  to="/"
                  className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-all duration-200 py-2 px-4 rounded-xl hover:bg-white/80 group relative"
                >
                  <Home className="w-4 h-4 transition-transform group-hover:scale-110" />
                  <span className="font-medium text-sm">Dashboard</span>
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-blue-600 group-hover:w-3/4 transition-all duration-300 rounded-full"></div>
                </Link>

                <Link
                  to="/voice-chat"
                  className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-all duration-200 py-2 px-4 rounded-xl hover:bg-white/80 group relative"
                >
                  <Mic className="w-4 h-4 transition-transform group-hover:scale-110" />
                  <span className="font-medium text-sm">AI Interview</span>
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-blue-600 group-hover:w-3/4 transition-all duration-300 rounded-full"></div>
                </Link>

                <Link
                  to="/reviews"
                  className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-all duration-200 py-2 px-4 rounded-xl hover:bg-white/80 group relative"
                >
                  <History className="w-4 h-4 transition-transform group-hover:scale-110" />
                  <span className="font-medium text-sm">My Reviews</span>
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-blue-600 group-hover:w-3/4 transition-all duration-300 rounded-full"></div>
                </Link>

                <Link
                  to="/payment"
                  className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-all duration-200 py-2 px-4 rounded-xl hover:bg-white/80 group relative"
                >
                  <Crown className="w-4 h-4 transition-transform group-hover:scale-110" />
                  <span className="font-medium text-sm">Pricing</span>
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-blue-600 group-hover:w-3/4 transition-all duration-300 rounded-full"></div>
                </Link>
                <Link
                  to="/websocket-chat"
                  className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-all duration-200 py-2 px-4 rounded-xl hover:bg-white/80 group relative"
                >
                  <Crown className="w-4 h-4 transition-transform group-hover:scale-110" />
                  <span className="font-medium text-sm">Resume</span>
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-blue-600 group-hover:w-3/4 transition-all duration-300 rounded-full"></div>
                </Link>
              </div>
            )}
          </div>

          {/* Right Section - Enhanced user info and actions */}
          <div className="flex items-center space-x-3 relative">
              {user ? (
                <div className="relative group">
                  {/* User Info Button */}
                  <div className="flex items-center space-x-3 bg-transparent  rounded-xl px-4 py-2 hover:bg-white/80 hover:shadow-md transition-all duration-200 cursor-pointer">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center shadow-sm bg-blue-600" >
                    <div className="text-sm font-semibold text-white">
                      {user.user_metadata?.name?.split(" ")[0][0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
                    </div>
                  </div>
                  <div className="text-right">
                    {/* <div className="text-sm font-semibold text-gray-800">
                      {user.user_metadata?.name?.split(" ")[0] || user.email?.split('@')[0]}
                    </div> */}
                  </div>
                    <ChevronDown className="w-4 h-4 text-gray-400 transition-transform group-hover:rotate-180 duration-200" />
                  </div>

                  {/* Hoverable & Clickable Dropdown */}
                  <div className="absolute right-0 mt-2 w-40 bg-white/90 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/80 opacity-0 invisible group-hover:opacity-100 group-hover:visible transform scale-95 group-hover:scale-100 transition-all duration-200 origin-top-right z-50">
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 space-x-2 text-sm bg-red-500  hover:bg-gray-100 rounded-xl transition-colors duration-150 text-white"
                    >
                      <LogOut className="w-4 h-4 text-white" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              ) : (
              <Link
                to="/sign-up"
                className="rounded-xl px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Subtle bottom border effect */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-200/50 to-transparent rounded-b-2xl"></div>
    </nav>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
          <Navigation />
          <main>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/sign-up" element={<Login />} />
              
              {/* Protected Routes */}
              <Route 
                path="/voice-chat" 
                element={
                  <ProtectedRoute>
                    <SessionSetup />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/websocket-chat" 
                element={
                  <ProtectedRoute>
                    <WebSocketChat />
                  </ProtectedRoute>
                } 
              />
              {/* <Route 
                path="/face-detection" 
                element={
                  <ProtectedRoute>
                    <FaceDetectionApp />
                  </ProtectedRoute>
                } 
              /> */}
              <Route 
                path="/interviewsession" 
                element={
                  <ProtectedRoute>
                    <VoiceClient />
                  </ProtectedRoute>
                }
              />
              <Route 
                path="/session_result" 
                element={
                  <ProtectedRoute>
                    <SessionResultPage />
                  </ProtectedRoute>
                }
              />
              <Route 
                path="/interview" 
                element={
                  <ProtectedRoute>
                    <InterviewPage />
                  </ProtectedRoute>
                }
              />
              <Route 
                path="/payment" 
                element={
                  <ProtectedRoute>
                    <PaymentPage />
                  </ProtectedRoute>
                }
              />
              <Route 
                path="/reviews" 
                element={
                  <ProtectedRoute>
                    <ReviewHistoryPage />
                  </ProtectedRoute>
                }
              />
              <Route 
                path="/review-detail" 
                element={
                  <ProtectedRoute>
                    <ReviewDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/conversation-history"
                element={
                  <ProtectedRoute>
                    <ConversationHistoryPage/>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;