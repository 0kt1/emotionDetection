import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const VideoStream: React.FC = () => {
  const [imageSrc, setImageSrc] = useState<string>("");
  const [emotion, setEmotion] = useState<string>("");
  const [ws, setWs] = useState<WebSocket | null>(null);

  // Start WebSocket connection
  const startStreaming = () => {
    if (ws) return; // Prevent multiple connections

    const websocket = new WebSocket("ws://localhost:8000/ws");

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setImageSrc(`data:image/jpeg;base64,${data.frame}`);
      setEmotion(data.emotion);
    };

    websocket.onerror = (error) => {
      console.error("WebSocket Error:", error);
    };

    websocket.onclose = () => {
      console.log("WebSocket closed.");
      setWs(null);
    };

    setWs(websocket);
  };

  // Stop WebSocket connection
  const stopStreaming = () => {
    if (ws) {
      ws.close();
      setWs(null);
      setImageSrc("");
      setEmotion("Stream Stopped");
    }
  };

  // Cleanup WebSocket on unmount
  useEffect(() => {
    return () => {
      if (ws) ws.close();
    };
  }, [ws]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white p-6 font-['Poppins']">
      <motion.h1 
        className="text-4xl font-extrabold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        Real-Time Emotion Detection
      </motion.h1>

      <div className="relative w-full max-w-lg">
        <motion.div 
          className="w-full h-80 bg-white/10 backdrop-blur-lg rounded-lg border border-white/20 flex items-center justify-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          {imageSrc ? (
            <img src={imageSrc} alt="Webcam Feed" className="rounded-lg shadow-lg w-full h-full object-cover" />
          ) : (
            <p className="text-gray-400">Video feed will appear here...</p>
          )}
        </motion.div>
      </div>

      <motion.p 
        className="mt-6 text-2xl font-semibold"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        Detected Emotion: 
        <span className="ml-2 font-bold text-green-400">{emotion}</span>
      </motion.p>

      <div className="mt-6 flex space-x-4">
        <motion.button
          onClick={startStreaming}
          className="px-6 py-3 rounded-lg bg-green-500 text-white font-semibold shadow-md hover:bg-green-600 transition-all duration-300 transform hover:scale-105"
          whileTap={{ scale: 0.95 }}
        >
          Start Stream
        </motion.button>

        <motion.button
          onClick={stopStreaming}
          className="px-6 py-3 rounded-lg bg-red-500 text-white font-semibold shadow-md hover:bg-red-600 transition-all duration-300 transform hover:scale-105"
          whileTap={{ scale: 0.95 }}
        >
          Stop Stream
        </motion.button>
      </div>
    </div>
  );
};

export default VideoStream;
