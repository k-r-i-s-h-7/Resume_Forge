// App.tsx
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navigation from "@/components/Navbar";

// ── Lazy-loaded routes ──────────────────────────────────────────────────────
// Each page is a separate chunk — users only download what they visit.
const Dashboard            = lazy(() => import('./pages/Dashboard'));
const Login                = lazy(() => import('./components/AuthComponents'));
const SessionSetup         = lazy(() => import('./pages/Session_page'));
const InterviewPage        = lazy(() => import('./pages/Interview_Page'));
const ReviewHistoryPage    = lazy(() => import('./pages/ReviewHistoryPage'));
const ReviewDetailPage     = lazy(() => import('./pages/ReviewDetailPage'));
const PaymentPage          = lazy(() => import('./pages/PaymentPage'));
const ConversationHistory  = lazy(() => import('./pages/ConversationHistoryPage'));
const ResumeAnalysis       = lazy(() => import('./pages/ResumePage'));
const PrivacyPolicy        = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService       = lazy(() => import('./pages/TermsOfService'));

// Minimal full-screen spinner shown while a chunk is downloading
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-[#F0F9FF]">
    <div className="w-10 h-10 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
  </div>
);
// ────────────────────────────────────────────────────────────────────────────



const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="h-screen bg-[#F0F9FF] overscroll-none overflow-y-auto">
          <Navigation />
          <main>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/sign-up" element={<Login />} />
                <Route path="/login" element={<Login />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/terms" element={<TermsOfService />} />

                {/* Protected Routes */}
                <Route path="/voice-chat" element={<ProtectedRoute><SessionSetup /></ProtectedRoute>} />
                <Route path="/interview" element={<ProtectedRoute><InterviewPage /></ProtectedRoute>} />
                <Route path="/payment" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
                <Route path="/reviews" element={<ProtectedRoute><ReviewHistoryPage /></ProtectedRoute>} />
                <Route path="/review-detail" element={<ProtectedRoute><ReviewDetailPage /></ProtectedRoute>} />
                <Route path="/conversation-history" element={<ProtectedRoute><ConversationHistory /></ProtectedRoute>} />
                <Route path="/resume-analysis" element={<ProtectedRoute><ResumeAnalysis /></ProtectedRoute>} />
              </Routes>
            </Suspense>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;