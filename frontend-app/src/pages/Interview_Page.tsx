import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, MicOff, PhoneOff, Video, VideoOff, Settings, MoreVertical } from 'lucide-react';
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from '@/utils/SupabaseClient';
import { toast } from 'sonner';

interface LocationState {
  sessionId: string;
  serverUrl: string;
  hasResume: boolean;
  hasJobDescription: boolean;
}

const InterviewPage: React.FC = () => {
  // State
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState("Connecting to interview session...");
  const [isConnected, setIsConnected] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(true);

  // Navigation & Router
  const navigate = useNavigate();
  const location = useLocation();
  const sessionData = location.state as LocationState;

  // Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const websocketRef = useRef<WebSocket | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null); // For self-view

  // 1. Session Validation
  useEffect(() => {
    if (!sessionData?.sessionId) {
      navigate('/');
      return;
    }
  }, [sessionData, navigate]);

  const { sessionId, serverUrl } = sessionData || {};

  // 2. Initialize User Video Feed (Visual Only)
  useEffect(() => {
    const startVideo = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera for self-view:", err);
        setCameraEnabled(false);
      }
    };
    startVideo();

    return () => {
      // Cleanup video tracks on unmount
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // 3. WebSocket Connection Logic
  useEffect(() => {
    if (!sessionId || !serverUrl) return;

    connectWebSocket();

    return () => {
      disconnectWebSocket();
    };
  }, [sessionId, serverUrl]);

  const connectWebSocket = async () => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;

      if (!accessToken) {
        setStatus("Authentication failed: No token found");
        return;
      }

      const wsUrl = serverUrl.replace('http://', 'ws://').replace('https://', 'wss://');
      const ws = new WebSocket(`${wsUrl}/interview/${sessionId}`);
      websocketRef.current = ws;

      let authenticated = false;

      ws.onopen = () => {
        console.log('WebSocket connected, authenticating...');
        setStatus("Authenticating...");
        ws.send(JSON.stringify({ type: 'auth', token: accessToken }));
      };

      ws.onmessage = async (event) => {
        if (typeof event.data === 'string') {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'auth_success') {
              console.log('Authentication successful');
              authenticated = true;
              setIsAuthenticated(true);
              setIsConnected(true);
              setStatus("Ready");
            } else if (data.type === 'auth_failed') {
              setStatus("Authentication failed - Please refresh");
              ws.close();
            } else if (data.type === "Session_Complete") {
              ws.close();
              endSession();
            }
          } catch (e) {
            console.error('Error parsing message:', e);
          }
        } else if (event.data instanceof Blob) {
          if (authenticated) {
            await playAudio(event.data);
          }
        }
      };

      ws.onclose = (event) => {
        setIsConnected(false);
        setIsAuthenticated(false);
        if (event.code === 4401 || event.code === 4403) {
          setStatus("Authentication failed");
        } else {
          setStatus("Reconnecting...");
          setTimeout(() => {
            if (websocketRef.current?.readyState === WebSocket.CLOSED) {
              connectWebSocket();
            }
          }, 3000);
        }
      };
    } catch (error) {
      console.error('WebSocket connection failed:', error);
      setStatus("Failed to connect");
    }
  };

  const disconnectWebSocket = () => {
    if (websocketRef.current) {
      websocketRef.current.close();
      websocketRef.current = null;
    }
    setIsConnected(false);
    setIsAuthenticated(false);
  };

  // 4. Audio Processing Logic
  useEffect(() => {
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    return () => {
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.code === 'Space' && !event.repeat && !isPlaying && isAuthenticated) {
      event.preventDefault();
      if (!isRecording) startRecording();
      else stopRecording();
    }
  }, [isRecording, isPlaying, isAuthenticated]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const startRecording = async () => {
    if (!websocketRef.current || websocketRef.current.readyState !== WebSocket.OPEN || !isAuthenticated) {
      toast.error("Connection lost. Please wait.");
      return;
    }

    try {
      // Audio stream for recording (separate from visual video stream)
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 44100,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        }
      });

      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm;codecs=opus' });
        const arrayBuffer = await audioBlob.arrayBuffer();
        if (websocketRef.current?.readyState === WebSocket.OPEN) {
          websocketRef.current.send(arrayBuffer);
        }
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setStatus("Listening...");
    } catch (error) {
      console.error('Microphone error:', error);
      toast.error("Could not access microphone");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setStatus("Processing answer...");
    }
  };

  const playAudio = async (audioBlob: Blob) => {
    try {
      setIsPlaying(true);
      setStatus("Interviewer is speaking...");
      
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      }

      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      currentAudioRef.current = audio;

      audio.onended = () => {
        setIsPlaying(false);
        setStatus("Ready");
        URL.revokeObjectURL(audioUrl);
        currentAudioRef.current = null;
      };

      audio.onerror = () => {
        setIsPlaying(false);
        setStatus("Ready");
      };

      await audio.play();
    } catch (error) {
      setIsPlaying(false);
      setStatus("Playback error");
    }
  };

  const endSession = () => {
    navigate("/review-detail", { state: { sessionId } });
  };

  const toggleMic = () => {
    if(isRecording) stopRecording();
    else startRecording();
  };

  if (!sessionData?.sessionId) return null;

  return (
    <div className="h-screen w-full bg-[#121212] text-white flex flex-col overflow-hidden font-sans">
      
      {/* --- Main Video Stage --- */}
      <div className="flex-1 relative flex items-center justify-center p-4 md:p-8">
        
        {/* Interviewer "Feed" */}
        <div className={`relative w-full max-w-5xl aspect-video bg-neutral-800 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 ${isPlaying ? 'ring-4 ring-blue-500/50 scale-[1.01]' : ''}`}>
          
          {/* Interviewer Image */}
          <img 
            src="/Interviewer_image.png" 
            alt="Interviewer" 
            className="w-full h-full object-cover object-center"
          />

          {/* Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent">
            {/* Status Pill */}
            <div className="absolute top-6 left-6 flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-xs font-medium text-white/90">{status}</span>
            </div>

            {/* Name Tag */}
            <div className="absolute bottom-6 left-6">
              <h2 className="text-xl font-semibold text-white tracking-wide">HR Manager</h2>
              <p className="text-white/60 text-sm">Talent Acquisition Team</p>
            </div>
          </div>

          {/* AI Audio Visualizer (Simulated) */}
          {isPlaying && (
             <div className="absolute bottom-6 right-6 flex items-end gap-1 h-8">
               {[...Array(5)].map((_, i) => (
                 <div key={i} className="w-1.5 bg-blue-400 animate-pulse rounded-t-full" style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 0.1}s` }} />
               ))}
             </div>
          )}
        </div>

        {/* User Self View (Picture in Picture) */}
        <div className={`absolute bottom-8 right-8 w-48 md:w-64 aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border-2 border-neutral-800 transition-all duration-300 ${isRecording ? 'border-red-500 shadow-red-500/20' : ''}`}>
          {cameraEnabled ? (
            <video 
              ref={videoRef} 
              autoPlay 
              muted 
              playsInline 
              className="w-full h-full object-cover transform scale-x-[-1]" // Mirror effect
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-neutral-800">
              <VideoOff className="w-8 h-8 text-neutral-500" />
            </div>
          )}
          <div className="absolute bottom-2 left-2 text-xs font-medium bg-black/50 px-2 py-0.5 rounded">You</div>
          
          {/* Mic Status Icon on Self View */}
          <div className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 backdrop-blur-sm">
             {isRecording ? <Mic className="w-3 h-3 text-red-500" /> : <MicOff className="w-3 h-3 text-red-500" />}
          </div>
        </div>
      </div>

      {/* --- Control Bar --- */}
      <div className="h-20 bg-neutral-900 border-t border-white/5 flex items-center justify-between px-6 md:px-10 z-50">
        
        {/* Left: Time / Settings */}
        <div className="flex items-center gap-4 text-white/50 text-sm font-medium w-1/3">
          <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <div className="h-4 w-[1px] bg-white/10"></div>
          <span className="truncate max-w-[150px]">{sessionId.slice(0, 8)}...</span>
        </div>

        {/* Center: Main Controls */}
        <div className="flex items-center justify-center gap-4 w-1/3">
            {/* Cam Toggle (Visual only for now) */}
            <button 
              onClick={() => setCameraEnabled(!cameraEnabled)}
              className={`p-3 rounded-full transition-all duration-200 ${cameraEnabled ? 'bg-neutral-800 hover:bg-neutral-700 text-white' : 'bg-red-500/10 text-red-500'}`}
            >
              {cameraEnabled ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
            </button>

            {/* Main Mic Button */}
            <button 
              onClick={toggleMic}
              disabled={isPlaying || !isConnected}
              className={`group relative p-4 rounded-full transition-all duration-300 flex items-center justify-center
                ${isRecording 
                  ? 'bg-red-600 hover:bg-red-700 text-white ring-4 ring-red-500/30' 
                  : isPlaying 
                    ? 'bg-neutral-800 cursor-not-allowed opacity-50' 
                    : 'bg-neutral-700 hover:bg-neutral-600 text-white'}`}
            >
               {isRecording ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
               
               {/* Spacebar Tooltip */}
               {!isRecording && !isPlaying && (
                 <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white text-black text-xs font-bold px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                   Press SPACE to talk
                 </span>
               )}
            </button>

            {/* End Call */}
            <button 
              onClick={endSession}
              className="p-3 rounded-full bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white transition-all duration-200"
              title="End Interview"
            >
              <PhoneOff className="w-6 h-6" />
            </button>
        </div>

        {/* Right: Secondary Actions */}
        <div className="flex items-center justify-end gap-3 w-1/3 text-white/70">
           {/* Visualizer when recording */}
           {isRecording && (
              <div className="flex items-center gap-1 h-6">
                <span className="text-xs font-medium text-red-400 mr-2 animate-pulse">Recording...</span>
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="w-1 bg-red-500 animate-[bounce_1s_infinite]" style={{ height: '60%', animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>
           )}
           <button className="p-2 hover:bg-white/10 rounded-full"><Settings className="w-5 h-5" /></button>
           <button className="p-2 hover:bg-white/10 rounded-full"><MoreVertical className="w-5 h-5" /></button>
        </div>
      </div>
    </div>
  );
};

export default InterviewPage;