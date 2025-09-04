from huggingface_hub import hf_hub_download
from ultralytics import YOLO
from supervision import Detections
import cv2
import numpy as np
from IPython.display import display, Image as IPImage
import matplotlib.pyplot as plt

# download model
model_path = hf_hub_download(repo_id="arnabdhar/YOLOv8-Face-Detection", filename="model.pt")
# load model
model = YOLO(model_path)

# Initialize camera
cap = cv2.VideoCapture(0)  # 0 for default camera

while True:
    ret, frame = cap.read()
    if not ret:
        break
    
    # inference on frame
    output = model(frame)
    results = Detections.from_ultralytics(output[0])
    
    # Draw boundi ng boxes
    if len(results) > 0:
        for i in range(len(results.xyxy)):
            x1, y1, x2, y2 = results.xyxy[i].astype(int)
            cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
            cv2.putText(frame, 'Face', (x1, y1-10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)
        # Display frame
        

    
    else:
        cv2.putText(frame, "Face Not Found", (30, 50), cv2.FONT_HERSHEY_SIMPLEX, 
                    0.8, (0, 0, 255), 2)
        cv2.putText(frame, "If you don't return in 10 seconds,", (30, 80), 
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 255), 2)
        cv2.putText(frame, "you will be disqualified!", (30, 110), 
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 255), 2)
        
    cv2.imshow('Face Detection', frame)
    print(f"Faces detected: {len(results)}")
        
        # Break on 'q' key or ESC
    key = cv2.waitKey(1) & 0xFF
    if key == ord('q') or key == 27:  # 27 is ESC key
            break
    
# Cleanup
cap.release()
cv2.destroyAllWindows()