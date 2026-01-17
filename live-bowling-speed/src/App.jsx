import { useEffect, useRef, useState } from "react";

export default function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [speed, setSpeed] = useState(null);
  const [status, setStatus] = useState("Camera not started");

  let startTime = null;
  let detected = false;

  useEffect(() => {
    startCamera();
  }, []);

  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { frameRate: 60 }
    });
    videoRef.current.srcObject = stream;
    setStatus("Camera live – Bowl now");
  };

  const startDetection = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let lastFrame = null;

    const detectMotion = () => {
      ctx.drawImage(videoRef.current, 0, 0, 400, 300);
      const frame = ctx.getImageData(0, 0, 400, 300);

      if (lastFrame) {
        let diff = 0;

        for (let i = 0; i < frame.data.length; i += 4) {
          diff += Math.abs(frame.data[i] - lastFrame.data[i]);
        }

        // 🎯 Ball release detected
        if (diff > 900000 && !detected) {
          startTime = Date.now();
          detected = true;
          setStatus("Ball detected… calculating speed");
        }

        // 🎯 After few frames → speed calculate
        if (detected && Date.now() - startTime > 300) {
          const endTime = Date.now();
          const timeTaken = (endTime - startTime) / 1000;

          const pitchDistance = 20; // meters
          const speedKmh = ((pitchDistance / timeTaken) * 3.6).toFixed(1);

          setSpeed(speedKmh);
          setStatus("Speed calculated");
          return;
        }
      }

      lastFrame = frame;
      requestAnimationFrame(detectMotion);
    };

    detectMotion();
  };

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <h2>🏏 Live Bowling Speed Detector</h2>

      <video
        ref={videoRef}
        autoPlay
        width="400"
        height="300"
        style={{ border: "2px solid black" }}
      />

      <canvas
        ref={canvasRef}
        width="400"
        height="300"
        style={{ display: "none" }}
      />

      <br /><br />

      <button onClick={startDetection}>
        Bowl Now
      </button>

      <h3>Status: {status}</h3>

      {speed && (
        <h1 style={{ color: "green" }}>
          Speed: {speed} km/h
        </h1>
      )}
    </div>
  );
}
