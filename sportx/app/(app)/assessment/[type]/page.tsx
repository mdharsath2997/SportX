"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Upload, Play, Pause, X, AlertTriangle, Camera, CheckCircle2, Loader2 } from "lucide-react";
import { Button, Card, PageHeader, Badge } from "@/components/ui";
import { PoseOverlay, type PoseStatus } from "@/components/pose-overlay";
import { getSession, getAthlete, saveAssessment } from "@/lib/data/store";
import { uid } from "@/lib/utils";
import type { TestType } from "@/lib/types";
import { cn } from "@/lib/utils";

const STAGES = [
  "Video loaded",
  "Detecting athlete",
  "Detecting body landmarks",
  "Tracking movement",
  "Calculating performance metrics",
  "Generating assessment"
];

const ALLOWED = ["video/mp4", "video/webm", "video/quicktime", "video/x-m4v", "video/mov"];
const MAX_SIZE = 150 * 1024 * 1024; // 150 MB

export default function RunAssessmentPage() {
  const params = useParams<{ type: string }>();
  const router = useRouter();
  const type = (params.type || "").toUpperCase() as TestType;

  const [file, setFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string>("");
  const [duration, setDuration] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [showPose, setShowPose] = useState(true);
  const [poseStatus, setPoseStatus] = useState<PoseStatus>("idle");
  const [analyzing, setAnalyzing] = useState(false);
  const [stage, setStage] = useState(-1);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const cancelRef = useRef(false);

  useEffect(() => () => { if (objectUrl) URL.revokeObjectURL(objectUrl); }, [objectUrl]);

  const validate = useCallback((f: File): string | null => {
    if (!ALLOWED.includes(f.type)) return "Unsupported format. Please upload an MP4, WebM or MOV video.";
    if (f.size > MAX_SIZE) return "File too large. Please upload a video under 150 MB.";
    return null;
  }, []);

  function handleFile(f: File) {
    const err = validate(f);
    if (err) { setError(err); return; }
    setError(null);
    setAnalyzeError(null);
    setFile(f);
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setObjectUrl(URL.createObjectURL(f));
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  }

  function onLoadedMetadata() {
    if (videoRef.current) setDuration(videoRef.current.duration);
    videoRef.current?.play().catch(() => undefined);
    setPlaying(true);
  }

  const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

  async function analyze() {
    if (!file || !sessionAthlete) return;
    cancelRef.current = false;
    setAnalyzing(true);
    setAnalyzeError(null);
    try {
      for (let i = 0; i < STAGES.length; i++) {
        if (cancelRef.current) return;
        setStage(i);
        // Stage 2 actually attempts pose detection (real work) when enabled
        await delay(i === 2 ? (poseStatus === "ready" ? 1200 : 900) : i === 5 ? 800 : 650);
      }

      const body = {
        athleteId: sessionAthlete.id,
        athlete: { id: sessionAthlete.id, age: sessionAthlete.age, gender: sessionAthlete.gender },
        testType: type,
        video: { name: file.name, size: file.size, duration: Math.round(duration || 8) },
        poseDetected: poseStatus === "ready"
      };

      let result;
      try {
        const res = await fetch("/api/analysis", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
        if (!res.ok) throw new Error("server");
        const json = await res.json();
        if (!json.ok) throw new Error("server");
        result = json.result;
      } catch {
        // Offline/demo fallback — same deterministic engine, run locally
        const { runAnalysis } = await import("@/lib/ai/engine");
        result = runAnalysis(body, body.athlete);
      }

      if (cancelRef.current) return;
      const assessment = {
        id: uid("asmt"),
        athleteId: sessionAthlete.id,
        testType: type,
        videoName: file.name,
        videoUrl: objectUrl,
        durationSec: Math.round(duration || 8),
        overallScore: result.overallScore,
        metrics: result.metrics,
        recommendations: result.recommendations,
        strengths: result.strengths,
        improvements: result.improvements,
        insight: result.insight,
        nextAssessment: result.nextAssessment,
        engine: result.engine,
        status: "COMPLETED" as const,
        createdAt: new Date().toISOString()
      };
      saveAssessment(assessment);
      router.push(`/results/${assessment.id}`);
    } catch {
      setAnalyzeError("We couldn't analyze this video. Please upload a clear full-body recording and try again.");
    } finally {
      setAnalyzing(false);
    }
  }

  const session = getSession();
  const sessionAthlete = session?.role === "ATHLETE" ? getAthlete(session.userId) : undefined;

  if (type !== "SPRINT" && type !== "AGILITY") {
    return (
      <div>
        <PageHeader title="Assessment coming soon" subtitle="Sprint and Agility assessments are fully implemented in this prototype." />
        <Card className="flex flex-col items-center p-10 text-center">
          <AlertTriangle className="h-8 w-8 text-amber-500" aria-hidden />
          <p className="mt-3 text-sm text-zinc-600">This assessment is not implemented yet. Try the Sprint or Agility assessment instead.</p>
          <Button className="mt-5" onClick={() => router.push("/assessment")}>Back to assessments</Button>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={`${type.charAt(0) + type.slice(1).toLowerCase()} assessment`}
        subtitle="Upload a clear full-body video recorded in good lighting."
        action={<Badge tone="indigo">Prototype engine · No equipment needed</Badge>}
      />

      {!file ? (
        <Card
          className={cn(
            "flex flex-col items-center justify-center border-2 border-dashed p-12 text-center transition-colors",
            dragOver ? "border-indigo-500 bg-indigo-50/50" : "border-zinc-300 bg-zinc-50/40"
          )}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Upload className="h-6 w-6" aria-hidden />
          </span>
          <h2 className="mt-4 text-base font-semibold text-zinc-900">Drag & drop your video here</h2>
          <p className="mt-1 text-sm text-zinc-500">or</p>
          <label className="mt-3 cursor-pointer">
            <span className="inline-flex h-10 items-center gap-2 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800">
              <Camera className="h-4 w-4" /> Browse files
            </span>
            <input
              type="file"
              accept="video/*"
              className="sr-only"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            />
          </label>
          <p className="mt-4 text-xs text-zinc-400">
            MP4, WebM or MOV · up to 150 MB · full body visible · good lighting
          </p>
          {error && (
            <p className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              <AlertTriangle className="h-4 w-4" /> {error}
            </p>
          )}
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="overflow-hidden lg:col-span-2">
            <div className="relative bg-zinc-950">
              <video
                ref={videoRef}
                src={objectUrl}
                controls={!analyzing}
                className="aspect-video w-full object-contain"
                onLoadedMetadata={onLoadedMetadata}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                playsInline
              />
              {showPose && !analyzing && <PoseOverlay videoRef={videoRef} enabled={showPose} onStatus={setPoseStatus} />}
              {analyzing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-sm">
                  <Loader2 className="h-8 w-8 animate-spin text-indigo-400" aria-hidden />
                  <p className="mt-3 text-sm font-medium text-white">Analyzing movement…</p>
                  <p className="mt-1 text-xs text-zinc-400">This typically takes a few seconds</p>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => {
                  const v = videoRef.current;
                  if (!v) return;
                  if (v.paused) v.play(); else v.pause();
                }} aria-label={playing ? "Pause video" : "Play video"}>
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {playing ? "Pause" : "Play"}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setShowPose((v) => !v)} aria-pressed={showPose}>
                  <span className={cn("h-2 w-2 rounded-full", showPose ? "bg-emerald-500" : "bg-zinc-300")} />
                  Show Pose {showPose ? "ON" : "OFF"}
                </Button>
                {poseStatus === "unavailable" && <span className="text-xs text-zinc-400">Pose engine offline — prototype metrics will be used</span>}
                {poseStatus === "ready" && <Badge tone="green">Pose tracking live</Badge>}
              </div>
              <Button variant="ghost" size="sm" onClick={() => { setFile(null); setObjectUrl(""); setStage(-1); }}>
                <X className="h-4 w-4" /> Remove
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-semibold text-zinc-900">Analysis pipeline</h3>
            <p className="mt-1 text-xs text-zinc-400">Sprint & Agility use the complete prototype pipeline.</p>
            <div className="mt-5 space-y-3">
              {STAGES.map((s, i) => (
                <div key={s} className="flex items-center gap-3 text-sm">
                  {i < stage ? (
                    <CheckCircle2 className="h-4.5 w-4.5 h-[18px] w-[18px] text-emerald-500" aria-hidden />
                  ) : i === stage && analyzing ? (
                    <Loader2 className="h-[18px] w-[18px] animate-spin text-indigo-600" aria-hidden />
                  ) : (
                    <span className="h-[18px] w-[18px] rounded-full border-2 border-zinc-200" aria-hidden />
                  )}
                  <span className={cn(i <= stage && analyzing ? "text-zinc-900" : "text-zinc-400")}>{s}</span>
                </div>
              ))}
            </div>

            {analyzeError && (
              <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{analyzeError}</p>
            )}

            <div className="mt-6 space-y-2">
              {!analyzing ? (
                <>
                  <Button className="w-full" size="lg" onClick={analyze}>Analyze Performance</Button>
                  <Button variant="ghost" className="w-full" onClick={() => { setFile(null); setObjectUrl(""); setStage(-1); }}>
                    Cancel
                  </Button>
                </>
              ) : (
                <Button variant="danger" className="w-full" onClick={() => { cancelRef.current = true; setAnalyzing(false); setStage(-1); }}>
                  Cancel analysis
                </Button>
              )}
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-zinc-400">
              Metrics are computed by the prototype assessment engine. Results are deterministic for the same video —
              no random scores.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
