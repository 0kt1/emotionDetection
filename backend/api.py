from fastapi import FastAPI, WebSocket
import cv2
import numpy as np
import base64
import time
from tensorflow.keras.models import load_model

app = FastAPI()

# Load the emotion detection model
model = load_model("models/emotion_model.h5")
emotions = ["Angry", "Disgust", "Fear", "Happy", "Neutral", "Sad", "Surprise"]

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    cap = cv2.VideoCapture(0)  # Open webcam

    try:
        while True:
            # time.sleep(3)  # Capture frame every 3 seconds
            
            ret, frame = cap.read()
            if not ret:
                print("Failed to capture frame. Stopping...")
                break  # Exit the loop if no frame is captured

            # Convert frame to grayscale and detect faces
            gray_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
            faces = face_cascade.detectMultiScale(gray_frame, 1.3, 5)

            emotion_label = "No Face Detected"  # Default label

            for (x, y, w, h) in faces:
                face = gray_frame[y:y+h, x:x+w]
                face = cv2.resize(face, (48, 48)) / 255.0
                face = np.reshape(face, (1, 48, 48, 1))
                prediction = model.predict(face)
                emotion_label = emotions[np.argmax(prediction)]

                # Draw bounding box and label
                cv2.rectangle(frame, (x, y), (x + w, y + h), (0, 255, 0), 2)
                cv2.putText(frame, emotion_label, (x, y - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 0), 2)

            # Encode frame as base64 for WebSocket
            _, buffer = cv2.imencode('.jpg', frame)
            frame_data = base64.b64encode(buffer).decode('utf-8')

            await websocket.send_json({"frame": frame_data, "emotion": emotion_label})

    except Exception as e:
        print(f"WebSocket error: {e}")
    
    finally:
        cap.release()
        print("Camera released. Server shutting down.")
