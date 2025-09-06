import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import VoiceClient from './pages/VoiceClient';
import FaceDetectionApp from './pages/Face_Detection';
import WebSocketChat from './pages/WebSocketChat'; // Import the new component
import { Mic, Camera, Home, MessageCircle } from 'lucide-react';
// import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        {/* Navigation */}
        <nav className="bg-gray-800 shadow-lg">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex justify-between h-16">
              <div className="flex items-center space-x-8">
                <Link to="/" className="flex items-center space-x-2 text-white hover:text-gray-300 transition-colors">
                  <Home className="w-5 h-5" />
                  <span className="font-medium">Home</span>
                </Link>
                
                <Link to="/voice-chat" className="flex items-center space-x-2 text-white hover:text-gray-300 transition-colors">
                  <Mic className="w-5 h-5" />
                  <span className="font-medium">Voice Chat</span>
                </Link>
                
                <Link to="/websocket-chat" className="flex items-center space-x-2 text-white hover:text-gray-300 transition-colors">
                  <MessageCircle className="w-5 h-5" />
                  <span className="font-medium">WebSocket Chat</span>
                </Link>
                
                <Link to="/face-detection" className="flex items-center space-x-2 text-white hover:text-gray-300 transition-colors">
                  <Camera className="w-5 h-5" />
                  <span className="font-medium">Face Detection</span>
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Routes */}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/voice-chat" element={<VoiceClient />} />
          <Route path="/websocket-chat" element={<WebSocketChat />} />
          <Route path="/face-detection" element={<FaceDetectionApp />} />
        </Routes>
      </div>
    </Router>
  );
}

// Home Page Component
const HomePage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-5xl font-bold text-gray-800 mb-6">
          AI Application Suite
        </h1>
        <p className="text-xl text-gray-600 mb-12">
          Choose from our powerful AI-driven applications
        </p>
        
        <div className="grid md:grid-cols-3 gap-8">
          {/* Voice Chat Card */}
          <Link to="/voice-chat" className="group">
            <div className="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-300 group-hover:scale-105">
              <div className="flex justify-center mb-6">
                <div className="p-4 bg-blue-100 rounded-full group-hover:bg-blue-200 transition-colors">
                  <Mic className="w-12 h-12 text-blue-600" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Voice Chat Client</h2>
              <p className="text-gray-600 mb-6">
                Real-time voice communication with push-to-talk functionality. 
                Hold spacebar to record and send audio messages.
              </p>
              <div className="flex justify-center">
                <span className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg group-hover:bg-blue-700 transition-colors">
                  Get Started
                  <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          </Link>

          {/* WebSocket Chat Card */}
          <Link to="/websocket-chat" className="group">
            <div className="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-300 group-hover:scale-105">
              <div className="flex justify-center mb-6">
                <div className="p-4 bg-purple-100 rounded-full group-hover:bg-purple-200 transition-colors">
                  <MessageCircle className="w-12 h-12 text-purple-600" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">WebSocket Chat</h2>
              <p className="text-gray-600 mb-6">
                Real-time text-based chat with AI assistant. 
                Connect and communicate via WebSocket for instant responses.
              </p>
              <div className="flex justify-center">
                <span className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg group-hover:bg-purple-700 transition-colors">
                  Get Started
                  <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          </Link>

          {/* Face Detection Card */}
          <Link to="/face-detection" className="group">
            <div className="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-300 group-hover:scale-105">
              <div className="flex justify-center mb-6">
                <div className="p-4 bg-green-100 rounded-full group-hover:bg-green-200 transition-colors">
                  <Camera className="w-12 h-12 text-green-600" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Face Detection System</h2>
              <p className="text-gray-600 mb-6">
                Real-time face detection with warning system. 
                Monitors presence and alerts when face is not detected.
              </p>
              <div className="flex justify-center">
                <span className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg group-hover:bg-green-700 transition-colors">
                  Get Started
                  <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Features Section */}
        <div className="mt-16">
          <h3 className="text-2xl font-semibold text-gray-800 mb-8">Key Features</h3>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-blue-600 mb-3">
                <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Real-time Processing</h4>
              <p className="text-gray-600 text-sm">
                Instant audio and video processing with minimal latency
              </p>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-green-600 mb-3">
                <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">AI-Powered</h4>
              <p className="text-gray-600 text-sm">
                Advanced machine learning models for accurate detection
              </p>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-purple-600 mb-3">
                <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">WebSocket Communication</h4>
              <p className="text-gray-600 text-sm">
                Fast, reliable real-time communication channels
              </p>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-indigo-600 mb-3">
                <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                </svg>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">User Friendly</h4>
              <p className="text-gray-600 text-sm">
                Intuitive interfaces with clear visual feedback
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;