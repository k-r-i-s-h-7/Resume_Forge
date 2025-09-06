import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, CameraOff, AlertTriangle, CheckCircle } from 'lucide-react';
// import interviewer from '/';
// Define types for face detection
interface Detection {
  bbox: [number, number, number, number]; // [x, y, width, height]
  score: number;
}

const FaceDetectionApp: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);
  const modelRef = useRef<any>(null);
  const lastDetectionTimeRef = useRef<number>(Date.now());
  const warningTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const [isStreaming, setIsStreaming] = useState(false);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [facesDetected, setFacesDetected] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Load TensorFlow.js face detection model
  const loadModel = useCallback(async () => {
    try {
      setError(null);
      console.log('Loading face detection model...');
      
      // Dynamically import TensorFlow.js
      const tf = await import('@tensorflow/tfjs');
      await tf.ready();
      
      // Load BlazeFace model (lightweight face detection)
      const blazeface = await import('@tensorflow-models/blazeface');
      const model = await blazeface.load();
      
      modelRef.current = model;
      setIsModelLoaded(true);
      console.log('Model loaded successfully!');
    } catch (err) {
      console.error('Error loading model:', err);
      setError('Failed to load face detection model. Please refresh and try again.');
    }
  }, []);

  // Start camera stream
  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsStreaming(true);
        lastDetectionTimeRef.current = Date.now();
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Failed to access camera. Please grant camera permissions and try again.');
    }
  }, []);

  // Stop camera stream
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    if (warningTimeoutRef.current) {
      clearTimeout(warningTimeoutRef.current);
    }
    setIsStreaming(false);
    setShowWarning(false);
    setCountdown(0);
  }, []);

  // Detect faces in video frame
  const detectFaces = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !modelRef.current || !isStreaming) {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx || video.readyState !== 4) {
      animationRef.current = requestAnimationFrame(detectFaces);
      return;
    }

    // Set canvas dimensions to match video display size
    const rect = video.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    try {
      // Predict faces
      const predictions = await modelRef.current.estimateFaces(video, false);
      
      const currentTime = Date.now();
      const facesFound = predictions.length;
      setFacesDetected(facesFound);

      console.log(`Detected ${facesFound} faces`); // Debug log

      if (facesFound > 0) {
        // Reset warning state when faces are detected
        lastDetectionTimeRef.current = currentTime;
        setShowWarning(false);
        setCountdown(0);
        if (warningTimeoutRef.current) {
          clearTimeout(warningTimeoutRef.current);
        }

        // Calculate scale factors to map from video coordinates to canvas coordinates
        const scaleX = canvas.width / video.videoWidth;
        const scaleY = canvas.height / video.videoHeight;

        // Draw bounding boxes
        predictions.forEach((prediction: any, index: number) => {
          console.log(`Face ${index}:`, prediction); // Debug log
          
          const start = prediction.topLeft;
          const end = prediction.bottomRight;
          
          // Scale coordinates
          const x = start[0] * scaleX;
          const y = start[1] * scaleY;
          const width = (end[0] - start[0]) * scaleX;
          const height = (end[1] - start[1]) * scaleY;

          // Draw rectangle
          ctx.strokeStyle = '#00FF00';
          ctx.lineWidth = 3;
          ctx.strokeRect(x, y, width, height);

          // Draw label background
          ctx.fillStyle = '#00FF00';
          ctx.fillRect(x, y - 25, 60, 25);
          
          // Draw label text
          ctx.fillStyle = '#000000';
          ctx.font = 'bold 16px Arial';
          ctx.fillText('Face', x + 5, y - 8);
        });
      } else {
        // No faces detected - show warning
        const timeSinceLastDetection = currentTime - lastDetectionTimeRef.current;
        
        if (timeSinceLastDetection >= 1000 && !showWarning) { // 1 second delay
          setShowWarning(true);
          
          // Start countdown
          const startCountdown = () => {
            let timeLeft = 10;
            setCountdown(timeLeft);
            
            const countdownInterval = setInterval(() => {
              timeLeft -= 1;
              setCountdown(timeLeft);
              
              if (timeLeft <= 0) {
                clearInterval(countdownInterval);
                // Here you could trigger disqualification logic
                console.log('User disqualified due to no face detection!');
              }
            }, 1000);

            warningTimeoutRef.current = setTimeout(() => {
              clearInterval(countdownInterval);
            }, 10000);
          };

          startCountdown();
        }

        // Draw warning text
        ctx.fillStyle = '#FF0000';
        ctx.font = 'bold 28px Arial';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.strokeText('Face Not Found', 30, 60);
        ctx.fillText('Face Not Found', 30, 60);
        
        ctx.font = 'bold 20px Arial';
        ctx.strokeText("If you don't return in 10 seconds,", 30, 100);
        ctx.fillText("If you don't return in 10 seconds,", 30, 100);
        ctx.strokeText("you will be disqualified!", 30, 130);
        ctx.fillText("you will be disqualified!", 30, 130);
        
        if (countdown > 0) {
          ctx.font = 'bold 48px Arial';
          ctx.fillStyle = '#FF0000';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 3;
          ctx.strokeText(`${countdown}`, canvas.width - 100, 80);
          ctx.fillText(`${countdown}`, canvas.width - 100, 80);
        }
      }

    } catch (err) {
      console.error('Face detection error:', err);
      setError(`Face detection error: ${err}`);
    }

    // Continue detection loop
    animationRef.current = requestAnimationFrame(detectFaces);
  }, [isStreaming, showWarning, countdown]);

  // Initialize model on component mount
  useEffect(() => {
    loadModel();
    
    return () => {
      stopCamera();
    };
  }, [loadModel, stopCamera]);

  // Start detection when video is ready
  useEffect(() => {
    if (isStreaming && isModelLoaded && videoRef.current) {
      const video = videoRef.current;
      
      const onLoadedData = () => {
        detectFaces();
      };
      
      video.addEventListener('loadeddata', onLoadedData);
      
      return () => {
        video.removeEventListener('loadeddata', onLoadedData);
      };
    }
  }, [isStreaming, isModelLoaded, detectFaces]);

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-900 p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">Face Detection System</h1>
          <p className="text-gray-400">Real-time face detection with warnings</p>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className={`w-5 h-5 ${isModelLoaded ? 'text-green-500' : 'text-gray-500'}`} />
              <span className="text-white">Model Status</span>
            </div>
            <p className={`text-sm ${isModelLoaded ? 'text-green-400' : 'text-gray-400'}`}>
              {isModelLoaded ? 'Loaded' : 'Loading...'}
            </p>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Camera className={`w-5 h-5 ${isStreaming ? 'text-blue-500' : 'text-gray-500'}`} />
              <span className="text-white">Camera Status</span>
            </div>
            <p className={`text-sm ${isStreaming ? 'text-blue-400' : 'text-gray-400'}`}>
              {isStreaming ? 'Active' : 'Inactive'}
            </p>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <span className="text-white">Faces Detected</span>
            </div>
            <p className={`text-2xl font-bold ${facesDetected > 0 ? 'text-green-400' : 'text-red-400'}`}>
              {facesDetected}
            </p>
          </div>
        </div>

        {/* Warning Alert */}
        {showWarning && (
          <div className="bg-red-600 border border-red-700 rounded-lg p-4 mb-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-white" />
              <span className="text-white font-semibold">Warning: No Face Detected!</span>
              {countdown > 0 && (
                <span className="ml-auto text-white font-bold text-xl">{countdown}s</span>
              )}
            </div>
            <p className="text-red-100 text-sm mt-1">
              Please return to view within {countdown} seconds to avoid disqualification.
            </p>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-800 border border-red-700 rounded-lg p-4 mb-4">
            <p className="text-red-200">{error}</p>
          </div>
        )}

        {/* Video Display */}
        <div className="relative bg-black rounded-lg overflow-hidden shadow-2xl">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-auto max-h-[600px]"
            style={{ display: isStreaming ? 'block' : 'none' }}
          />
          <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 w-full h-full"
            style={{ display: isStreaming ? 'block' : 'none' }}
          />
          
          {/* Overlay Controls */}
          <div className="absolute top-4 right-4 flex space-x-2">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              facesDetected > 0 
                ? 'bg-green-500 text-white' 
                : 'bg-red-500 text-white'
            }`}>
              {facesDetected} Face{facesDetected !== 1 ? 's' : ''}
            </div>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex justify-center space-x-4 mt-6">
          {!isStreaming ? (
            <button
              onClick={startCamera}
              disabled={!isModelLoaded}
              className="flex items-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
            >
              <Camera className="w-5 h-5" />
              <span>Start Camera</span>
            </button>
          ) : (
            <button
              onClick={stopCamera}
              className="flex items-center space-x-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
            >
              <CameraOff className="w-5 h-5" />
              <span>Stop Camera</span>
            </button>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-3">Instructions:</h3>
          <ul className="text-gray-300 space-y-2">
            <li>• Click "Start Camera" to begin face detection</li>
            <li>• Keep your face visible in the camera frame</li>
            <li>• Green boxes will appear around detected faces</li>
            <li>• If no face is detected for 1+ seconds, a warning will appear</li>
            <li>• You have 10 seconds to return to view before disqualification</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FaceDetectionApp;