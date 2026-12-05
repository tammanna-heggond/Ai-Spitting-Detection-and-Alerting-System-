import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  BellRing,
  Camera,
  Code2,
  FileSpreadsheet,
  Menu,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { ResilientImage } from '../components/ResilientImage';
import { ASSET_PATHS } from '../data/demoData';

const WORKFLOW_STAGES = [
  {
    step: '01',
    title: 'Continuous Camera Ingestion',
    description:
      'Connects to existing municipal CCTV streams, local webcams, or uploaded surveillance footage across transit stations, hospitals, and civic walkways.',
  },
  {
    step: '02',
    title: 'Computer Vision Analysis',
    description:
      'Extracts sampled video frames and passes them to a modular Python vision backend for posture, head-tilt, and spitting-action classification.',
  },
  {
    step: '03',
    title: 'Alert Generation & Triage',
    description:
      'Flags suspected events with bounding-box coordinates, camera location, and confidence scores so human operators can verify or dismiss alerts.',
  },
  {
    step: '04',
    title: 'Hygiene Analytics & Action',
    description:
      'Aggregates confirmed incidents by time and location to help sanitation teams prioritize cleaning schedules and preventive civic signage.',
  },
];

export function LandingPage() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#1A263D] bg-[#070B14]/95 backdrop-blur-sm">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
          >
            <BrandMark className="w-6 h-6 shrink-0" />
            <span>HygieneVision</span>
          </Link>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400"
            aria-label="Primary navigation"
          >
            <Link
              to="/dashboard"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Dashboard
            </Link>
            <Link
              to="/monitor"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Live Monitor
            </Link>
            <Link
              to="/alerts"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Alerts
            </Link>
            <Link
              to="/analytics"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Analytics
            </Link>
            <Link
              to="/about"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              About
            </Link>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/dashboard"
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="md:hidden p-2 text-slate-300 hover:text-white rounded-lg"
              aria-label="Toggle navigation menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#1A263D] bg-[#0A101D] px-4 py-4 space-y-2">
            {[
              { to: '/dashboard', label: 'Dashboard' },
              { to: '/monitor', label: 'Live Monitor' },
              { to: '/alerts', label: 'Detection Alerts' },
              { to: '/history', label: 'Detection History' },
              { to: '/analytics', label: 'Analytics' },
              { to: '/about', label: 'About Project' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileNavOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-[#121B2E]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Split Section */}
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-12 lg:pt-16 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div className="space-y-6">
                <p className="text-xs font-medium text-cyan-400 tracking-wide">
                  AI Spitting Detection and Alerting System
                </p>

                <h1 className="text-[clamp(2.25rem,4vw,3.4rem)] font-semibold leading-[1.1] tracking-tight text-slate-50 text-balance">
                  AI-Powered Spitting Detection &amp; Alert System
                </h1>

                <p className="text-base text-slate-300 leading-relaxed max-w-xl">
                  A computer vision surveillance platform engineered to monitor public transit
                  corridors, hospital entrances, and civic spaces—flagging suspected spitting
                  behavior for operator verification while building actionable sanitation records.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Explore Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#243656] bg-[#0C1220] px-5 py-3 text-sm font-medium text-slate-200 hover:bg-[#142038] hover:border-slate-500 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Learn More</span>
                  </Link>
                </div>
              </div>

              <div className="pt-8 mt-8 border-t border-[#1A263D] flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                <span>Computer Vision Monitoring</span>
                <span aria-hidden="true">·</span>
                <span>Human-in-the-Loop Verification</span>
                <span aria-hidden="true">·</span>
                <span>FastAPI &amp; Flask Ready</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#1F2E4A] bg-[#0C1220]">
                <ResilientImage
                  src={ASSET_PATHS.heroCivicTransit}
                  alt="Modern public transit concourse monitored by overhead smart surveillance cameras"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070B14]/90 via-[#070B14]/45 to-transparent p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="font-medium">
                      Smart Civic Hygiene Monitoring — Public Transit Concourse
                    </span>
                    <span className="font-mono text-cyan-300">1080p CCTV Ready</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column System Capabilities Strip below hero split */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'Video Input Modes',
                value: 'CCTV, Webcam & File',
                detail: 'Supports live camera feeds and uploaded recordings',
              },
              {
                label: 'Detection Overlay',
                value: 'Bounding-Box Markup',
                detail: 'Normalized coordinate rendering with confidence readouts',
              },
              {
                label: 'Audit Trail',
                value: 'CSV & Local History',
                detail: 'Timestamped records with operator review notes',
              },
              {
                label: 'Backend Architecture',
                value: 'FastAPI / Flask API',
                detail: 'Modular REST client with transparent Demo Mode fallback',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-5"
              >
                <div className="text-xs text-slate-400">{item.label}</div>
                <div className="mt-1.5 text-base font-semibold text-slate-100">{item.value}</div>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How AI-Powered Detection Helps Maintain Cleaner Public Spaces */}
        <section className="border-t border-[#1A263D] bg-[#0A101D]/60 py-16 lg:py-20">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-medium text-cyan-400 mb-2">Civic Hygiene Workflow</p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50 text-balance">
                How computer vision helps keep public infrastructure clean
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-400 leading-relaxed">
                Manual CCTV review cannot scale across dozens of public stations and hospital
                corridors. Automated detection highlights high-priority moments for timely review and
                targeted sanitation response.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {WORKFLOW_STAGES.map((stage) => (
                <div
                  key={stage.step}
                  className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="font-mono text-xs text-cyan-400 tabular-nums mb-3">
                      {stage.step}.
                    </div>
                    <h3 className="text-base font-semibold text-slate-100 mb-2.5">{stage.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{stage.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Asymmetric Features Bento Grid */}
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-cyan-400 mb-2">Platform Modules</p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50 text-balance">
                Built as a complete monitoring and verification console
              </h2>
            </div>
            <Link
              to="/monitor"
              className="inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors whitespace-nowrap"
            >
              <span>Open Live Monitoring</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Wide Marquee Card 1 */}
            <div className="md:col-span-2 rounded-xl border border-[#1A263D] bg-[#0C1220] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 text-cyan-400">
                  <Video className="w-5 h-5" />
                  <span className="text-xs font-medium text-slate-400">
                    Real-Time Camera Interface
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-slate-100">
                  Live Camera Monitoring &amp; Video Frame Analysis
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed max-w-2xl">
                  Switch seamlessly between multi-zone demo feeds, your local webcam, or uploaded
                  video recordings. Captures frames on canvas to dispatch to a Python FastAPI/Flask
                  model and renders bounding-box detections cleanly—clearly marked as Demo Mode when
                  no live backend is attached.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#1A263D]">
                <div className="text-xs text-slate-400">
                  Sample CCTV Feeds · Browser Webcam · Local Video Upload
                </div>
                <Link
                  to="/monitor"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300"
                >
                  <span>Launch Monitor</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Card 2 */}
            <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 text-red-400">
                  <BellRing className="w-5 h-5" />
                  <span className="text-xs font-medium text-slate-400">Incident Triage</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-100">
                  Severity-Ranked Alert Queue
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Filter alerts by camera, date range, severity, or review status. Operators can
                  acknowledge alerts, add review notes, confirm genuine events, or dismiss false
                  positives.
                </p>
              </div>
              <Link
                to="/alerts"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 pt-4 border-t border-[#1A263D]"
              >
                <span>View Detection Alerts</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Card 3 */}
            <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 text-blue-400">
                  <FileSpreadsheet className="w-5 h-5" />
                  <span className="text-xs font-medium text-slate-400">Audit &amp; Reporting</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-100">
                  Detection History &amp; CSV Export
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Searchable tabular log of every recorded event with event ID, date, 24-hour
                  timestamp, camera location, confidence score, and one-click CSV reporting.
                </p>
              </div>
              <Link
                to="/history"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 pt-4 border-t border-[#1A263D]"
              >
                <span>Open History Log</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Card 4 */}
            <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 text-cyan-400">
                  <BarChart3 className="w-5 h-5" />
                  <span className="text-xs font-medium text-slate-400">Trend Insights</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-100">
                  Location &amp; Time Analytics
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Identify repeat hygiene hotspots, compare daily and weekly detection patterns, and
                  measure confirmed versus dismissed review ratios.
                </p>
              </div>
              <Link
                to="/analytics"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 pt-4 border-t border-[#1A263D]"
              >
                <span>Explore Analytics</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Card 5 */}
            <div className="rounded-xl border border-[#1A263D] bg-[#0C1220] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 text-emerald-400">
                  <Code2 className="w-5 h-5" />
                  <span className="text-xs font-medium text-slate-400">Modular Engineering</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-100">
                  Ready for Python AI Backends
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Cleanly isolated REST API client functions for starting streams, posting video
                  frames, and syncing alerts with a FastAPI or Flask inference server.
                </p>
              </div>
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 pt-4 border-t border-[#1A263D]"
              >
                <span>Read Architecture Docs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Closing Action Strip */}
        <section className="border-t border-[#1A263D] bg-[#0A101D]/80">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>Transparent Academic Demonstration Mode</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-100">
                Inspect the interactive monitoring console and demo dataset
              </h2>
              <p className="text-sm text-slate-400">
                All demonstration events persist locally in your browser via localStorage until you
                connect a live Python FastAPI or Flask inference endpoint.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500 transition-colors whitespace-nowrap"
              >
                <Activity className="w-4 h-4" />
                <span>Open Dashboard</span>
              </Link>
              <Link
                to="/monitor"
                className="inline-flex items-center gap-2 rounded-lg border border-[#243656] bg-[#0C1220] px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-[#142038] transition-colors whitespace-nowrap"
              >
                <Camera className="w-4 h-4" />
                <span>Test Camera Preview</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#1A263D] bg-[#070B14]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2.5 text-slate-200 font-medium">
            <BrandMark className="w-5 h-5" />
            <span>HygieneVision — AI Spitting Detection &amp; Alerting System</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/dashboard" className="hover:text-slate-200 transition-colors">
              Dashboard
            </Link>
            <Link to="/monitor" className="hover:text-slate-200 transition-colors">
              Live Monitor
            </Link>
            <Link to="/alerts" className="hover:text-slate-200 transition-colors">
              Alerts
            </Link>
            <Link to="/history" className="hover:text-slate-200 transition-colors">
              History
            </Link>
            <Link to="/analytics" className="hover:text-slate-200 transition-colors">
              Analytics
            </Link>
            <Link to="/about" className="hover:text-slate-200 transition-colors">
              About
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
