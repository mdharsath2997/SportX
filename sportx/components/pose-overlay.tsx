"use client";

import { useEffect, useRef } from "react";

export type PoseStatus = "idle" | "loading" | "ready" | "unavailable";

/** Standard MediaPipe pose connections (fallback if POSE_CONNECTIONS is unavailable). */
const CONNECTIONS: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], [5, 6], [6, 8],
  [9, 10], [11, 12], [11, 13], [13, 15], [15, 17], [15, 19], [15, 21],
  [12, 14], [14, 16], [16, 18], [16, 20], [16, 22], [11, 23], [12, 24],
  [23, 24], [23, 25], [25, 27], [27, 29], [27, 31], [29, 31],
  [24, 26], [26, 28], [28, 30], [28, 32], [30, 32]
];

export function PoseOverlay({
  videoRef, enabled, onStatus
}: {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  enabled: boolean;
  onStatus?: (s: PoseStatus) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const statusRef = useRef<PoseStatus>("idle");

  function setStatus(s: PoseStatus) {
    statusRef.current = s;
    onStatus?.(s);
  }

  useEffect(() => {
    if (!enabled) {
      const ctx = canvasRef.current?.getContext("2d");
      ctx?.clearRect(0, 0, canvasRef.current!.width, canvasRef.current!.height);
      cancelAnimationFrame(rafRef.current);
      return;
    }
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let landmarker: any = null;
    let disposed = false;

    async function load() {
      setStatus("loading");
      try {
        const { PoseLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
        );
        landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numPoses: 1
        });
        if (!disposed) setStatus("ready");
      } catch {
        if (!disposed) setStatus("unavailable");
      }
    }

    function draw() {
      rafRef.current = requestAnimationFrame(draw);
      if (disposed || !landmarker) return;
      if (video.readyState < 2 || video.paused || video.ended) return;
      try {
        const result = landmarker.detectForVideo(video, performance.now());
        const pose = result.landmarks?.[0];
        if (!pose) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const w = canvas.width; const h = canvas.height;
        const connections = landmarker.constructor?.POSE_CONNECTIONS ?? CONNECTIONS;
        ctx.strokeStyle = "#4f46e5";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        for (const [a, b] of connections) {
          const pa = pose[a]; const pb = pose[b];
          if (!pa || !pb || pa.visibility < 0.4 || pb.visibility < 0.4) continue;
          ctx.globalAlpha = 0.55;
          ctx.beginPath();
          ctx.moveTo(pa.x * w, pa.y * h);
          ctx.lineTo(pb.x * w, pb.y * h);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        pose.forEach((lm: { x: number; y: number; visibility?: number }, i: number) => {
          if (lm.visibility !== undefined && lm.visibility < 0.5) return;
          ctx.fillStyle = "#4f46e5";
          ctx.beginPath();
          ctx.arc(lm.x * w, lm.y * h, i === 0 ? 6 : 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });
      } catch {
        setStatus("unavailable");
      }
    }

    load();
    draw();
    return () => {
      disposed = true;
      cancelAnimationFrame(rafRef.current);
      landmarker?.close?.();
    };
  }, [enabled, videoRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full object-contain"
      aria-label="Pose landmarks overlay"
    />
  );
}
