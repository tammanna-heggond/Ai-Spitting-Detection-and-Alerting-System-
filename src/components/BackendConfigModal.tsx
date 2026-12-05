import { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, Server, ShieldAlert, X } from 'lucide-react';
import { useDetections } from '../context/DetectionContext';

export function BackendConfigModal() {
  const {
    backendConfig,
    connectionMode,
    connectionMessage,
    isConfigModalOpen,
    setConfigModalOpen,
    updateBackendConfig,
    testBackendConnection,
  } = useDetections();

  const [apiUrl, setApiUrl] = useState(backendConfig.apiBaseUrl);
  const [enabled, setEnabled] = useState(backendConfig.enabled);
  const [threshold, setThreshold] = useState(backendConfig.confidenceThreshold);
  const [intervalMs, setIntervalMs] = useState(backendConfig.frameIntervalMs);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (isConfigModalOpen) {
      setApiUrl(backendConfig.apiBaseUrl);
      setEnabled(backendConfig.enabled);
      setThreshold(backendConfig.confidenceThreshold);
      setIntervalMs(backendConfig.frameIntervalMs);
    }
  }, [isConfigModalOpen, backendConfig]);

  if (!isConfigModalOpen) return null;

  const handleSaveAndTest = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextConfig = {
      ...backendConfig,
      apiBaseUrl: apiUrl.trim() || 'http://localhost:8000',
      enabled,
      confidenceThreshold: threshold,
      frameIntervalMs: intervalMs,
    };
    updateBackendConfig(nextConfig);
    setTesting(true);
    await testBackendConnection(nextConfig);
    setTesting(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backend-config-title"
    >
      <div className="w-full max-w-xl rounded-xl border border-[#1F2E4A] bg-[#0C1220] text-slate-100 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#1F2E4A] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Server className="w-4 h-4 text-cyan-400" />
            <h2 id="backend-config-title" className="text-base font-semibold tracking-tight">
              AI Backend Integration Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setConfigModalOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-[#162136] hover:text-slate-100 transition-colors"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSaveAndTest} className="p-6 space-y-5">
          {/* Status readout */}
          <div className="rounded-lg border border-[#1F2E4A] bg-[#070B14] p-4 flex items-start gap-3">
            {connectionMode === 'connected' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            )}
            <div className="text-sm space-y-1">
              <div className="font-medium text-slate-100">
                {connectionMode === 'connected'
                  ? 'Live Python AI Backend Connected'
                  : connectionMode === 'checking'
                    ? 'Verifying Backend Endpoint...'
                    : 'Demo Mode Active (No AI Backend Connected)'}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{connectionMessage}</p>
            </div>
          </div>

          {/* Toggle real backend */}
          <div className="flex items-center justify-between gap-4 py-1">
            <div>
              <div className="text-sm font-medium text-slate-100">
                Enable Python FastAPI / Flask Connection
              </div>
              <p className="text-xs text-slate-400">
                When disabled, all pages run cleanly with labelled demo data stored in localStorage.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              onClick={() => setEnabled((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                enabled ? 'bg-blue-600' : 'bg-[#1F2E4A]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                  enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="backend-url"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Backend Base URL
              </label>
              <input
                id="backend-url"
                type="url"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="http://localhost:8000"
                disabled={!enabled}
                className="w-full rounded-lg border border-[#1F2E4A] bg-[#070B14] px-3.5 py-2.5 text-sm font-mono text-slate-100 placeholder:text-slate-600 focus:border-blue-500 focus:outline-none disabled:opacity-50"
              />
              <p className="mt-1.5 text-xs text-slate-500 font-mono">
                Expected routes: GET /api/health, POST /api/detect/frame, POST /api/monitoring/start
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="confidence-threshold"
                  className="flex items-center justify-between text-xs font-medium text-slate-300 mb-1.5"
                >
                  <span>Confidence Threshold</span>
                  <span className="font-mono tabular-nums text-cyan-400">
                    {Math.round(threshold * 100)}%
                  </span>
                </label>
                <input
                  id="confidence-threshold"
                  type="range"
                  min="0.5"
                  max="0.95"
                  step="0.01"
                  value={threshold}
                  onChange={(e) => setThreshold(parseFloat(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="frame-interval"
                  className="flex items-center justify-between text-xs font-medium text-slate-300 mb-1.5"
                >
                  <span>Frame Sampling Interval</span>
                  <span className="font-mono tabular-nums text-cyan-400">{intervalMs} ms</span>
                </label>
                <select
                  id="frame-interval"
                  value={intervalMs}
                  onChange={(e) => setIntervalMs(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#1F2E4A] bg-[#070B14] px-3 py-2 text-sm font-mono text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  <option value={500}>500 ms (2 FPS)</option>
                  <option value={1000}>1000 ms (1 FPS)</option>
                  <option value={1500}>1500 ms</option>
                  <option value={2500}>2500 ms</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#1F2E4A]">
            <button
              type="button"
              onClick={() => setConfigModalOpen(false)}
              className="rounded-lg border border-[#1F2E4A] px-4 py-2 text-xs font-medium text-slate-300 hover:bg-[#162136] transition-colors whitespace-nowrap shrink-0"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={testing}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
              {enabled ? 'Save & Test Connection' : 'Save Demo Mode Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
