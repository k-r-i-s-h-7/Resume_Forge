import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, MicOff, Trash2, Volume2, VolumeX, ArrowLeft } from 'lucide-react';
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
          // Handle text messages (authentication responses)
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
          // Only process audio if we're authenticated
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
          // Attempt to reconnect after a delay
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

  // Keyboard event handlers - changed to toggle mode
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.code === 'Space' && !event.repeat && !isPlaying && isAuthenticated) {
      event.preventDefault();
      
      if (!isRecording) {
        // Start recording if not already recording
        startRecording();
      } else {
        // Stop recording if currently recording
        stopRecording();
      }
    }
  }, [isRecording, isPlaying, isAuthenticated]);

  // Add keyboard listeners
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
        
        // Convert blob to array buffer and send via WebSocket
        const arrayBuffer = await audioBlob.arrayBuffer();
        if (websocketRef.current && websocketRef.current.readyState === WebSocket.OPEN && isAuthenticated) {
          websocketRef.current.send(arrayBuffer);
        }
        
        // Stop all tracks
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

      // Stop any currently playing audio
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
    return null; // Will redirect in useEffect
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
      {/* Background Image Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-60"
        style={{backgroundImage: 'url("/Interviewer_image.png")'}}
      />
      
      {/* Dark overlay for better contrast */}
      <div className="absolute inset-0 bg-black opacity-40" />

      <div className="relative z-10 min-h-screen">
        {/* Header - Session Info */}
        <div className="fixed top-6 left-6 right-6 z-20">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 max-w-4xl mx-auto border border-white/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={goBack}
                  className="flex items-center justify-center w-10 h-10 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-white" />
                </button>
                <div>
                  <h1 className="text-xl font-bold text-white">Interview in Progress</h1>
                  <p className="text-blue-200 text-sm">Session ID: {sessionId}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                  isAuthenticated 
                    ? 'bg-green-500/20 text-green-300 border border-green-500/30' 
                    : isConnected
                    ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                    : 'bg-red-500/20 text-red-300 border border-red-500/30'
                }`}>
                  {isAuthenticated ? 'Connected' : isConnected ? 'Connecting...' : 'Disconnected'}
                </div>
                <div className="text-white/70 text-sm">
                  {hasResume ? '📄 Resume' : ''} {hasJobDescription ? '📋 Job Desc' : ''}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recording Interface - Bottom Right */}
        <div className="fixed bottom-6 right-6 bg-white/10 backdrop-blur-md rounded-3xl p-6 w-80 border border-white/20 shadow-2xl">
          
          {/* Status Display */}
          <div className="text-center mb-6">
            <div className="mb-4">
              <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center transition-all duration-300 ${
                isRecording 
                  ? 'bg-red-500 shadow-lg shadow-red-500/50 animate-pulse' 
                  : isPlaying 
                    ? 'bg-green-500 shadow-lg shadow-green-500/50' 
                    : isAuthenticated
                      ? 'bg-blue-500/20 border-2 border-blue-400'
                      : isConnected
                      ? 'bg-yellow-500/20 border-2 border-yellow-400'
                      : 'bg-gray-500/20 border-2 border-gray-400'
              }`}>
                {isRecording ? (
                  <Mic className="w-6 h-6 text-white" />
                ) : isPlaying ? (
                  <Volume2 className="w-6 h-6 text-white animate-bounce" />
                ) : isAuthenticated ? (
                  <MicOff className="w-6 h-6 text-blue-400" />
                ) : (
                  <MicOff className="w-6 h-6 text-gray-400" />
                )}
              </div>
            </div>
            
            {/* All status indicators now inside the control panel */}
            <div className={`rounded-lg p-3 mb-4 ${
              status.includes("Processing") || status.includes("Authenticating") || status.includes("Connecting")
                ? 'bg-blue-500/20 border border-blue-500/30'
                : status.includes("AI is speaking")
                ? 'bg-green-500/20 border border-green-500/30'
                : status.includes("Disconnected") || status.includes("Failed") || status.includes("Error") || status.includes("Recording")
                ? 'bg-red-500/20 border border-red-500/30'
                : 'bg-black/30'
            }`}>
              <div className="flex items-center justify-center space-x-2">
                {(status.includes("Processing") || status.includes("Authenticating") || status.includes("Connecting")) && (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                )}
                {status.includes("AI is speaking") && (
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-ping"></div>
                )}
                {status.includes("Recording") && (
                  <div className="w-2 h-2 bg-red-400 rounded-full animate-ping"></div>
                )}
                {(status.includes("Disconnected") || status.includes("Failed") || status.includes("Error")) && (
                  <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                )}
                <p className="text-white text-sm font-medium">{status}</p>
              </div>
            </div>

            {/* Instructions */}
            {isAuthenticated && !isRecording && !isPlaying && !status.includes("Processing") && (
              <div className="space-y-2 text-white/80 text-sm">
                <p className="flex items-center justify-center space-x-2">
                  <kbd className="px-2 py-1 bg-white/20 rounded text-xs font-mono">SPACE</kbd>
                  <span>Press to start/stop recording</span>
                </p>
              </div>
            )}
          </div>

          {/* Control Buttons */}
          <div className="space-y-3">
            {isPlaying && (
              <button
                onClick={stopCurrentAudio}
                className="w-full flex items-center justify-center space-x-2 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-colors font-medium text-sm"
              >
                <VolumeX className="w-4 h-4" />
                <span>Stop Audio</span>
              </button>
            )}

            <button
              onClick={deleteSession}
              disabled={isRecording || isPlaying}
              className="w-full flex items-center justify-center space-x-2 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-xl transition-colors font-medium text-sm"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Session</span>
            </button>

            <button
              onClick={endSession}
              className="w-full flex items-center justify-center space-x-2 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-xl transition-colors font-medium text-sm"
            >
              <span>End Session</span>
            </button>
          </div>
        </div>
      </div>

      {/* REMOVED ALL MIDDLE SCREEN OVERLAYS - No floating indicators anymore */}
    </div>
  );
};

export default InterviewPage;