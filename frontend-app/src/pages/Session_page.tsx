import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, MicOff, Trash2, Volume2, VolumeX, User, Calendar, Clock, Upload, FileText, X, Check } from 'lucide-react';
import { useNavigate } from "react-router-dom";
interface VoiceClientProps {
  serverUrl?: string;
}

const VoiceClient: React.FC<VoiceClientProps> = ({ 
  // serverUrl = "https://web-production-299fc.up.railway.app" 
  serverUrl = "http://localhost:8000"
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState("Initializing session...");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionStartTime] = useState(new Date());
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeUploaded, setResumeUploaded] = useState(false);
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [sessionStarted, setSessionStarted] = useState(false);
  const [isCreatingSession, setIsCreatingSession] = useState(true);
  const navigate = useNavigate()
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  // Generate a simple user ID (in real app, this would come from auth)
  const generateUserId = () => {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  // Create session on component mount
  useEffect(() => {
    createSession();
  }, []);

  const createSession = async () => {
    try {
      setIsCreatingSession(true);
      setStatus("Creating session...");

      const userId = generateUserId();
      const formData = new FormData();
      formData.append('user_id', userId);

      const response = await fetch(`${serverUrl}/create_session`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setSessionId(data.session_id);
        setStatus("Session created - Ready to setup interview");
      } else {
        setStatus(`Failed to create session: ${response.status}`);
      }
    } catch (error) {
      console.error('Error creating session:', error);
      setStatus("Error creating session");
    } finally {
      setIsCreatingSession(false);
    }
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

  // Keyboard event handlers
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.code === 'Space' && !event.repeat && !isRecording && !isPlaying && sessionStarted && sessionId) {
      event.preventDefault();
      startRecording();
    }
  }, [isRecording, isPlaying, sessionStarted, sessionId]);

  const handleKeyUp = useCallback((event: KeyboardEvent) => {
    if (event.code === 'Space' && isRecording && sessionStarted && sessionId) {
      event.preventDefault();
      stopRecording();
    }
  }, [isRecording, sessionStarted, sessionId]);

  // Add keyboard listeners
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  const startRecording = async () => {
    if (!sessionId) return;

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

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { 
          type: 'audio/webm;codecs=opus' 
        });
        sendAudioToServer(audioBlob);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setStatus("Recording... (Release SPACE to send)");

    } catch (error) {
      console.error('Error accessing microphone:', error);
      setStatus(`Microphone error: ${error}`);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setStatus("Processing audio...");
    }
  };

  const sendAudioToServer = async (audioBlob: Blob) => {
    if (!sessionId) return;

    try {
      setStatus("Sending audio to server...");

      const formData = new FormData();
      formData.append('audio', audioBlob, 'audio.webm');
      formData.append('session_id', sessionId);

      const response = await fetch(`${serverUrl}/process_audio`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const responseAudio = await response.blob();
        playAudio(responseAudio);
      } else {
        setStatus(`Server error: ${response.status}`);
        setTimeout(() => setStatus("Ready - Press and hold SPACE to talk"), 3000);
      }
    } catch (error) {
      console.error('Error sending audio:', error);
      setStatus(`Network error: ${error}`);
      setTimeout(() => setStatus("Ready - Press and hold SPACE to talk"), 3000);
    }
  };

  const playAudio = async (audioBlob: Blob) => {
    try {
      setIsPlaying(true);
      setStatus("Playing response...");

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
        setStatus("Ready - Press and hold SPACE to talk");
        URL.revokeObjectURL(audioUrl);
        currentAudioRef.current = null;
      };

      audio.onerror = () => {
        setIsPlaying(false);
        setStatus("Error playing audio");
        URL.revokeObjectURL(audioUrl);
        currentAudioRef.current = null;
        setTimeout(() => setStatus("Ready - Press and hold SPACE to talk"), 3000);
      };

      await audio.play();

    } catch (error) {
      console.error('Error playing audio:', error);
      setIsPlaying(false);
      setStatus("Audio playback error");
      setTimeout(() => setStatus("Ready - Press and hold SPACE to talk"), 3000);
    }
  };

  const deleteSession = async () => {
    if (!sessionId) return;

    try {
      setStatus("Deleting session...");

      const response = await fetch(`${serverUrl}/delete_session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ session_id: sessionId }),
      });

      if (response.ok) {
        setStatus("Session deleted successfully");
        setTimeout(() => setStatus("Ready - Press and hold SPACE to talk"), 2000);
      } else {
        setStatus(`Failed to delete session: ${response.status}`);
        setTimeout(() => setStatus("Ready - Press and hold SPACE to talk"), 3000);
      }
    } catch (error) {
      console.error('Error deleting session:', error);
      setStatus("Error deleting session");
      setTimeout(() => setStatus("Ready - Press and hold SPACE to talk"), 3000);
    }
  };

  const stopCurrentAudio = () => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
      setIsPlaying(false);
      setStatus("Ready - Press and hold SPACE to talk");
    }
  };

  const handleResumeUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setResumeFile(file);
      uploadResume(file);
    } else if (file) {
      setStatus("Please select a PDF file");
      setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
    }
  };

  const uploadResume = async (file: File) => {
    if (!sessionId) return;

    try {
      setIsUploadingResume(true);
      setStatus("Uploading resume...");

      const formData = new FormData();
      formData.append('session_id', sessionId);
      formData.append('resume', file);

      const response = await fetch(`${serverUrl}/upload_resume`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        setResumeUploaded(true);
        setStatus("Resume uploaded successfully!");
        setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
      } else {
        setStatus(`Resume upload failed: ${response.status}`);
        setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
      }
    } catch (error) {
      console.error('Error uploading resume:', error);
      setStatus("Resume upload error");
      setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
    } finally {
      setIsUploadingResume(false);
    }
  };

  const uploadJobDescription = async (description: string) => {
    if (!sessionId || !description.trim()) return;

    try {
      setStatus("Uploading job description...");

      const formData = new FormData();
      formData.append('session_id', sessionId);
      formData.append('job_desc', description.trim());

      const response = await fetch(`${serverUrl}/upload_desc`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        setStatus("Job description uploaded successfully!");
        setTimeout(() => setStatus("Session created - Ready to setup interview"), 2000);
      } else {
        setStatus(`Job description upload failed: ${response.status}`);
        setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
      }
    } catch (error) {
      console.error('Error uploading job description:', error);
      setStatus("Job description upload error");
      setTimeout(() => setStatus("Session created - Ready to setup interview"), 3000);
    }
  };

  const removeResume = () => {
    setResumeFile(null);
    setResumeUploaded(false);
    setStatus("Resume removed");
    setTimeout(() => setStatus("Session created - Ready to setup interview"), 2000);
  };

  const startInterview = async () => {
    if (!sessionId) return;

    try {
      setStatus("Starting interview session...");
      
      // Upload job description if provided
      if (jobDescription.trim()) {
        await uploadJobDescription(jobDescription);
      }

      setSessionStarted(true);
      setStatus("Interview started - Press and hold SPACE to talk");
    } catch (error) {
      console.error('Error starting session:', error);
      setStatus("Error starting session");
      setTimeout(() => setStatus("Ready to start interview"), 3000);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };
  const endsession = async ()=>{
    if (!sessionId) return;
        const formdata = new FormData();
        formdata.append('session_id',sessionId);
        
        const res = await fetch(`${serverUrl}/end_session`, {
          method: 'POST',
          
          body: formdata,
        });
        if (!res.ok) throw new Error("Failed to process session");

        const result = await res.json(); // backend returns processed result

        // navigate and pass result to the result page
        navigate("/session_result", { state: { result } });

  }
  

  // Show loading screen while creating session
  if (isCreatingSession || !sessionId) {
    return (
      <div className="relative min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-60"
             style={{backgroundImage: 'url("/Interviewer_image.png")'}} />
        <div className="absolute inset-0 bg-black opacity-40" />
        
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 max-w-md w-full border border-white/20 shadow-2xl text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span className="text-white text-xl font-bold">Creating Session</span>
            </div>
            <p className="text-white/80 text-sm">{status}</p>
          </div>
        </div>
      </div>
    );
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

      {!sessionStarted ? (
        // Pre-Interview Setup
        <div className="relative z-10 min-h-screen flex flex-col">
          {/* Header */}
          <div className="p-6">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 max-w-4xl mx-auto border border-white/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-white">AI Interview Session</h1>
                    <p className="text-blue-200">Interactive Voice Interview Platform</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-2 text-white mb-1">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">{formatDate(sessionStartTime)}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-white">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">Started: {formatTime(sessionStartTime)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Resume Upload Section */}
          <div className="px-6 mb-6">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 max-w-4xl mx-auto border border-white/20">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-blue-300" />
                    <span className="text-white font-medium">Resume</span>
                  </div>
                  {resumeFile && (
                    <div className="flex items-center space-x-2 bg-white/20 rounded-lg px-3 py-1">
                      {resumeUploaded ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                      )}
                      <span className="text-white text-sm">{resumeFile.name}</span>
                      <button
                        onClick={removeResume}
                        disabled={isUploadingResume}
                        className="text-red-400 hover:text-red-300 disabled:opacity-50"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                
                {!resumeFile && (
                  <label className="flex items-center space-x-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg cursor-pointer transition-colors">
                    <Upload className="w-4 h-4" />
                    <span>Upload Resume PDF</span>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handleResumeUpload}
                      className="hidden"
                      disabled={isUploadingResume}
                    />
                  </label>
                )}
              </div>
              
              {!resumeFile && (
                <p className="text-white/70 text-sm">
                  Upload your resume to get personalized interview questions based on your experience
                </p>
              )}
            </div>
          </div>

          {/* Job Description Section */}
          <div className="px-6 mb-6">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 max-w-4xl mx-auto border border-white/20">
              <div className="flex items-center space-x-2 mb-4">
                <FileText className="w-5 h-5 text-green-300" />
                <span className="text-white font-medium">Job Description</span>
                <span className="text-white/60 text-sm">(Optional)</span>
              </div>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here to get role-specific interview questions..."
                className="w-full h-32 bg-white/20 border border-white/30 rounded-lg px-4 py-3 text-white placeholder-white/60 focus:outline-none focus:border-blue-400 focus:bg-white/25 transition-colors resize-none"
                disabled={isUploadingResume}
              />
              <p className="text-white/70 text-sm mt-2">
                Adding a job description helps the AI ask more targeted questions relevant to the role
              </p>
            </div>
          </div>

          {/* Start Interview Section */}
          <div className="flex-1 flex items-center justify-center px-6 pb-6">
            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 max-w-md w-full border border-white/20 shadow-2xl text-center">
              <h2 className="text-white text-xl font-bold mb-4">Ready to Start?</h2>
              <p className="text-white/80 text-sm mb-6">
                {resumeFile ? "Resume uploaded" : "No resume uploaded"} • 
                {jobDescription.trim() ? " Job description added" : " No job description"}
              </p>
              
              {status.includes("Starting") || status.includes("Uploading") ? (
                <div className="flex items-center justify-center space-x-3 py-3">
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-white font-medium">{status}</span>
                </div>
              ) : (
                <button
                  onClick={startInterview}
                  disabled={isUploadingResume}
                  className="w-full py-4 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed text-white rounded-xl font-bold text-lg transition-all transform hover:scale-105 disabled:hover:scale-100"
                >
                  Start Interview Session
                </button>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="p-6">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 max-w-4xl mx-auto border border-white/20">
              <div className="flex items-center justify-between text-white/70 text-sm">
                <span>Session ID: {sessionId}</span>
                <span>Server: {serverUrl.includes('localhost') ? 'Local Development' : 'Production'}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Active Interview Session
        <div className="relative z-10 min-h-screen">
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
                      : 'bg-blue-500/20 border-2 border-blue-400'
                }`}>
                  {isRecording ? (
                    <Mic className="w-6 h-6 text-white" />
                  ) : isPlaying ? (
                    <Volume2 className="w-6 h-6 text-white animate-bounce" />
                  ) : (
                    <MicOff className="w-6 h-6 text-blue-400" />
                  )}
                </div>
              </div>
              
              <div className="bg-black/30 rounded-lg p-3 mb-4">
                <p className="text-white text-sm font-medium">{status}</p>
              </div>

              {/* Instructions */}
              <div className="space-y-2 text-white/80 text-sm">
                <p className="flex items-center justify-center space-x-2">
                  <kbd className="px-2 py-1 bg-white/20 rounded text-xs font-mono">SPACE</kbd>
                  <span>Hold to record</span>
                </p>
              </div>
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
                onClick={endsession}
                className='w-full flex items-center justify-center space-x-2 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-xl transition-colors font-medium text-sm'
              >
                 <span>End Session</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Recording Indicator */}
      {isRecording && sessionStarted && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
          <div className="bg-red-500 text-white px-8 py-4 rounded-2xl shadow-2xl border-2 border-red-300">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-white rounded-full animate-ping"></div>
              <span className="font-bold text-lg">Recording in Progress</span>
            </div>
          </div>
        </div>
      )}

      {/* Processing Indicator */}
      {(status.includes("Processing") || status.includes("Sending")) && !isRecording && !isPlaying && sessionStarted && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
          <div className="bg-blue-500 text-white px-8 py-4 rounded-2xl shadow-2xl border-2 border-blue-300">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span className="font-bold text-lg">Processing...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceClient;