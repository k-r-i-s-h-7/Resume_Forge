import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, MicOff, Trash2, Volume2 } from 'lucide-react';

interface VoiceClientProps {
  serverUrl?: string;
}

const VoiceClient: React.FC<VoiceClientProps> = ({ 
  // serverUrl = "https://web-production-299fc.up.railway.app" 
  serverUrl = "http://localhost:8000"
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState("Ready - Press and hold SPACE to talk");
  const [sessionId] = useState("sess_1");
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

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
    if (event.code === 'Space' && !event.repeat && !isRecording && !isPlaying) {
      event.preventDefault();
      startRecording();
    }
  }, [isRecording, isPlaying]);

  const handleKeyUp = useCallback((event: KeyboardEvent) => {
    if (event.code === 'Space' && isRecording) {
      event.preventDefault();
      stopRecording();
    }
  }, [isRecording]);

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
    try {
      setStatus("Sending audio to server...");

      const formData = new FormData();
      formData.append('audio', audioBlob, 'audio.webm');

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
  // const Upload_resume
 return (
    <div className="relative min-h-screen bg-cover bg-center bg-no-repeat" style={{backgroundImage: 'url("/Interviewer_image.png")'}}>
      {/* UI Controls - Bottom Right */}
      <div className="fixed bottom-4 right-4 bg-white rounded-2xl shadow-2xl p-4 max-w-xs">
        {/* Instructions */}
        <div className="text-center mb-4">
          <p className="text-sm text-gray-700">
            Hold space to record
          </p>
        </div>

        {/* Delete Button */}
        <div className="flex justify-center">
          <button
            onClick={deleteSession}
            disabled={isRecording || isPlaying}
            className="flex items-center space-x-2 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Session</span>
          </button>
        </div>
      </div>

      {/* Recording Indicator - Bottom Right (above controls) */}
      {isRecording && (
        <div className="fixed bottom-24 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg">
          <span className="font-medium">Recording...</span>
        </div>
      )}
    </div>
  );
};
export default VoiceClient;