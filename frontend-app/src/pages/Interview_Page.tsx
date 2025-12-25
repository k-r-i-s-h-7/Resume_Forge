import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, MicOff, Trash2, Volume2, VolumeX, ArrowLeft, MoreVertical, Signal } from 'lucide-react';
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from '@/utils/SupabaseClient';

interface LocationState {
  sessionId: string;
  serverUrl: string;
  hasResume: boolean;
  hasJobDescription: boolean;
}

const InterviewPage: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState("Connecting to interview session...");
  const [isConnected, setIsConnected] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  
  // Get session data from navigation state
  const sessionData = location.state as LocationState;
  
  // Redirect if no session data
  useEffect(() => {
    if (!sessionData?.sessionId) {
      navigate('/');
      return;
    }
  }, [sessionData, navigate]);

  const { sessionId, serverUrl, hasResume, hasJobDescription } = sessionData || {};

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const websocketRef = useRef<WebSocket | null>(null);

  // Initialize WebSocket connection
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
        
        // Send authentication as first message
        ws.send(JSON.stringify({
          type: 'auth',
          token: accessToken
        }));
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
              setStatus("Connected - Press SPACE to start/stop recording");
            } else if (data.type === 'auth_failed') {
              console.error('Authentication failed');
              setStatus("Authentication failed - Please refresh the page");
              ws.close();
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
        console.log('WebSocket disconnected:', event.code, event.reason);
        setIsConnected(false);
        setIsAuthenticated(false);
        
        if (event.code === 4401 || event.code === 4403) {
          setStatus("Authentication failed - Please refresh the page");
        } else {
          setStatus("Disconnected - Attempting to reconnect...");
          setTimeout(() => {
            if (websocketRef.current?.readyState === WebSocket.CLOSED) {
              connectWebSocket();
            }
          }, 3000);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setStatus("Connection error");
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

  // Initialize audio context
  useEffect(() => {
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.code === 'Space' && !event.repeat && !isPlaying && isAuthenticated) {
      event.preventDefault();
      
      if (!isRecording) {
        startRecording();
      } else {
        stopRecording();
      }
    }
  }, [isRecording, isPlaying, isAuthenticated]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  const startRecording = async () => {
    if (!websocketRef.current || websocketRef.current.readyState !== WebSocket.OPEN || !isAuthenticated) {
      setStatus("Not authenticated or connected to server");
      return;
    }

    try {
      setStatus("Requesting microphone access...");
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 44100,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        } 
      });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { 
          type: 'audio/webm;codecs=opus' 
        });
        
        const arrayBuffer = await audioBlob.arrayBuffer();
        if (websocketRef.current && websocketRef.current.readyState === WebSocket.OPEN && isAuthenticated) {
          websocketRef.current.send(arrayBuffer);
        }
        
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setStatus("Recording... (Press SPACE to stop)");

    } catch (error) {
      console.error('Error accessing microphone:', error);
      setStatus(`Microphone error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setStatus("Processing audio...");
    }
  };

  const playAudio = async (audioBlob: Blob) => {
    try {
      setIsPlaying(true);
      setStatus("AI is speaking...");

      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      }

      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      currentAudioRef.current = audio;

      audio.onended = () => {
        setIsPlaying(false);
        setStatus("Ready - Press SPACE to start/stop recording");
        URL.revokeObjectURL(audioUrl);
        currentAudioRef.current = null;
      };

      audio.onerror = () => {
        setIsPlaying(false);
        setStatus("Error playing audio");
        URL.revokeObjectURL(audioUrl);
        currentAudioRef.current = null;
        setTimeout(() => setStatus("Ready - Press SPACE to start/stop recording"), 3000);
      };

      await audio.play();

    } catch (error) {
      console.error('Error playing audio:', error);
      setIsPlaying(false);
      setStatus("Audio playback error");
      setTimeout(() => setStatus("Ready - Press SPACE to start/stop recording"), 3000);
    }
  };

  const deleteSession = async () => {
    try {
      setStatus("Deleting session...");
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      const response = await fetch(`${serverUrl}/delete_session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ session_id: sessionId }),
      });
      
      if (response.ok) {
        setStatus("Session deleted successfully");
        setTimeout(() => {
          navigate('/');
        }, 2000);
      } else {
        setStatus(`Failed to delete session: ${response.status}`);
        setTimeout(() => setStatus("Ready - Press SPACE to start/stop recording"), 3000);
      }
    } catch (error) {
      console.error('Error deleting session:', error);
      setStatus("Error deleting session");
      setTimeout(() => setStatus("Ready - Press SPACE to start/stop recording"), 3000);
    }
  };

  const stopCurrentAudio = () => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
      setIsPlaying(false);
      setStatus("Ready - Press SPACE to start/stop recording");
    }
  };

  const endSession = () => {
    navigate("/session_result", { state: { sessionId } });
  };

  const goBack = () => {
    navigate('/');
  };

  if (!sessionData?.sessionId) {
    return null; 
  }

  // --- Theme Helpers ---
  const getStatusColor = () => {
    if (isRecording) return 'border-red-400 text-red-600 bg-red-50';
    if (isPlaying) return 'border-green-400 text-green-600 bg-green-50';
    if (isAuthenticated) return 'border-blue-400 text-blue-600 bg-blue-50';
    return 'border-slate-300 text-slate-500 bg-slate-50';
  };

  return (
    <div className="relative min-h-screen bg-slate-50 overflow-hidden font-sans">
      
      {/* Decorative Background Mesh */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-blue-200/40 blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-100/60 blur-[100px]" />
      </div>

      {/* Main Content Layout */}
      <div className="relative z-10 flex flex-col h-screen">
        
        {/* Header - Glassmorphism Light */}
        <header className="px-6 py-4 flex items-center justify-between bg-white/70 backdrop-blur-xl border-b border-white/50 shadow-sm z-20">
          <div className="flex items-center space-x-4">
            <button
              onClick={goBack}
              className="flex items-center justify-center w-10 h-10 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 text-slate-600 transition-all shadow-sm"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-800 tracking-tight">Technical Interview</h1>
              <div className="flex items-center space-x-2 text-xs text-slate-500">
                <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{sessionId}</span>
                {hasResume && <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">Resume Active</span>}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
             <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${
                  isAuthenticated 
                    ? 'bg-green-50 text-green-700 border-green-200' 
                    : isConnected
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-red-50 text-red-700 border-red-200'
                }`}>
                <Signal className="w-4 h-4" />
                <span>{isAuthenticated ? 'Live' : isConnected ? 'Connecting...' : 'Offline'}</span>
             </div>
          </div>
        </header>

        {/* Main Body - Interviewer Visualization */}
        <main className="flex-1 flex items-center justify-center p-6 relative">
          
          {/* Interviewer Image Container */}
          <div className="relative w-full max-w-5xl aspect-video max-h-[70vh] rounded-3xl overflow-hidden shadow-2xl ring-1 ring-slate-900/5 bg-white">
            {/* The Image */}
            <div 
              className="absolute inset-0 bg-cover bg-center bg-no-repeat transform transition-transform duration-[20s] hover:scale-105"
              style={{
                backgroundImage: 'url("/Interviewer_image.png")',
              }}
            />
            
            {/* Clean Light Gradients - Blends image into frame without dark overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-white/20 via-transparent to-white/10" />
            
            {/* Optional: Breathing animation for AI presence */}
            {isPlaying && (
              <div className="absolute inset-0 pointer-events-none border-[6px] border-blue-400/30 rounded-3xl animate-pulse" />
            )}
            
            {/* Audio Visualization Bars (Decorative) */}
            {(isPlaying || isRecording) && (
               <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 flex items-end space-x-1 h-12">
                 {[...Array(8)].map((_, i) => (
                   <div 
                      key={i} 
                      className={`w-2 bg-white/90 rounded-full transition-all duration-150 ease-in-out ${
                        isRecording ? 'bg-red-500/80' : 'bg-blue-500/80'
                      }`}
                      style={{
                        height: `${Math.random() * 100}%`,
                        animation: `bounce 0.5s infinite ${i * 0.1}s`
                      }}
                   />
                 ))}
               </div>
            )}
          </div>
        </main>
      </div>

      {/* Control Box - Bottom Right Floating Glass */}
      <div className="fixed bottom-8 right-8 z-30 w-80">
        <div className="bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.06)] rounded-3xl p-6 transition-all duration-300">
          
          {/* Status Indicator Circle */}
          <div className="flex justify-center mb-6">
            <div className={`relative w-20 h-20 rounded-full flex items-center justify-center border-4 transition-all duration-500 ${getStatusColor()}`}>
               {/* Pulse Rings */}
               {isRecording && <div className="absolute inset-0 rounded-full animate-ping bg-red-400/20" />}
               {isPlaying && <div className="absolute inset-0 rounded-full animate-ping bg-green-400/20" />}
               
               {isRecording ? (
                 <Mic className="w-8 h-8" />
               ) : isPlaying ? (
                 <Volume2 className="w-8 h-8 animate-pulse" />
               ) : (
                 <MicOff className="w-8 h-8 text-slate-400" />
               )}
            </div>
          </div>

          {/* Text Status */}
          <div className="text-center mb-6">
            <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium ${
              status.includes("Recording") ? "bg-red-50 text-red-700" :
              status.includes("AI is speaking") ? "bg-green-50 text-green-700" :
              "bg-slate-100 text-slate-600"
            }`}>
              {status.includes("Processing") && <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"/>}
              <span>{status}</span>
            </div>
            
            {!isRecording && !isPlaying && isAuthenticated && (
              <p className="mt-3 text-xs text-slate-400 font-medium tracking-wide">
                PRESS <kbd className="font-mono bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded text-[10px] mx-1">SPACE</kbd> TO SPEAK
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5">
            {isPlaying && (
              <button
                onClick={stopCurrentAudio}
                className="w-full py-3 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center space-x-2"
              >
                <VolumeX className="w-4 h-4" />
                <span>Stop Audio</span>
              </button>
            )}

            <button
              onClick={endSession}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm shadow-lg shadow-blue-200 transition-all transform active:scale-95"
            >
              End Session
            </button>

            <button
              onClick={deleteSession}
              disabled={isRecording || isPlaying}
              className="w-full py-3 bg-white hover:bg-red-50 text-slate-400 hover:text-red-500 border border-transparent hover:border-red-100 rounded-xl font-medium text-sm transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              <span>Cancel & Delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewPage;