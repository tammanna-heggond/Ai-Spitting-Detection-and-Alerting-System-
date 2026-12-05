import {
  AlertFilterParams,
  BackendActionResponse,
  BackendConfig,
  BoundingBox,
  DetectionEvent,
  FrameAnalysisResponse,
} from '../types/detection';

/**
 * Modular AI Backend Integration Layer
 * ------------------------------------
 * Designed to connect seamlessly to a Python FastAPI or Flask computer vision
 * service (e.g., YOLOv8 + temporal action classifier).
 *
 * Expected Backend Endpoints:
 *   GET  /api/health                  -> { status: "ok", model_loaded: boolean, model_name?: string }
 *   POST /api/monitoring/start        -> { camera_id: string, confidence_threshold: number }
 *   POST /api/monitoring/stop         -> { camera_id: string }
 *   POST /api/detect/frame            -> { camera_id: string, image_base64: string, confidence_threshold: number }
 *   GET  /api/detect/results/:camId   -> { camera_id: string, detections: BoundingBox[], timestamp: string }
 *   GET  /api/alerts/history          -> { events: DetectionEvent[] }
 *
 * When backend integration is disabled or unreachable, every function fails
 * safely and explicitly reports DEMO_MODE rather than fabricating live results.
 */

const REQUEST_TIMEOUT_MS = 4500;

function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * 1. Check health & model readiness of the Python FastAPI/Flask AI backend.
 */
export async function checkBackendHealth(
  config: BackendConfig
): Promise<{ connected: boolean; message: string; modelName?: string }> {
  if (!config.enabled || !config.apiBaseUrl.trim()) {
    return {
      connected: false,
      message: 'Backend connection is disabled. Operating in transparent Demo Mode.',
    };
  }

  const endpoint = `${normalizeBaseUrl(config.apiBaseUrl)}/api/health`;
  try {
    const response = await fetchWithTimeout(endpoint, { method: 'GET' });
    if (!response.ok) {
      return {
        connected: false,
        message: `Backend responded with HTTP ${response.status}. Falling back to Demo Mode.`,
      };
    }
    const data = (await response.json()) as {
      status?: string;
      model_loaded?: boolean;
      model_name?: string;
    };
    return {
      connected: true,
      modelName: data.model_name ?? 'Custom CV Model',
      message: data.model_loaded
        ? `Connected to AI backend (${data.model_name ?? 'Model Loaded'}).`
        : 'Connected to backend server, waiting for detection weights to initialize.',
    };
  } catch {
    return {
      connected: false,
      message: `Unable to reach ${endpoint}. Ensure your FastAPI/Flask server is running with CORS enabled.`,
    };
  }
}

/**
 * 2. Start camera monitoring session on the AI backend.
 */
export async function startCameraMonitoring(
  cameraId: string,
  config: BackendConfig
): Promise<BackendActionResponse> {
  if (!config.enabled || !config.apiBaseUrl.trim()) {
    return {
      ok: true,
      mode: 'DEMO_MODE',
      message: 'Monitoring preview started in Demo Mode (no Python AI backend connected).',
      sessionId: `demo-session-${Date.now()}`,
    };
  }

  const endpoint = `${normalizeBaseUrl(config.apiBaseUrl)}/api/monitoring/start`;
  try {
    const response = await fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        camera_id: cameraId,
        confidence_threshold: config.confidenceThreshold,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = (await response.json()) as { session_id?: string; message?: string };
    return {
      ok: true,
      mode: 'LIVE_BACKEND',
      sessionId: payload.session_id,
      message: payload.message ?? `AI backend monitoring started for ${cameraId}.`,
    };
  } catch {
    return {
      ok: false,
      mode: 'DEMO_MODE',
      message: `Backend unreachable at ${endpoint}. Continuing local camera preview in Demo Mode.`,
    };
  }
}

/**
 * 3. Stop camera monitoring session on the AI backend.
 */
export async function stopCameraMonitoring(
  cameraId: string,
  config: BackendConfig
): Promise<BackendActionResponse> {
  if (!config.enabled || !config.apiBaseUrl.trim()) {
    return {
      ok: true,
      mode: 'DEMO_MODE',
      message: `Local preview stopped for ${cameraId}.`,
    };
  }

  const endpoint = `${normalizeBaseUrl(config.apiBaseUrl)}/api/monitoring/stop`;
  try {
    const response = await fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ camera_id: cameraId }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return {
      ok: true,
      mode: 'LIVE_BACKEND',
      message: `AI backend monitoring stopped for ${cameraId}.`,
    };
  } catch {
    return {
      ok: false,
      mode: 'DEMO_MODE',
      message: `Stopped locally (backend server could not be contacted).`,
    };
  }
}

/**
 * 4. Send a captured video frame (base64 JPEG) to the AI backend for spitting inference.
 */
export async function sendVideoFrameForAnalysis(
  cameraId: string,
  frameBase64: string,
  config: BackendConfig
): Promise<FrameAnalysisResponse> {
  const now = new Date().toISOString();

  if (!config.enabled || !config.apiBaseUrl.trim()) {
    return {
      mode: 'DEMO_MODE',
      backendConnected: false,
      timestamp: now,
      cameraId,
      detections: [],
      message:
        'Demo Mode active: Frame captured locally, but no trained AI backend is connected to perform real inference.',
    };
  }

  const startedAt = performance.now();
  const endpoint = `${normalizeBaseUrl(config.apiBaseUrl)}/api/detect/frame`;

  try {
    const response = await fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        camera_id: cameraId,
        image_base64: frameBase64,
        confidence_threshold: config.confidenceThreshold,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      detections?: BoundingBox[];
      timestamp?: string;
      message?: string;
    };

    const latencyMs = Math.round(performance.now() - startedAt);
    const detections = Array.isArray(data.detections) ? data.detections : [];

    return {
      mode: 'LIVE_BACKEND',
      backendConnected: true,
      timestamp: data.timestamp ?? now,
      cameraId,
      detections,
      latencyMs,
      message:
        data.message ??
        (detections.length > 0
          ? `Received ${detections.length} detection(s) from AI backend (${latencyMs} ms).`
          : `Frame analyzed (${latencyMs} ms) — no spitting activity detected.`),
    };
  } catch {
    return {
      mode: 'DEMO_MODE',
      backendConnected: false,
      timestamp: now,
      cameraId,
      detections: [],
      message: `Could not send frame to ${endpoint}. Verify your Python FastAPI/Flask server is running.`,
    };
  }
}

/**
 * 5. Poll latest detection results for a given camera ID from the AI backend.
 */
export async function receiveDetectionResults(
  cameraId: string,
  config: BackendConfig
): Promise<FrameAnalysisResponse> {
  const now = new Date().toISOString();

  if (!config.enabled || !config.apiBaseUrl.trim()) {
    return {
      mode: 'DEMO_MODE',
      backendConnected: false,
      timestamp: now,
      cameraId,
      detections: [],
      message: 'Demo Mode: No live backend detection stream connected.',
    };
  }

  const endpoint = `${normalizeBaseUrl(config.apiBaseUrl)}/api/detect/results/${encodeURIComponent(cameraId)}`;
  try {
    const response = await fetchWithTimeout(endpoint, { method: 'GET' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = (await response.json()) as {
      detections?: BoundingBox[];
      timestamp?: string;
    };
    return {
      mode: 'LIVE_BACKEND',
      backendConnected: true,
      timestamp: data.timestamp ?? now,
      cameraId,
      detections: Array.isArray(data.detections) ? data.detections : [],
      message: 'Synchronized detection results from AI backend.',
    };
  } catch {
    return {
      mode: 'DEMO_MODE',
      backendConnected: false,
      timestamp: now,
      cameraId,
      detections: [],
      message: `Failed to fetch detection results from ${endpoint}.`,
    };
  }
}

/**
 * 6. Fetch alert & detection history from the backend (falls back to localStorage demo records).
 */
export async function fetchAlertHistory(
  filters: AlertFilterParams,
  config: BackendConfig,
  localFallbackEvents: DetectionEvent[]
): Promise<{
  mode: 'LIVE_BACKEND' | 'DEMO_MODE';
  events: DetectionEvent[];
  message: string;
}> {
  if (!config.enabled || !config.apiBaseUrl.trim()) {
    return {
      mode: 'DEMO_MODE',
      events: localFallbackEvents,
      message: 'Showing locally stored demo detection records.',
    };
  }

  const params = new URLSearchParams();
  if (filters.cameraId && filters.cameraId !== 'all') params.set('camera_id', filters.cameraId);
  if (filters.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters.severity && filters.severity !== 'all') params.set('severity', filters.severity);

  const query = params.toString();
  const endpoint = `${normalizeBaseUrl(config.apiBaseUrl)}/api/alerts/history${query ? `?${query}` : ''}`;

  try {
    const response = await fetchWithTimeout(endpoint, { method: 'GET' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = (await response.json()) as { events?: DetectionEvent[] };
    if (Array.isArray(data.events)) {
      return {
        mode: 'LIVE_BACKEND',
        events: data.events,
        message: `Loaded ${data.events.length} records from AI backend.`,
      };
    }
    throw new Error('Unexpected response format');
  } catch {
    return {
      mode: 'DEMO_MODE',
      events: localFallbackEvents,
      message: 'Backend unavailable — displaying local demo records.',
    };
  }
}
