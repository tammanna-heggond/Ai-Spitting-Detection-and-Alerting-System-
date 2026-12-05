import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Cpu, ShieldCheck, Video } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useDetections } from '../context/DetectionContext';

const PIPELINE_STEPS = [
  {
    index: '01',
    title: 'Video Ingestion',
    detail: 'Reads RTSP/CCTV streams, browser webcams, or uploaded video clips into sampled frames.',
  },
  {
    index: '02',
    title: 'Person & Pose Localization',
    detail: 'Detects pedestrian bounding boxes and upper-body keypoints (head inclination, mouth region).',
  },
  {
    index: '03',
    title: 'Temporal Action Recognition',
    detail: 'Analyzes multi-frame motion sequences (e.g., SlowFast / 3D-CNN / LSTM over pose) to classify spitting.',
  },
  {
    index: '04',
    title: 'Alert & Audit Dispatch',
    detail: 'Sends bounding coordinates, confidence score, and camera metadata to the dashboard over REST.',
  },
  {
    index: '05',
    title: 'Human Verification',
    detail: 'Operators acknowledge alerts, confirm incidents or dismiss false alarms, and export hygiene reports.',
  },
];

const API_CONTRACT = [
  { method: 'GET', path: '/api/health', purpose: 'Verifies backend availability and loaded CV model status.' },
  { method: 'POST', path: '/api/monitoring/start', purpose: 'Initializes frame monitoring for a selected camera ID.' },
  { method: 'POST', path: '/api/monitoring/stop', purpose: 'Terminates active stream processing for a camera.' },
  { method: 'POST', path: '/api/detect/frame', purpose: 'Receives base64 JPEG frame and returns bounding boxes + confidence.' },
  { method: 'GET', path: '/api/detect/results/:cameraId', purpose: 'Polls latest detection predictions for a live camera feed.' },
  { method: 'GET', path: '/api/alerts/history', purpose: 'Returns persisted incident logs with filter query parameters.' },
];

