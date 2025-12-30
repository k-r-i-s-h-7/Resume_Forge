import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { Mic, MicOff, Trash2, Volume2, VolumeX, ArrowLeft, Signal, Loader2 } from 'lucide-react';
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from '@/utils/SupabaseClient';
import ReactiveAudioVisualizer from '@/components/AudioVisualiser';

// --- Configuration ---
const VIDEO_PATHS = {
  IDLE: "/Listening-better.mp4",        
  LISTENING: "/Listening.mp4", 
  PROCESSING: "/Listening-better.mp4", 
  SPEAKING: "/Speaking.mp4"   
};

// Match this to your Python config.SAMPLE_RATE
const SAMPLE_RATE = 24000; 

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
  
  // --- Audio Context & Analysis ---
  const [audioAnalyser, setAudioAnalyser] = useState<AnalyserNode | null>(null);

  // --- Navigation ---
  const navigate = useNavigate();
  const location = useLocation();
  const sessionData = location.state as LocationState;

  // --- Refs for Logic ---
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const websocketRef = useRef<WebSocket | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // --- Refs for Audio Streaming ---
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextPlayTimeRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(false); // Ref for sync access inside loops
  const playbackCheckFrameRef = useRef<number | null>(null);

  const { sessionId, serverUrl, hasResume } = sessionData || {};

  // --- Redirect Protection ---
  useEffect(() => {
    if (!sessionData?.sessionId) {
      navigate('/');
    }
  }, [sessionData, navigate]);

  // --- Audio Context Initialization ---
  useEffect(() => {
    // Initialize AudioContext immediately but suspended
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioContextRef.current = new AudioContextClass({ sampleRate: SAMPLE_RATE });
    
    return () => {
      stopPlaybackLoop();
      audioContextRef.current?.close();
    };
  }, []);

  // --- Video Source Logic ---
  const currentVideoSrc = useMemo(() => {
    if (isPlaying) return VIDEO_PATHS.SPEAKING;
    if (isRecording) return VIDEO_PATHS.LISTENING;
    if (status.toLowerCase().includes("processing")) return VIDEO_PATHS.PROCESSING;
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
      ws.binaryType = 'arraybuffer'; // Crucial for receiving PCM chunks

      let authenticated = false;

      ws.onopen = () => {
        setStatus("Authenticating...");
        ws.send(JSON.stringify({ type: 'auth', token: accessToken }));
      };

      ws.onmessage = async (event) => {
        // 1. Handle Text Messages (Auth, Control)
        if (typeof event.data === 'string') {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'auth_success') {
              authenticated = true;
              setIsAuthenticated(true);
              setIsConnected(true);
              setStatus("Connected - Press SPACE to start/stop recording");
            } else if (data.type === 'auth_failed') {
              setStatus("Authentication failed");
              ws.close();
            }
          } catch (e) {
            console.error('Error parsing JSON:', e);
          }
        } 
        // 2. Handle Binary Messages (PCM Audio Stream)
        else if (event.data instanceof ArrayBuffer && authenticated) {
           handleAudioStream(event.data);
        }
        else if (event.data instanceof Blob && authenticated) {
            // Fallback if backend sends Blob instead of ArrayBuffer
            const buffer = await event.data.arrayBuffer();
            handleAudioStream(buffer);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        setIsAuthenticated(false);
        setStatus("Disconnected - Reconnecting...");
        setTimeout(() => {
            if (!websocketRef.current || websocketRef.current.readyState === WebSocket.CLOSED) {
                connectWebSocket();
            }
        }, 3000);
      };
    } catch (error) {
      console.error(error);
      setStatus("Failed to connect");
    }
  };

  const disconnectWebSocket = () => {
    if (websocketRef.current) {
      websocketRef.current.close();
      websocketRef.current = null;
    }
  };

  // --- PCM Audio Streaming Logic ---

  const convertInt16ToFloat32 = (buffer: ArrayBuffer): Float32Array => {
    const int16Data = new Int16Array(buffer);
    const float32Data = new Float32Array(int16Data.length);
    // Standard PCM 16-bit conversion: divide by 32768
    for (let i = 0; i < int16Data.length; i++) {
      float32Data[i] = int16Data[i] / 32768.0;
    }
    return float32Data;
  };

  const handleAudioStream = async (arrayBuffer: ArrayBuffer) => {
    if (!audioContextRef.current) return;
    const ctx = audioContextRef.current;

    // Ensure context is running (browsers suspend it until interaction)
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    // 1. Convert PCM to Float32
    const float32Data = convertInt16ToFloat32(arrayBuffer);

    // 2. Create Audio Buffer
    const audioBuffer = ctx.createBuffer(1, float32Data.length, SAMPLE_RATE);
    audioBuffer.copyToChannel(float32Data, 0);

    // 3. Create Source Node
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;

    // 4. Setup Analyser (if not already set)
    let analyser = audioAnalyser;
    if (!analyser) {
        analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        setAudioAnalyser(analyser);
    }
    
    // 5. Connect Graph: Source -> Analyser -> Speaker
    source.connect(analyser);
    analyser.connect(ctx.destination);

    // 6. Schedule Playback
    // Ensure we schedule it right after the previous chunk finishes
    const scheduleTime = Math.max(ctx.currentTime, nextPlayTimeRef.current);
    source.start(scheduleTime);

    // Update next available play time
    nextPlayTimeRef.current = scheduleTime + audioBuffer.duration;

    // 7. Update State
    if (!isPlayingRef.current) {
        isPlayingRef.current = true;
        setIsPlaying(true);
        setStatus("AI is speaking...");
        startPlaybackLoop();
    }
  };

  // Polls the AudioContext to see if we are still playing audio
  const startPlaybackLoop = () => {
    if (playbackCheckFrameRef.current) cancelAnimationFrame(playbackCheckFrameRef.current);

    const checkPlayback = () => {
      if (!audioContextRef.current) return;

      // If current time implies we have passed the scheduled audio duration
      if (audioContextRef.current.currentTime >= nextPlayTimeRef.current) {
        isPlayingRef.current = false;
        setIsPlaying(false);
        setStatus("Ready - Press SPACE to start/stop recording");
        // We stopped speaking, reset visualizer but keep connection open
      } else {
        playbackCheckFrameRef.current = requestAnimationFrame(checkPlayback);
      }
    };

    playbackCheckFrameRef.current = requestAnimationFrame(checkPlayback);
  };

  const stopPlaybackLoop = () => {
    if (playbackCheckFrameRef.current) {
      cancelAnimationFrame(playbackCheckFrameRef.current);
      playbackCheckFrameRef.current = null;
    }
  };

  const stopAudioPlayback = () => {
    if (audioContextRef.current) {
      // Suspend essentially pauses/stops the audio immediately
      audioContextRef.current.suspend();
      // Reset timestamps so new audio starts fresh
      nextPlayTimeRef.current = 0;
    }
    stopPlaybackLoop();
    isPlayingRef.current = false;
    setIsPlaying(false);
    setStatus("Ready");
  };

  // --- Recording Logic ---
  
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.code === 'Space' && !event.repeat && isAuthenticated) {
      // If AI is speaking, Space stops it
      if (isPlayingRef.current) {
        event.preventDefault();
        stopAudioPlayback();
        return;
      }
      
      // Otherwise, Space toggles recording
      event.preventDefault();
      if (!isRecording) startRecording();
      else stopRecording();
    }
  }, [isRecording, isAuthenticated]); // Removed isPlaying from deps to rely on ref

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const startRecording = async () => {
    if (!websocketRef.current || websocketRef.current.readyState !== WebSocket.OPEN) return;

    // Ensure audio context is reset for recording
    stopAudioPlayback();
    if(audioContextRef.current?.state === 'suspended') await audioContextRef.current.resume();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { sampleRate: 24000, channelCount: 1, echoCancellation: true, noiseSuppression: true }
      });

      const ctx = audioContextRef.current!;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      setAudioAnalyser(analyser);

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
      console.error(error);
      setStatus("Microphone access denied");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setStatus("Processing response...");
      // Visualizer will be taken over by AI audio stream shortly
    }
  };

  const deleteSession = async () => {
    try {
      setStatus("Deleting session...");
      const { data: sessionData } = await supabase.auth.getSession();
      const response = await fetch(`${serverUrl}/delete_session`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json', 
            'Authorization': `Bearer ${sessionData.session?.access_token}` 
        },
        body: JSON.stringify({ session_id: sessionId }),
      });

      if (response.ok) navigate('/');
    } catch (e) {
      setStatus("Error deleting session");
    }
  };

  const getStatusColor = () => {
    if (isRecording) return 'border-red-400 text-red-600 bg-red-50';
    if (isPlaying) return 'border-green-400 text-green-600 bg-green-50';
    if (isAuthenticated) return 'border-blue-400 text-blue-600 bg-blue-50';
    return 'border-slate-300 text-slate-500 bg-slate-50';
  };

  if (!sessionData?.sessionId) return null;

  return (
    <div className="relative min-h-screen bg-slate-100 overflow-hidden font-sans">
      
      {/* Background Mesh */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-blue-200/40 blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-100/60 blur-[100px]" />
      </div>

      <div className="relative z-10 flex flex-col h-screen">
        {/* Header */}
        <header className="px-6 py-4 flex items-center justify-between bg-white/70 backdrop-blur-xl border-b border-white/50 shadow-sm z-20">
          <div className="flex items-center space-x-4">
            <button onClick={() => navigate('/')} className="flex items-center justify-center w-10 h-10 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 text-slate-600 shadow-sm">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-800">Technical Interview</h1>
              <div className="flex items-center space-x-2 text-xs text-slate-500">
                <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{sessionId}</span>
                {hasResume && <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">Resume Active</span>}
              </div>
            </div>
          </div>
          <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full border text-sm font-medium ${isConnected ? 'bg-green-50 text-green-700 border-green-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
             <Signal className="w-4 h-4" />
             <span>{isConnected ? 'Live' : 'Connecting...'}</span>
          </div>
        </header>

        {/* Video Stage */}
        <main className="flex-1 flex items-center justify-center p-6 relative">
          <div className="relative w-full max-w-6xl aspect-video max-h-[75vh] rounded-3xl overflow-hidden shadow-2xl ring-1 ring-slate-900/10 bg-black">
            <video
              key={currentVideoSrc}
              ref={videoRef}
              src={currentVideoSrc}
              autoPlay loop muted playsInline
              className="w-full h-full object-cover transition-opacity duration-300"
            />
            {/* Visualizer Overlay */}
            <ReactiveAudioVisualizer
              analyser={audioAnalyser}
              isPlaying={isPlaying}
              isRecording={isRecording}
            />
          </div>
        </main>
      </div>

      {/* Controls */}
      <div className="fixed bottom-8 right-8 z-30 w-80">
        <div className="bg-white/80 backdrop-blur-xl border border-white/60 shadow-2xl rounded-3xl p-6">
          <div className="flex justify-center mb-6">
            <div className={`relative w-20 h-20 rounded-full flex items-center justify-center border-4 transition-all duration-500 ${getStatusColor()}`}>
              {(isRecording || isPlaying) && <div className={`absolute inset-0 rounded-full animate-ping opacity-20 ${isRecording ? 'bg-red-500' : 'bg-green-500'}`} />}
              {isRecording ? <Mic className="w-8 h-8" /> : isPlaying ? <Volume2 className="w-8 h-8 animate-pulse" /> : status.includes("Processing") ? <Loader2 className="w-8 h-8 animate-spin text-blue-500" /> : <MicOff className="w-8 h-8 text-slate-400" />}
            </div>
          </div>

          <div className="text-center mb-6">
             <div className="font-medium text-slate-700 mb-1">{status}</div>
             {!isRecording && !isPlaying && <div className="text-xs text-slate-400">PRESS SPACE TO SPEAK</div>}
          </div>

          <div className="space-y-2.5">
            {isPlaying && (
              <button onClick={stopAudioPlayback} className="w-full py-3 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-xl font-semibold text-sm flex items-center justify-center gap-2">
                <VolumeX className="w-4 h-4" /> Stop Audio
              </button>
            )}
            <button onClick={() => navigate("/review-detail", { state: { sessionId } })} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm shadow-lg shadow-blue-200">
              End Session
            </button>
            <button onClick={deleteSession} disabled={isRecording || isPlaying} className="w-full py-3 bg-white hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-xl font-medium text-sm flex items-center justify-center gap-2">
              <Trash2 className="w-4 h-4" /> Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewPage;