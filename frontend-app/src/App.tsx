// App.tsx
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Dashboard from './pages/Dashboard';
import VoiceClient from './pages/VoiceClient';
// import FaceDetectionApp from './pages/Face_Detection';
// import WebSocketChat from './pages/WebSocketChat';
import Login from './components/AuthComponents';
import SessionSetup from './pages/Session_page';
import InterviewPage from './pages/Interview_Page';
import SessionResultPage from './pages/Review_page';
import ReviewHistoryPage from './pages/ReviewHistoryPage';
import ReviewDetailPage from './pages/ReviewDetailPage';
import ProtectedRoute from './components/ProtectedRoute';
import PaymentPage from './pages/PaymentPage';
import ConversationHistoryPage from './pages/ConversationHistoryPage';
import { 
  Mic, 
  Home, 
  LogOut, 
  History, 
  Crown, 
  ChevronDown, 
  Sparkles, 
  LayoutDashboard 
} from 'lucide-react';

// --- Enhanced Navigation Component ---
const Navigation: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Don't show navigation on the interview page
  if (location.pathname === '/interview') {
    return null;
  }

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const NavItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => {
    const isActive = location.pathname === to;
    return (
      <Link
        to={to}
        className={`relative flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 group
          ${isActive 
            ? 'bg-blue-50 text-blue-700 font-semibold' 
            : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
          }`}
      >
        <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-blue-500'}`} />
        <span className="text-sm">{label}</span>
        {isActive && (
          <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-blue-600 rounded-full"></div>
        )}
      </Link>
    );
  };

  return (
    <nav className="fixed top-6 left-1/2 transform -translate-x-1/2 w-[90%] max-w-5xl z-50">
      {/* Glass Container */}
      <div className="bg-red/70 backdrop-blur-xl border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl px-6 py-3">
        <div className="flex justify-between items-center">
          
          {/* Logo Section */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg text-slate-900 tracking-tight leading-none group-hover:text-blue-700 transition-colors">
                CareerPrep
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-500">
                AI Powered
              </span>
            </div>
          </Link>

          {/* Center Navigation Links */}
          {user && (
            <div className="hidden md:flex items-center space-x-1 bg-slate-100/50 p-1 rounded-xl border border-white/20">
              <NavItem to="/" icon={LayoutDashboard} label="Dashboard" />
              <NavItem to="/voice-chat" icon={Mic} label="Interview" />
              <NavItem to="/reviews" icon={History} label="Reviews" />
              <NavItem to="/payment" icon={Crown} label="Pricing" />
            </div>
          )}

          {/* Right Section - User Profile */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div 
                className="relative"
                onMouseEnter={() => setIsProfileOpen(true)}
                onMouseLeave={() => setIsProfileOpen(false)}
              >
                <button className="flex items-center space-x-2 bg-white/50 hover:bg-white rounded-full pl-1 pr-3 py-1 border border-transparent hover:border-blue-100 transition-all duration-200">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-blue-400 flex items-center justify-center shadow-sm text-white text-xs font-bold">
                    {user.user_metadata?.name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                  </div>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                <div 
                  className={`absolute right-0 top-full mt-2 w-48 bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/50 overflow-hidden transition-all duration-200 origin-top-right
                    ${isProfileOpen ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'}`}
                >
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Signed in as</p>
                    <p className="text-sm font-semibold text-slate-900 truncate">{user.email}</p>
                  </div>
                  <div className="p-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/sign-up"
                  className="text-slate-600 hover:text-slate-900 font-medium text-sm transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/sign-up"
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl shadow-lg shadow-slate-900/10 transition-all hover:-translate-y-0.5"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        {/* Background matches Dashboard's WavyBackground base colors */}
        <div className="min-h-screen bg-[#F0F9FF]"> 
          <Navigation />
          <main className=""> {/* Added padding-top to account for fixed navbar */}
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