export function AboutPage() {
  const { setConfigModalOpen } = useDetections();

  return (
    <AppShell
      title="About Project"
      subtitle="Technical documentation covering the problem statement, computer vision architecture, modular API design, and civic hygiene scope."
      primaryAction={
        <Link
          to="/monitor"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
        >
          <Video className="w-3.5 h-3.5" />
          <span>Try Live Monitor</span>
        </Link>
      }
    >
      <div className="space-y-8 max-w-5xl">
        {/* 01. Problem Statement & 02. Proposed Solution */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-6 space-y-3">
            <div className="font-mono text-xs text-cyan-400">01. Problem Statement</div>
            <h2 className="text-lg font-semibold text-slate-100">
              Public Spitting Undermines Urban Sanitation &amp; Health
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Spitting in railway stations, bus terminals, hospital corridors, and municipal markets
              degrades shared infrastructure, increases maintenance expenditure, and contributes to
              the spread of respiratory and communicable diseases. Existing CCTV networks rely on
              manual human review—making continuous, city-scale monitoring impractical.
            </p>
          </div>

          <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-6 space-y-3">
            <div className="font-mono text-xs text-cyan-400">02. Proposed Solution</div>
            <h2 className="text-lg font-semibold text-slate-100">
              AI-Assisted Detection with Human-in-the-Loop Verification
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              HygieneVision pairs a computer vision detection backend with a centralized operator
              web console. Rather than relying on automated punitive enforcement alone, the platform
              flags suspected events with bounding boxes and confidence scores so civic operators can
              confirm incidents, dispatch sanitation teams, and study location-wise trends.
            </p>
          </div>
        </section>

        {/* 03. How the System Works */}
        <section className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-6 space-y-5">
          <div>
            <div className="font-mono text-xs text-cyan-400 mb-1">03. How the System Works</div>
            <h2 className="text-lg font-semibold text-slate-100">
              End-to-End Detection and Alerting Pipeline
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {PIPELINE_STEPS.map((stage) => (
              <div
                key={stage.index}
                className="rounded-lg border border-[#1F2E4A] bg-[#070B14] p-4 space-y-2"
              >
                <div className="font-mono text-xs text-blue-400 tabular-nums">{stage.index}.</div>
                <h3 className="text-sm font-semibold text-slate-100">{stage.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{stage.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 04. AI & Computer Vision Concept */}
        <section className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-6 space-y-4">
          <div className="flex items-center gap-2 text-cyan-400">
            <Cpu className="w-4 h-4" />
            <span className="font-mono text-xs">04. AI &amp; Computer Vision Concept</span>
          </div>
          <h2 className="text-lg font-semibold text-slate-100">
            Spatio-Temporal Action Recognition Approach
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-300 leading-relaxed">
            <div className="space-y-3">
              <p>
                Detecting spitting accurately requires more than single-frame object detection. A
                robust production pipeline combines a fast pedestrian detector (such as YOLOv8 or
                RT-DETR) with human pose estimation (head/shoulder keypoints) and a temporal sequence
                classifier (3D-CNN, SlowFast, or keypoint LSTM) evaluated across a 1.5–3 second
                sliding window.
              </p>
              <p>
                Temporal context helps distinguish genuine spitting actions from similar movements
                such as tying a shoelace, coughing into an elbow, or drinking from a bottle—reducing
                false positives before alerts reach the operator queue.
              </p>
            </div>
            <div className="rounded-lg border border-[#1F2E4A] bg-[#070B14] p-4 space-y-3 text-xs">
              <div className="font-semibold text-slate-100 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Engineering Transparency Note</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                This frontend application does not fabricate real-time AI inference inside the
                browser. Without a connected Python FastAPI or Flask inference server hosting a
                trained spitting-action dataset model, the Live Monitoring console operates
                transparently in <strong className="text-amber-300">DEMO MODE</strong> and persists
                sample records in <code className="font-mono text-slate-200">localStorage</code>.
              </p>
            </div>
          </div>
        </section>

        {/* 05. Modular FastAPI / Flask Integration Specification */}
        <section className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-cyan-400 mb-1">
                <Code2 className="w-4 h-4" />
                <span className="font-mono text-xs">05. Backend Integration Contract</span>
              </div>
              <h2 className="text-lg font-semibold text-slate-100">
                Modular Python FastAPI / Flask API Endpoints
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setConfigModalOpen(true)}
              className="rounded-lg border border-[#1F2E4A] bg-[#101829] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-[#162136] transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              Configure Backend URL
            </button>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[#1F2E4A]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#0A101D] border-b border-[#1F2E4A] text-slate-400">
                  <th className="py-2.5 px-4">Method</th>
                  <th className="py-2.5 px-4">Endpoint</th>
                  <th className="py-2.5 px-4">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A263D] bg-[#070B14]">
                {API_CONTRACT.map((route) => (
                  <tr key={route.path}>
                    <td className="py-2.5 px-4 font-mono font-semibold text-cyan-400">
                      {route.method}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-100 whitespace-nowrap">
                      {route.path}
                    </td>
                    <td className="py-2.5 px-4 text-slate-400">{route.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 06. Benefits & Future Scope */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-6 space-y-3">
            <div className="font-mono text-xs text-cyan-400">06. Key Benefits</div>
            <h2 className="text-base font-semibold text-slate-100">Impact on Public Spaces</h2>
            <ul className="space-y-2 text-sm text-slate-300 list-disc pl-5">
              <li>Promotes cleaner railway stations, bus stands, hospitals, and campuses.</li>
              <li>Reduces manual surveillance fatigue through automated event prioritization.</li>
              <li>Provides auditable timestamped logs and CSV exports for civic administration.</li>
              <li>Identifies repeat hotspots so cleaning crews can be scheduled proactively.</li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-6 space-y-3">
            <div className="font-mono text-xs text-cyan-400">07. Future Scope</div>
            <h2 className="text-base font-semibold text-slate-100">Planned Roadmap</h2>
            <ul className="space-y-2 text-sm text-slate-300 list-disc pl-5">
              <li>On-device face anonymization and privacy masking prior to storage.</li>
              <li>Multi-camera RTSP ingestion on edge GPUs (NVIDIA Jetson / TensorRT).</li>
              <li>Automated public-address audio hygiene reminders in monitored zones.</li>
              <li>Mobile notifications for on-site sanitation supervisors and facility managers.</li>
            </ul>
          </div>
        </section>

        <div className="pt-2 flex flex-wrap items-center gap-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
          >
            <span>Explore Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/analytics"
            className="inline-flex items-center gap-2 rounded-lg border border-[#1F2E4A] bg-[#0C1220] px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-[#162136] transition-colors"
          >
            <span>Inspect Analytics</span>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
