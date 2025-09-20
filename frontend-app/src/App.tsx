import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import VoiceClient from './pages/VoiceClient';
import FaceDetectionApp from './pages/Face_Detection';
import WebSocketChat from './pages/WebSocketChat';
import Login from "./components/AuthComponents";
import SessionStartPage from './pages/Session_page';
import SessionResultPage from './pages/Review_page';
// import React from 'react';
import { Link } from 'react-router-dom';
import { Mic, Camera, Home, MessageCircle } from 'lucide-react';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="bg-gray-800 shadow-lg">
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
              
              <Link 
                to="/voice-chat" 
                className="flex items-center space-x-2 text-white hover:text-gray-300 transition-colors"
              >
                <Mic className="w-5 h-5" />
                <span className="font-medium">Voice Chat</span>
              </Link>
              
              <Link 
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
              </Link>
            </div>
            <div className="flex items-center">
              <Link
                to="/sign-up"
                className="rounded-lg px-4 py-2 bg-white text-black font-medium hover:bg-gray-200 transition"
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </nav>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/voice-chat" element={<SessionStartPage/>} />
          <Route path="/websocket-chat" element={<WebSocketChat />} />
          <Route path="/face-detection" element={<FaceDetectionApp />} />
          <Route path="/interviewsession" element= {<VoiceClient />}/>
          <Route path="/session_result" element= {<SessionResultPage/>}/>
          <Route path="/sign-up" element={<Login />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;