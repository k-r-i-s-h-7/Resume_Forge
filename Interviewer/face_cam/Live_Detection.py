import cv2
import numpy as np
from huggingface_hub import hf_hub_download
from ultralytics import YOLO
import supervision as sv
from PIL import Image
import time

class LiveFaceDetector:
    def __init__(self):
        print("Downloading YOLOv8 face detection model...")
        # Download model
        model_path = hf_hub_download(
            repo_id="arnabdhar/YOLOv8-Face-Detection", 
            filename="model.pt"
        )
        
        # Load model
        print("Loading model...")
        self.model = YOLO(model_path)
        
        # Initialize video capture
        self.cap = cv2.VideoCapture(0)  # 0 for default webcam
        
        # Check if camera opened successfully
        if not self.cap.isOpened():
            raise Exception("Error: Could not open video capture device")
        
        # Set camera resolution (optional)
        self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
        self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
        
        # Initialize supervision annotators
        self.box_annotator = sv.BoxAnnotator()
        self.label_annotator = sv.LabelAnnotator()
        
        print("Face detector initialized successfully!")
    
    def detect_faces(self, frame):
        """
        Detect faces in a single frame
        Returns: (annotated_frame, face_count, detections)
        """
        # Run inference
        results = self.model(frame, verbose=False)
        
        # Convert to supervision detections
        detections = sv.Detections.from_ultralytics(results[0])
        
        # Create labels
        labels = [f"Face {i+1}: {confidence:.2f}" 
                 for i, confidence in enumerate(detections.confidence)]
        
        # Annotate frame
        annotated_frame = self.box_annotator.annotate(
            scene=frame.copy(), 
            detections=detections
        )
        annotated_frame = self.label_annotator.annotate(
            scene=annotated_frame, 
            detections=detections, 
            labels=labels
        )
        
        return annotated_frame, len(detections), detections
    
    def run_live_detection(self, show_confidence=True, save_video=False):
        """
        Run live face detection
        """
        print("Starting live face detection...")
        print("Press 'q' to quit, 's' to save current frame")
        
        # Video writer setup (if saving)
        if save_video:
            fourcc = cv2.VideoWriter_fourcc(*'XVID')
            out = cv2.VideoWriter('face_detection_output.avi', fourcc, 20.0, (640, 480))
        
        frame_count = 0
        fps_start_time = time.time()
        
        while True:
            success, frame = self.cap.read()
            if not success:
                break
            
            self.frame_count += 1
            
            # Detect faces
            annotated_frame, face_count, detections = self.detect_faces(frame)
            self.current_face_count = face_count
            
            # Calculate FPS
            if self.frame_count % 30 == 0:
                fps_end_time = time.time()
                self.fps = 30 / (fps_end_time - fps_start_time)
                fps_start_time = fps_end_time
            
            # Add status text to frame
            status_text = f"Faces: {face_count} | FPS: {self.fps:.1f}"
            cv2.putText(annotated_frame, status_text, (10, 30), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
            
            # Add detection status
            detection_status = "FACE DETECTED" if face_count > 0 else "NO FACE"
            status_color = (0, 255, 0) if face_count > 0 else (0, 0, 255)
            
            cv2.putText(annotated_frame, detection_status, (10, 60), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.8, status_color, 2)
            
            # Convert frame to JPEG
            ret, buffer = cv2.imencode('.jpg', annotated_frame)
            frame = buffer.tobytes()
            
            # Yield frame for web streaming
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')
    
    def get_status(self):
        """Get current detection status"""
        return {
            'face_count': self.current_face_count,
            'face_detected': self.current_face_count > 0,
            'fps': round(self.fps, 1),
            'frame_count': self.frame_count,
            'detection_active': self.detection_active
        }
    
    def toggle_detection(self):
        """Toggle detection on/off"""
        self.detection_active = not self.detection_active
        return self.detection_active
    
    def save_current_frame(self):
        """Save current frame"""
        success, frame = self.cap.read()
        if success:
            filename = f"face_detection_frame_{int(time.time())}.jpg"
            cv2.imwrite(filename, frame)
            return filename
        return None
    
    def __del__(self):
        """Cleanup when object is destroyed"""
        if hasattr(self, 'cap') and self.cap.isOpened():
            self.cap.release()

# Flask web application
app = Flask(__name__)
detector = None

# HTML template as string (to avoid external file dependency)
HTML_TEMPLATE = '''
<!DOCTYPE html>
<html>
<head>
    <title>Live Face Detection</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f0f0f0;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background-color: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .video-container {
            text-align: center;
            margin-bottom: 20px;
        }
        .video-stream {
            border: 2px solid #333;
            border-radius: 10px;
            max-width: 100%;
        }
        .status-panel {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background-color: #f8f9fa;
            padding: 15px;
            border-radius: 5px;
            margin-bottom: 20px;
        }
        .status-item {
            text-align: center;
        }
        .status-value {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .status-label {
            font-size: 14px;
            color: #666;
        }
        .face-detected {
            color: #28a745;
        }
        .no-face {
            color: #dc3545;
        }
        .controls {
            text-align: center;
        }
        .btn {
            background-color: #007bff;
            color: white;
            border: none;
            padding: 10px 20px;
            margin: 5px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
        }
        .btn:hover {
            background-color: #0056b3;
        }
        .btn-success {
            background-color: #28a745;
        }
        .btn-success:hover {
            background-color: #1e7e34;
        }
        .btn-danger {
            background-color: #dc3545;
        }
        .btn-danger:hover {
            background-color: #c82333;
        }
        h1 {
            text-align: center;
            color: #333;
            margin-bottom: 30px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔍 Live Face Detection</h1>
        
        <div class="video-container">
            <img src="{{ url_for('video_feed') }}" class="video-stream" alt="Video Stream">
        </div>
        
        <div class="status-panel">
            <div class="status-item">
                <div id="face-count" class="status-value">0</div>
                <div class="status-label">Faces Detected</div>
            </div>
            <div class="status-item">
                <div id="detection-status" class="status-value no-face">NO FACE</div>
                <div class="status-label">Status</div>
            </div>
            <div class="status-item">
                <div id="fps" class="status-value">0.0</div>
                <div class="status-label">FPS</div>
            </div>
            <div class="status-item">
                <div id="frame-count" class="status-value">0</div>
                <div class="status-label">Frames</div>
            </div>
        </div>
        
        <div class="controls">
            <button id="toggle-btn" class="btn btn-success" onclick="toggleDetection()">Pause Detection</button>
            <button class="btn" onclick="saveFrame()">Save Frame</button>
            <button class="btn btn-danger" onclick="window.close()">Close</button>
        </div>
    </div>

    <script>
        // Update status every 500ms
        setInterval(updateStatus, 500);
        
        function updateStatus() {
            fetch('/status')
                .then(response => response.json())
                .then(data => {
                    document.getElementById('face-count').textContent = data.face_count;
                    document.getElementById('fps').textContent = data.fps;
                    document.getElementById('frame-count').textContent = data.frame_count;
                    
                    const statusElement = document.getElementById('detection-status');
                    const toggleBtn = document.getElementById('toggle-btn');
                    
                    if (data.face_detected) {
                        statusElement.textContent = 'FACE DETECTED';
                        statusElement.className = 'status-value face-detected';
                    } else {
                        statusElement.textContent = 'NO FACE';
                        statusElement.className = 'status-value no-face';
                    }
                    
                    if (data.detection_active) {
                        toggleBtn.textContent = 'Pause Detection';
                        toggleBtn.className = 'btn btn-success';
                    } else {
                        toggleBtn.textContent = 'Resume Detection';
                        toggleBtn.className = 'btn btn-danger';
                    }
                });
        }
        
        function toggleDetection() {
            fetch('/toggle_detection', { method: 'POST' })
                .then(response => response.json())
                .then(data => {
                    console.log('Detection toggled:', data.detection_active);
                });
        }
        
        function saveFrame() {
            fetch('/save_frame', { method: 'POST' })
                .then(response => response.json())
                .then(data => {
                    if (data.filename) {
                        alert('Frame saved as: ' + data.filename);
                    } else {
                        alert('Failed to save frame');
                    }
                });
        }
    </script>
</body>
</html>
'''

@app.route('/')
def index():
    return HTML_TEMPLATE

@app.route('/video_feed')
def video_feed():
    return Response(detector.generate_frames(),
                   mimetype='multipart/x-mixed-replace; boundary=frame')

@app.route('/status')
def status():
    return jsonify(detector.get_status())

@app.route('/toggle_detection', methods=['POST'])
def toggle_detection():
    active = detector.toggle_detection()
    return jsonify({'detection_active': active})

@app.route('/save_frame', methods=['POST'])
def save_frame():
    filename = detector.save_current_frame()
    return jsonify({'filename': filename})

if __name__ == '__main__':
    try:
        print("Initializing face detector...")
        detector = WebFaceDetector()
        
        print("\n" + "="*50)
        print("🎥 LIVE FACE DETECTION WEB APP")
        print("="*50)
        print("✅ Detector initialized successfully!")
        print("🌐 Starting web server...")
        print("📱 Open your browser and go to: http://localhost:5000")
        print("🔴 Press Ctrl+C to stop the server")
        print("="*50 + "\n")
        
        # Start Flask app
        app.run(debug=False, host='0.0.0.0', port=5000, threaded=True)
        
    except Exception as e:
        print(f"Error: {e}")
        print("Make sure your webcam is connected and not being used by another application")