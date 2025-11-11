import React, { useRef, useEffect, useState } from "react";

// 🎬 Import video gốc
import video1 from "./assets/67460-522170651_small.mp4";
import video2 from "./assets/91769-636709183_small.mp4";

function App() {
  const videoRef1 = useRef(null);
  const videoRef2 = useRef(null);
  const canvasRef1 = useRef(null);
  const canvasRef2 = useRef(null);
  const [detecting, setDetecting] = useState(false);

  // Hàm gửi frame lên Flask và vẽ kết quả
  const sendFrame = async (videoRef, canvasRef) => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext("2d");
    const width = video.videoWidth;
    const height = video.videoHeight;
    canvas.width = width;
    canvas.height = height;

    // Vẽ frame hiện tại từ video
    ctx.drawImage(video, 0, 0, width, height);
    const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg"));

    const formData = new FormData();
    formData.append("frame", blob);

    try {
      const res = await fetch("http://localhost:5000/detect", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      // Vẽ khung detect
      ctx.lineWidth = 2;
      ctx.font = "14px Arial";
      ctx.strokeStyle = "lime";
      ctx.fillStyle = "lime";
      data.detections.forEach((d) => {
        const { x1, y1, x2, y2 } = d.bbox;
        ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
        ctx.fillText(
          `${d.class_name} ${(d.confidence * 100).toFixed(1)}%`,
          x1,
          y1 - 5
        );
      });
    } catch (err) {
      console.error("❌ Lỗi detect:", err);
    }
  };

  // Chạy liên tục mỗi 1 giây gửi frame
  useEffect(() => {
    if (detecting) {
      const interval = setInterval(() => {
        sendFrame(videoRef1, canvasRef1);
        sendFrame(videoRef2, canvasRef2);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [detecting]);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center gap-10 py-10">
      <h1 className="text-3xl font-bold mb-4">🎥 Video Detection Dashboard</h1>

      {/* ===== HÀNG 1: 2 video gốc ===== */}
      <div className="flex flex-wrap justify-center gap-6">
        {/* Video 1 */}
        <div className="flex flex-col items-center bg-gray-800 rounded-2xl shadow-lg p-4 w-[640px] relative">
          <video
            ref={videoRef1}
            src={video1}
            controls
            className="rounded-lg w-full h-64 object-cover"
          />
          <p className="mt-2 text-lg font-semibold">Video 1 (Gốc)</p>
        </div>

        {/* Video 2 */}
        <div className="flex flex-col items-center bg-gray-800 rounded-2xl shadow-lg p-4 w-[640px] relative">
          <video
            ref={videoRef2}
            src={video2}
            controls
            className="rounded-lg w-full h-64 object-cover"
          />
          <p className="mt-2 text-lg font-semibold">Video 2 (Gốc)</p>
        </div>
      </div>

      {/* ===== HÀNG 2: Detect result ===== */}
      <div className="flex flex-wrap justify-center gap-6">
        {/* Detect 1 */}
        <div className="flex flex-col items-center bg-gray-800 rounded-2xl shadow-lg p-4 w-[640px] relative">
          <canvas
            ref={canvasRef1}
            style={{ width: "640px", height: "360px" }} // hoặc đúng tỷ lệ video
            className="rounded-lg bg-black"
          />
          <p className="mt-2 text-lg font-semibold text-green-640">
            Detect 1 (YOLOv5)
          </p>
        </div>

        {/* Detect 2 */}
        <div className="flex flex-col items-center bg-gray-800 rounded-2xl shadow-lg p-4 w-[640px] relative">
          <canvas
            ref={canvasRef2}
            style={{ width: "640px", height: "360px" }} // hoặc đúng tỷ lệ video
            className="rounded-lg bg-black"
          />
          <p className="mt-2 text-lg font-semibold text-green-640">
            Detect 2 (YOLOv5)
          </p>
        </div>
      </div>

      {/* Nút điều khiển */}
      <button
        onClick={() => setDetecting(!detecting)}
        className="mt-4 px-6 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg text-lg font-semibold"
      >
        {detecting ? "⏹ Dừng detect" : "▶️ Bắt đầu detect"}
      </button>
    </div>
  );
}

export default App;
