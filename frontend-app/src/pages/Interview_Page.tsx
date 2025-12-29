import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { Mic, MicOff, Trash2, Volume2, VolumeX, ArrowLeft, Signal, Video, Loader2 } from 'lucide-react';
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from '@/utils/SupabaseClient';
import ReactiveAudioVisualizer from '@/components/AudioVisualiser';
// --- Configuration ---
// Replace these paths with your actual video assets in the public folder
const VIDEO_PATHS = {
  IDLE: "/Listening-better.mp4",        // Interviewer blinking, looking at camera
  LISTENING: "/Listening.mp4", // Interviewer nodding, looking attentive (User Speaking)
  PROCESSING: "/Listening-better.mp4", // Interviewer looking thoughtful/taking notes (Processing)
  SPEAKING: "/Speaking.mp4"   // Interviewer moving lips (AI Speaking)
};

interface LocationState {
  sessionId: string;
  serverUrl: string;
  hasResume: boolean;
  hasJobDescription: boolean;
}


const InterviewPage: React.FC = () => {
  // --- Core State ---
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState("Connecting to interview session...");
  const [isConnected, setIsConnected] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [audioAnalyser, setAudioAnalyser] = useState<AnalyserNode | null>(null);
  // --- Navigation & Router ---
  const navigate = useNavigate();
  const location = useLocation();
  const sessionData = location.state as LocationState;

  // --- Refs ---
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const websocketRef = useRef<WebSocket | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const { sessionId, serverUrl, hasResume } = sessionData || {};

  // --- Redirect Protection ---
  useEffect(() => {
    if (!sessionData?.sessionId) {
      navigate('/');
    }
  }, [sessionData, navigate]);

  // --- Determine Video Source based on State ---
  const currentVideoSrc = useMemo(() => {
    // Priority 1: AI is Speaking
    if (isPlaying) return VIDEO_PATHS.SPEAKING;

    // Priority 2: User is Speaking (Recording)
    if (isRecording) return VIDEO_PATHS.LISTENING;

    // Priority 3: System is Processing (Not recording, not playing, but status implies work)
    if (status.toLowerCase().includes("processing") || status.toLowerCase().includes("requesting")) {
      return VIDEO_PATHS.PROCESSING;
    }

    // Priority 4: Default/Idle
    return VIDEO_PATHS.IDLE;
  }, [isPlaying, isRecording, status]);

  // --- WebSocket Connection ---
  useEffect(() => {
    if (!sessionId || !serverUrl) return;
    connectWebSocket();
    return () => disconnectWebSocket();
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
              authenticated = true;
              setIsAuthenticated(true);
              setIsConnected(true);
              setStatus("Connected - Press SPACE to start/stop recording");
            } else if (data.type === 'auth_failed') {
              setStatus("Authentication failed - Please refresh");
              ws.close();
            }
          } catch (e) {
            console.error('Error parsing message:', e);
          }
        } else if (event.data instanceof Blob) {
          if (authenticated) await playAudio(event.data);
        }
      };

      ws.onclose = (event) => {
        setIsConnected(false);
        setIsAuthenticated(false);
        if (event.code === 4401 || event.code === 4403) {
          setStatus("Authentication failed - Please refresh");
        } else {
          setStatus("Disconnected - Attempting to reconnect...");
          setTimeout(() => {
            if (websocketRef.current?.readyState === WebSocket.CLOSED) connectWebSocket();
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

  // --- Audio Logic ---
  useEffect(() => {
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    return () => {
      audioContextRef.current?.close();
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
      setStatus("Not authenticated or connected");
      return;
    }

    try {
      setStatus("Requesting microphone access...");
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { sampleRate: 44100, channelCount: 1, echoCancellation: true, noiseSuppression: true }
      });
      // setCurrentStream(stream);
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      setAudioAnalyser(analyser); // Use the same state as the AI audio
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm;codecs=opus' });
        const arrayBuffer = await audioBlob.arrayBuffer();
        if (websocketRef.current?.readyState === WebSocket.OPEN && isAuthenticated) {
          websocketRef.current.send(arrayBuffer);
        }
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setStatus("Recording... (Press SPACE to stop)");
    } catch (error) {
      setStatus(`Microphone error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setAudioAnalyser(null);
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
      }

      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);

      // --- NEW: Audio Graph Connection ---
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;

      // Create Analyser
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64; // Low detail is fine for visuals, high performance

      // Connect Source -> Analyser -> Destination (Speakers)
      const source = ctx.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      setAudioAnalyser(analyser); // <--- Pass this to component
      // -----------------------------------

      currentAudioRef.current = audio;

      audio.onended = () => {
        setIsPlaying(false);
        setStatus("Ready - Press SPACE to start/stop recording");
        URL.revokeObjectURL(audioUrl);
        currentAudioRef.current = null;
        setAudioAnalyser(null); // Cleanup
      };

      audio.onerror = () => {
        setIsPlaying(false);
        setStatus("Error playing audio");
        URL.revokeObjectURL(audioUrl);
      };

      await audio.play();
    } catch (error) {
      console.error(error);
      setIsPlaying(false);
      setStatus("Audio playback error");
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

  const deleteSession = async () => {
    try {
      setStatus("Deleting session...");
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      const response = await fetch(`${serverUrl}/delete_session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
        body: JSON.stringify({ session_id: sessionId }),
      });

      if (response.ok) {
        setStatus("Session deleted");
        setTimeout(() => navigate('/'), 2000);
      } else {
        setStatus("Failed to delete session");
      }
    } catch (error) {
      setStatus("Error deleting session");
    }
  };

  // --- UI Helpers ---
  const getStatusColor = () => {
    if (isRecording) return 'border-red-400 text-red-600 bg-red-50';
    if (isPlaying) return 'border-green-400 text-green-600 bg-green-50';
    if (isAuthenticated) return 'border-blue-400 text-blue-600 bg-blue-50';
    return 'border-slate-300 text-slate-500 bg-slate-50';
  };

  if (!sessionData?.sessionId) return null;

  return (
    <div className="relative min-h-screen bg-slate-100 overflow-hidden font-sans">

      {/* Background Mesh Gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-blue-200/40 blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-100/60 blur-[100px]" />
      </div>

      <div className="relative z-10 flex flex-col h-screen">

        {/* Header */}
        <header className="px-6 py-4 flex items-center justify-between bg-white/70 backdrop-blur-xl border-b border-white/50 shadow-sm z-20">
          <div className="flex items-center space-x-4">
            <button onClick={() => navigate('/')} className="flex items-center justify-center w-10 h-10 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 text-slate-600 shadow-sm" title="Back">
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
            <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${isAuthenticated ? 'bg-green-50 text-green-700 border-green-200' : isConnected ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-red-50 text-red-700 border-red-200'
              }`}>
              <Signal className="w-4 h-4" />
              <span>{isAuthenticated ? 'Live' : isConnected ? 'Connecting...' : 'Offline'}</span>
            </div>
          </div>
        </header>

        {/* Main Stage - Video Player */}
        <main className="flex-1 flex items-center justify-center p-6 relative">

          <div className="relative w-full max-w-6xl aspect-video max-h-[75vh] rounded-3xl overflow-hidden shadow-2xl ring-1 ring-slate-900/10 bg-black">

            {/* The Video Player */}
            <video
              key={currentVideoSrc} // Key forces React to re-mount/reload video when source changes
              ref={videoRef}
              src={currentVideoSrc}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover transition-opacity duration-300"
              style={{ opacity: 1 }} // Could handle cross-fade states here
            />

            {/* Cinematic Overlay - Clean Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10 pointer-events-none" />

            {/* Status Badge inside Video */}
            <div className="absolute top-6 left-6 flex items-center space-x-2">
              <div className="bg-black/40 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-medium border border-white/10 flex items-center gap-2">
                {isRecording ? (
                  <>
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    LISTENING TO YOU
                  </>
                ) : isPlaying ? (
                  <>
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    INTERVIEWER SPEAKING
                  </>
                ) : status.includes("Processing") ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin text-blue-400" />
                    PROCESSING
                  </>
                ) : (
                  <>
                    <div className="w-2 h-2 rounded-full bg-slate-400" />
                    IDLE
                  </>
                )}
              </div>
            </div>

            {/* Audio Visualization Bars (Overlay on Video) */}
            {/* Inside the main video container */}
            <ReactiveAudioVisualizer
              analyser={audioAnalyser}
              isPlaying={isPlaying}
              isRecording={isRecording}
            />
          </div>
        </main>
      </div>

      {/* Control Box - Floating */}
      <div className="fixed bottom-8 right-8 z-30 w-80">
        <div className="bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.06)] rounded-3xl p-6">

          {/* Status Circle */}
          <div className="flex justify-center mb-6">
            <div className={`relative w-20 h-20 rounded-full flex items-center justify-center border-4 transition-all duration-500 ${getStatusColor()}`}>
              {/* Rings */}
              {(isRecording || isPlaying) && <div className={`absolute inset-0 rounded-full animate-ping opacity-20 ${isRecording ? 'bg-red-500' : 'bg-green-500'}`} />}

              {isRecording ? (
                <Mic className="w-8 h-8" />
              ) : isPlaying ? (
                <Volume2 className="w-8 h-8 animate-pulse" />
              ) : status.includes("Processing") ? (
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              ) : (
                <MicOff className="w-8 h-8 text-slate-400" />
              )}
            </div>
          </div>

          {/* Text Status */}
          <div className="text-center mb-6">
            <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium ${isRecording ? "bg-red-50 text-red-700" :
              isPlaying ? "bg-green-50 text-green-700" :
                "bg-slate-100 text-slate-600"
              }`}>
              <span>{status}</span>
            </div>

            {!isRecording && !isPlaying && isAuthenticated && (
              <p className="mt-3 text-xs text-slate-400 font-medium tracking-wide">
                PRESS <kbd className="font-mono bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded text-[10px] mx-1">SPACE</kbd> TO SPEAK
              </p>
            )}
          </div>

          {/* Buttons */}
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
              onClick={() => navigate("/session_result", { state: { sessionId } })}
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