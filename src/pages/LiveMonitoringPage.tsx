import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Eye,
  Film,
  Info,
  Play,
  Scan,
  Server,
  ShieldAlert,
  Square,
  Upload,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ResilientImage } from '../components/ResilientImage';
import { useDetections } from '../context/DetectionContext';
import {
  sendVideoFrameForAnalysis,
  startCameraMonitoring,
  stopCameraMonitoring,
} from '../services/aiBackendService';
import { BoundingBox, DetectionEvent } from '../types/detection';
import { formatTime24 } from '../utils/formatters';

type InputSourceMode = 'sample' | 'webcam' | 'upload';

export function LiveMonitoringPage() {
  const {
    cameras,
    backendConfig,
    connectionMode,
    setConfigModalOpen,
    addDetectionEvent,
  } = useDetections();

  const [sourceMode, setSourceMode] = useState<InputSourceMode>('sample');
  const [selectedCameraId, setSelectedCameraId] = useState<string>(cameras[0]?.id ?? 'CAM-01');
  const [isMonitoring, setIsMonitoring] = useState<boolean>(false);
  const [activeBoxes, setActiveBoxes] = useState<BoundingBox[]>([]);
  const [statusBanner, setStatusBanner] = useState<string>(
    'Monitoring idle. Choose a camera source and click Start Monitoring.'
  );
  const [lastFrameAnalysisMsg, setLastFrameAnalysisMsg] = useState<string | null>(null);
  const [framesAnalyzed, setFramesAnalyzed] = useState<number>(0);
  const [sessionEvents, setSessionEvents] = useState<DetectionEvent[]>([]);

  // Real browser webcam state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [webcamReady, setWebcamReady] = useState<boolean>(false);

  // Uploaded video file state
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string | null>(null);
  const [uploadedVideoName, setUploadedVideoName] = useState<string | null>(null);

  const selectedCamera = cameras.find((c) => c.id === selectedCameraId) ?? cameras[0];
  const isBackendConnected = connectionMode === 'connected';

  // Stop webcam stream cleanly
  const stopWebcamTracks = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setWebcamReady(false);
  }, []);

  // Cleanup webcam and blob URL on unmount
  useEffect(() => {
    return () => {
      stopWebcamTracks();
      if (uploadedVideoUrl) {
        URL.revokeObjectURL(uploadedVideoUrl);
      }
    };
  }, [stopWebcamTracks, uploadedVideoUrl]);

  // Initialize webcam when user switches to 'webcam'
  const enableWebcam = useCallback(async () => {
    setWebcamError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setWebcamError(
        'Browser camera access is not available in this environment. You can use Sample Feeds or Upload Video instead.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setWebcamReady(true);
    } catch {
      setWebcamError(
        'Camera permission was denied or no camera device was detected. Allow camera access or switch to Sample Feeds / Upload Video.'
      );
      setWebcamReady(false);
    }
  }, []);

  const handleSourceChange = (nextMode: InputSourceMode) => {
    if (isMonitoring) {
      setIsMonitoring(false);
      setActiveBoxes([]);
      void stopCameraMonitoring(selectedCamera.id, backendConfig);
    }
    if (sourceMode === 'webcam' && nextMode !== 'webcam') {
      stopWebcamTracks();
    }
    setSourceMode(nextMode);
    setLastFrameAnalysisMsg(null);
    if (nextMode === 'webcam') {
      void enableWebcam();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedVideoUrl) {
      URL.revokeObjectURL(uploadedVideoUrl);
    }
    const url = URL.createObjectURL(file);
    setUploadedVideoUrl(url);
    setUploadedVideoName(file.name);
    setActiveBoxes([]);
    setStatusBanner(`Loaded video "${file.name}". Click Start Monitoring to begin frame capture.`);
  };

  // Capture current frame from video element (webcam or uploaded video) as base64 JPEG
  const captureCurrentVideoFrame = useCallback((): string | null => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return null;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 360;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.78);
  }, []);

  // Analyze a single frame via aiBackendService
  const analyzeFrameNow = useCallback(async () => {
    const frameData =
      sourceMode === 'sample'
        ? 'data:image/jpeg;base64,SAMPLE_FEED_FRAME_PLACEHOLDER'
        : captureCurrentVideoFrame() ?? 'data:image/jpeg;base64,VIDEO_FRAME_UNAVAILABLE';

    const result = await sendVideoFrameForAnalysis(selectedCamera.id, frameData, backendConfig);
    setFramesAnalyzed((n) => n + 1);
    setLastFrameAnalysisMsg(result.message);

    if (result.backendConnected && result.detections.length > 0) {
      setActiveBoxes(result.detections);
      const topBox = result.detections[0];
      const logged = addDetectionEvent({
        cameraId: selectedCamera.id,
        confidence: topBox.confidence,
        boundingBox: topBox,
        isDemoData: false,
        sourceType:
          sourceMode === 'webcam'
            ? 'webcam'
            : sourceMode === 'upload'
              ? 'uploaded-video'
              : 'backend-stream',
      });
      setSessionEvents((prev) => [logged, ...prev]);
    } else if (result.backendConnected) {
      setActiveBoxes([]);
    }
  }, [sourceMode, captureCurrentVideoFrame, selectedCamera.id, backendConfig, addDetectionEvent]);

  // Start / Stop Monitoring handler
  const handleStartMonitoring = async () => {
    if (sourceMode === 'webcam' && !webcamReady) {
      await enableWebcam();
    }
    if (sourceMode === 'upload' && videoRef.current && uploadedVideoUrl) {
      try {
        await videoRef.current.play();
      } catch {
        // User can also press native video play
      }
    }
    const response = await startCameraMonitoring(selectedCamera.id, backendConfig);
    setIsMonitoring(true);
    setStatusBanner(response.message);
  };

  const handleStopMonitoring = async () => {
    const response = await stopCameraMonitoring(selectedCamera.id, backendConfig);
    setIsMonitoring(false);
    setActiveBoxes([]);
    setStatusBanner(response.message);
    if (sourceMode === 'upload' && videoRef.current) {
      videoRef.current.pause();
    }
  };

  // Periodic frame dispatch ONLY when connected to a real Python backend AND monitoring is active
  useEffect(() => {
    if (!isMonitoring || !isBackendConnected) return;
    const timer = window.setInterval(() => {
      void analyzeFrameNow();
    }, backendConfig.frameIntervalMs);
    return () => window.clearInterval(timer);
  }, [isMonitoring, isBackendConnected, backendConfig.frameIntervalMs, analyzeFrameNow]);

  // Transparent Demo Bounding-Box Preview (explicitly labelled DEMO OVERLAY)
  const handlePreviewDemoBoundingBox = () => {
    const demoBoxes: BoundingBox[] =
      selectedCamera.sampleBoxes.length > 0
        ? selectedCamera.sampleBoxes
        : [
            {
              x: 0.42,
              y: 0.44,
              width: 0.14,
              height: 0.28,
              label: 'Suspected Spitting Event (Demo)',
              confidence: 87.6,
              isDemo: true,
            },
          ];

    setActiveBoxes(demoBoxes);
    const primaryBox = demoBoxes[0];
    const logged = addDetectionEvent({
      cameraId: selectedCamera.id,
      confidence: primaryBox.confidence,
      boundingBox: primaryBox,
      isDemoData: true,
      sourceType:
        sourceMode === 'webcam'
          ? 'webcam'
          : sourceMode === 'upload'
            ? 'uploaded-video'
            : 'demo-feed',
    });
    setSessionEvents((prev) => [logged, ...prev]);
    setLastFrameAnalysisMsg(
      `Demo visualization rendered (${primaryBox.confidence.toFixed(1)}% sample score) and logged as Demo Data (${logged.id}).`
    );
  };

  return (
    <AppShell
      title="Live Camera Monitoring"
      subtitle="Monitor camera streams, test local webcam or uploaded footage, and visualize AI detection bounding boxes."
      primaryAction={
        <button
          type="button"
          onClick={() => setConfigModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-[#1F2E4A] bg-[#101829] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-[#162136] transition-colors whitespace-nowrap shrink-0"
        >
          <Server className="w-3.5 h-3.5 text-cyan-400" />
          <span>{isBackendConnected ? 'Backend Connected' : 'Connect Python Backend'}</span>
        </button>
      }
    >
      <div className="space-y-6">
        {/* Explicit DEMO MODE Notice whenever no real AI backend is connected */}
        {!isBackendConnected && (
          <div
            role="status"
            className="rounded-xl border border-amber-500/35 bg-amber-950/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-sm font-semibold text-amber-200">
                  DEMO MODE — No Live AI Model Backend Connected
                </div>
                <p className="text-xs text-amber-100/80 leading-relaxed max-w-3xl">
                  Real spitting detection requires a trained computer vision model served over
                  Python FastAPI or Flask. While disconnected, you can still test real webcam
                  preview, upload video footage, inspect sample CCTV feeds, and preview how
                  bounding-box overlays and alert logging behave using explicitly labelled demo
                  detections.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setConfigModalOpen(true)}
              className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              Configure Backend URL
            </button>
          </div>
        )}

        {/* Controls Bar: Source Mode & Camera Selector */}
        <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Segmented Input Source Switch */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              className="inline-flex items-center p-1 rounded-lg bg-[#070B14] border border-[#1A263D]"
              role="tablist"
              aria-label="Video input source"
            >
              <button
                type="button"
                role="tab"
                aria-selected={sourceMode === 'sample'}
                onClick={() => handleSourceChange('sample')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  sourceMode === 'sample'
                    ? 'bg-[#162136] text-slate-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Sample CCTV Feeds</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sourceMode === 'webcam'}
                onClick={() => handleSourceChange('webcam')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  sourceMode === 'webcam'
                    ? 'bg-[#162136] text-slate-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Local Webcam</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sourceMode === 'upload'}
                onClick={() => handleSourceChange('upload')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  sourceMode === 'upload'
                    ? 'bg-[#162136] text-slate-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>Upload Video</span>
              </button>
            </div>

            {sourceMode === 'sample' && (
              <select
                aria-label="Select sample camera feed"
                value={selectedCameraId}
                onChange={(e) => {
                  setSelectedCameraId(e.target.value);
                  setActiveBoxes([]);
                }}
                className="rounded-lg border border-[#1F2E4A] bg-[#070B14] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
              >
                {cameras.slice(0, 3).map((cam) => (
                  <option key={cam.id} value={cam.id}>
                    {cam.id} — {cam.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Primary Start / Stop Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {!isMonitoring ? (
              <button
                type="button"
                onClick={() => void handleStartMonitoring()}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 transition-colors whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Start Monitoring</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleStopMonitoring()}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-500 transition-colors whitespace-nowrap"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Stop Monitoring</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void analyzeFrameNow()}
              className="inline-flex items-center gap-2 rounded-lg border border-[#1F2E4A] bg-[#101829] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-[#162136] transition-colors whitespace-nowrap"
            >
              <Scan className="w-3.5 h-3.5 text-cyan-400" />
              <span>Analyze Frame</span>
            </button>

            {!isBackendConnected && (
              <button
                type="button"
                onClick={handlePreviewDemoBoundingBox}
                className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 transition-colors whitespace-nowrap"
              >
                <span>Preview Demo Bounding Box</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Viewport + Side Inspection Panel */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Live Camera Preview Area */}
          <section className="xl:col-span-8 space-y-4">
            <div className="rounded-xl border border-[#1A263D] bg-[#0A101D] overflow-hidden">
              {/* Top Viewport Info Strip */}
              <div className="px-4 py-3 border-b border-[#1A263D] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-mono text-slate-200">
                  <span className="text-cyan-400">{selectedCamera.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {sourceMode === 'sample'
                      ? selectedCamera.location
                      : sourceMode === 'webcam'
                        ? 'Local Browser Camera'
                        : uploadedVideoName ?? 'Uploaded Video Source'}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px]">
                  <span className={isMonitoring ? 'text-emerald-400' : 'text-slate-400'}>
                    {isMonitoring ? 'MONITORING ACTIVE' : 'MONITORING PAUSED'}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    /
                  </span>
                  <span className={isBackendConnected ? 'text-cyan-400' : 'text-amber-400'}>
                    {isBackendConnected ? 'LIVE AI BACKEND' : 'DEMO MODE'}
                  </span>
                </div>
              </div>

              {/* 16:9 Media Stage + Bounding Box Overlay */}
              <div className="relative aspect-video w-full bg-[#05080F] overflow-hidden">
                {sourceMode === 'sample' && (
                  <ResilientImage
                    src={selectedCamera.previewImage ?? ''}
                    alt={`Sample surveillance feed for ${selectedCamera.name}`}
                    className="w-full h-full object-cover"
                  />
                )}

                {sourceMode === 'webcam' && (
                  <>
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className={`w-full h-full object-cover ${webcamReady ? 'block' : 'hidden'}`}
                    />
                    {!webcamReady && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-3">
                        <AlertCircle className="w-8 h-8 text-amber-400" />
                        <div className="text-sm font-medium text-slate-100">
                          {webcamError ? 'Camera Access Unavailable' : 'Requesting Camera Feed...'}
                        </div>
                        <p className="text-xs text-slate-400 max-w-md leading-relaxed">
                          {webcamError ??
                            'Approve the browser camera permission prompt to preview your local webcam.'}
                        </p>
                        <div className="flex items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => void enableWebcam()}
                            className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500"
                          >
                            Retry Camera
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSourceChange('sample')}
                            className="rounded-lg border border-[#1F2E4A] px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-[#162136]"
                          >
                            Use Sample Feed
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {sourceMode === 'upload' && (
                  <>
                    {uploadedVideoUrl ? (
                      <video
                        ref={videoRef}
                        src={uploadedVideoUrl}
                        controls
                        className="w-full h-full object-contain bg-black"
                      />
                    ) : (
                      <label className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center cursor-pointer hover:bg-[#0D1526]/70 transition-colors">
                        <Upload className="w-8 h-8 text-cyan-400 mb-3" />
                        <span className="text-sm font-medium text-slate-100">
                          Upload surveillance footage for analysis
                        </span>
                        <span className="mt-1 text-xs text-slate-400 max-w-sm">
                          Supports MP4, WebM, or MOV. Video stays local in your browser unless you
                          connect a Python AI backend.
                        </span>
                        <span className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white">
                          Choose Video File
                        </span>
                        <input
                          type="file"
                          accept="video/*"
                          onChange={handleFileUpload}
                          className="sr-only"
                        />
                      </label>
                    )}
                  </>
                )}

                {/* SVG Bounding-Box Visualization Layer (only renders when detections are present) */}
                {activeBoxes.length > 0 && (
                  <svg
                    viewBox="0 0 1000 562.5"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 w-full h-full"
                    aria-label="Detection bounding-box overlay"
                  >
                    {activeBoxes.map((box, index) => {
                      const bx = box.x * 1000;
                      const by = box.y * 562.5;
                      const bw = box.width * 1000;
                      const bh = box.height * 562.5;
                      const isAlert = box.label.toLowerCase().includes('spitting');
                      const strokeColor = isAlert ? '#EF4444' : '#22D3EE';
                      const corner = 18;

                      return (
                        <g key={`${box.label}-${index}`}>
                          {/* Subtle bounding rectangle */}
                          <rect
                            x={bx}
                            y={by}
                            width={bw}
                            height={bh}
                            fill={isAlert ? 'rgba(239, 68, 68, 0.12)' : 'rgba(34, 211, 238, 0.08)'}
                            stroke={strokeColor}
                            strokeWidth="2"
                            strokeDasharray={box.isDemo ? '6 4' : undefined}
                          />
                          {/* Crisp corner reticles */}
                          <path
                            d={`M ${bx} ${by + corner} V ${by} H ${bx + corner}`}
                            stroke={strokeColor}
                            strokeWidth="4"
                            fill="none"
                          />
                          <path
                            d={`M ${bx + bw - corner} ${by} H ${bx + bw} V ${by + corner}`}
                            stroke={strokeColor}
                            strokeWidth="4"
                            fill="none"
                          />
                          <path
                            d={`M ${bx} ${by + bh - corner} V ${by + bh} H ${bx + corner}`}
                            stroke={strokeColor}
                            strokeWidth="4"
                            fill="none"
                          />
                          <path
                            d={`M ${bx + bw - corner} ${by + bh} H ${bx + bw} V ${by + bh - corner}`}
                            stroke={strokeColor}
                            strokeWidth="4"
                            fill="none"
                          />

                          {/* Label header plate */}
                          <rect
                            x={bx}
                            y={Math.max(4, by - 28)}
                            width={Math.max(210, box.label.length * 8.2 + 76)}
                            height={24}
                            rx={4}
                            fill={isAlert ? '#991B1B' : '#0E7490'}
                          />
                          <text
                            x={bx + 8}
                            y={Math.max(20, by - 12)}
                            fill="#F8FAFC"
                            fontSize="13"
                            fontFamily="JetBrains Mono, monospace"
                            fontWeight="600"
                          >
                            {box.label} · {box.confidence.toFixed(1)}%
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}

                {/* Bottom subtle scrim with transparent mode label */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-4 py-3 flex items-center justify-between text-[11px] font-mono text-slate-200">
                  <span>
                    {activeBoxes.length > 0
                      ? activeBoxes[0].isDemo
                        ? 'DEMO OVERLAY — Sample Bounding-Box Visualization'
                        : `LIVE DETECTION — ${activeBoxes.length} Active Region(s)`
                      : 'Awaiting Detection Payload'}
                  </span>
                  <span>
                    Threshold: {Math.round(backendConfig.confidenceThreshold * 100)}%
                  </span>
                </div>
              </div>

              {/* Hidden canvas used for real frame capture */}
              <canvas ref={canvasRef} className="hidden" />

              {/* Status Footer inside Viewport Card */}
              <div className="px-4 py-3 border-t border-[#1A263D] bg-[#0C1220] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <span className="flex items-center gap-2">
                  <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>{lastFrameAnalysisMsg ?? statusBanner}</span>
                </span>
                {sourceMode === 'upload' && uploadedVideoUrl && (
                  <label className="text-blue-400 hover:text-blue-300 cursor-pointer font-medium whitespace-nowrap">
                    Replace Video
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>
            </div>
          </section>

          {/* Right Inspection & Session Log Panel */}
          <aside className="xl:col-span-4 space-y-4">
            {/* Detection Status Card */}
            <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-100">Detection Status</h2>
                <span
                  className={`font-mono text-xs ${
                    activeBoxes.length > 0
                      ? 'text-red-400'
                      : isMonitoring
                        ? 'text-emerald-400'
                        : 'text-slate-400'
                  }`}
                >
                  {activeBoxes.length > 0
                    ? activeBoxes[0].isDemo
                      ? 'Demo Overlay Active'
                      : 'Event Detected'
                    : isMonitoring
                      ? 'Scanning Feed'
                      : 'Standby'}
                </span>
              </div>

              <dl className="divide-y divide-[#1A263D] text-xs">
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-slate-400">Inference Mode</dt>
                  <dd className="font-mono text-slate-100">
                    {isBackendConnected ? 'Live Python Backend' : 'Demo Mode (Frontend Only)'}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-slate-400">Backend Endpoint</dt>
                  <dd className="font-mono text-slate-300 truncate max-w-[180px]">
                    {backendConfig.enabled ? backendConfig.apiBaseUrl : 'Not Configured'}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-slate-400">Frames Dispatched</dt>
                  <dd className="font-mono tabular-nums text-cyan-400">{framesAnalyzed}</dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-slate-400">Sampling Interval</dt>
                  <dd className="font-mono tabular-nums text-slate-200">
                    {backendConfig.frameIntervalMs} ms
                  </dd>
                </div>
              </dl>

              {activeBoxes.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveBoxes([])}
                  className="w-full rounded-lg border border-[#1F2E4A] py-2 text-xs font-medium text-slate-300 hover:bg-[#162136] transition-colors"
                >
                  Clear Overlay
                </button>
              )}
            </div>

            {/* Session Event Log */}
            <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-slate-100">Session Event Log</h2>
                <Link
                  to="/alerts"
                  className="text-xs font-medium text-blue-400 hover:text-blue-300"
                >
                  All Alerts
                </Link>
              </div>

              {sessionEvents.length === 0 ? (
                <div className="py-8 text-center space-y-2 border border-dashed border-[#1F2E4A] rounded-lg px-4">
                  <CheckCircle2 className="w-5 h-5 text-slate-500 mx-auto" />
                  <p className="text-xs text-slate-400 leading-relaxed">
                    No events triggered during this monitoring session. Click{' '}
                    <span className="text-slate-200">Preview Demo Bounding Box</span> or connect
                    your Python backend to log detections.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#1A263D] max-h-72 overflow-y-auto">
                  {sessionEvents.map((ev) => (
                    <div key={ev.id} className="py-3 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono text-slate-200">{ev.id}</span>
                        <span className="font-mono tabular-nums text-red-400">
                          {ev.confidence.toFixed(1)}%
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 flex items-center justify-between">
                        <span className="truncate">{ev.cameraId} · {ev.isDemoData ? 'Demo Data' : 'Live AI'}</span>
                        <span className="font-mono tabular-nums shrink-0">
                          {formatTime24(ev.timestamp)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
