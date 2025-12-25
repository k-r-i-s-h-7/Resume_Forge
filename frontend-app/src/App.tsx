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
import Navigation from "@/components/Navbar"

// --- Enhanced Navigation Component ---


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