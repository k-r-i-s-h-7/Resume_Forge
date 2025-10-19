// App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Dashboard from './pages/Dashboard';
import VoiceClient from './pages/VoiceClient';
import FaceDetectionApp from './pages/Face_Detection';
import WebSocketChat from './pages/WebSocketChat';
import Login from './components/AuthComponents';
import SessionSetup from './pages/Session_page';
import InterviewPage from './pages/Interview_Page';
import SessionResultPage from './pages/Review_page';
import ReviewHistoryPage from './pages/ReviewHistoryPage'; // Add this import
import ReviewDetailPage from './pages/ReviewDetailPage'; // Add this import
import ProtectedRoute from './components/ProtectedRoute';
import PaymentPage from './pages/PaymentPAge';
import ConversationHistoryPage from './pages/ConversationHistoryPage';
import { Mic, Camera, Home, MessageCircle, LogOut, User, History } from 'lucide-react';

const Navigation: React.FC = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <nav className="bg-indigo-600 shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link
              to="/"
              className="flex items-center space-x-2 text-white hover:text-gray-300 transition-colors"
            >
              <Home className="w-5 h-5" />
              <span className="font-medium">Home</span>
            </Link>

            {user && (
              <>
                <Link
                  to="/voice-chat"
                  className="flex items-center space-x-2 text-white hover:text-gray-300 transition-colors"
                >
                  <Mic className="w-5 h-5" />
                  <span className="font-medium">AI Mock Interview</span>
                </Link>
                <Link
                  to="/payment"
                  className="flex items-center space-x-2 text-white hover:text-gray-300 transition-colors"
                >
                  <span className="font-medium">Pricing</span>
                </Link>
                {/* <Link
                  to="/websocket-chat"
                  className="flex items-center space-x-2 text-white hover:text-gray-300 transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span className="font-medium">WebSocket Chat</span>
                </Link>

                <Link
                  to="/face-detection"
                  className="flex items-center space-x-2 text-white hover:text-gray-300 transition-colors"
                >
                  <Camera className="w-5 h-5" />
                  <span className="font-medium">Face Detection</span>
                </Link> */}

                {/* Add Reviews Link */}
                <Link
                  to="/reviews"
                  className="flex items-center space-x-2 text-white hover:text-gray-300 transition-colors"
                >
                  <History className="w-5 h-5" />
                  <span className="font-medium">My Reviews</span>
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <div className="flex items-center space-x-2 text-white">
                  <User className="w-5 h-5" />
                  <span className="text-sm">
                    {user.user_metadata?.name || user.email}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 rounded-lg px-4 py-2 bg-red-600 text-white font-medium hover:bg-red-700 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <Link
                to="/sign-up"
                className="rounded-lg px-4 py-2 bg-white text-black font-medium hover:bg-gray-200 transition"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
// Update your App component routes in App.tsx
const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navigation />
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
            <Route 
              path="/face-detection" 
              element={
                <ProtectedRoute>
                  <FaceDetectionApp />
                </ProtectedRoute>
              } 
            />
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
            {/* Add Review Routes */}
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
              path="conversation-history"
              element={
                <ProtectedRoute>
                  <ConversationHistoryPage/>
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
};
export default App;