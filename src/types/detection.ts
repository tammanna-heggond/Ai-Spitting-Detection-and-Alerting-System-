export type DetectionStatus = 'confirmed' | 'pending' | 'dismissed';

export type AlertSeverity = 'high' | 'medium' | 'low';

export type CameraConnectionStatus = 'online' | 'standby' | 'offline';

export type BackendConnectionMode = 'demo' | 'connected' | 'checking' | 'error';

export interface BoundingBox {
  /** Normalized coordinates (0 to 1) relative to video frame dimensions */
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  confidence: number;
  isDemo?: boolean;
}

export interface DetectionEvent {
  id: string;
  timestamp: string; // ISO string
  cameraId: string;
  cameraName: string;
  location: string;
  zone: string;
  status: DetectionStatus;
  severity: AlertSeverity;
  confidence: number; // 0 to 100
  acknowledged: boolean;
  acknowledgedAt?: string;
  reviewerNote?: string;
  boundingBox?: BoundingBox;
  isDemoData: boolean;
  sourceType: 'demo-feed' | 'webcam' | 'uploaded-video' | 'backend-stream';
}

export interface CameraFeed {
  id: string;
  name: string;
  location: string;
  zone: string;
  resolution: string;
  fps: number;
  status: CameraConnectionStatus;
  previewImage?: string;
  sampleBoxes: BoundingBox[];
}

export interface BackendConfig {
  apiBaseUrl: string;
  confidenceThreshold: number; // 0.40 - 0.95
  frameIntervalMs: number; // e.g., 1000ms
  autoAlertEnabled: boolean;
  enabled: boolean;
}

export interface FrameAnalysisResponse {
  mode: 'LIVE_BACKEND' | 'DEMO_MODE';
  backendConnected: boolean;
  timestamp: string;
  cameraId: string;
  detections: BoundingBox[];
  latencyMs?: number;
  message: string;
}

export interface BackendActionResponse {
  ok: boolean;
  mode: 'LIVE_BACKEND' | 'DEMO_MODE';
  message: string;
  sessionId?: string;
}

export interface AlertFilterParams {
  cameraId?: string;
  status?: DetectionStatus | 'all';
  severity?: AlertSeverity | 'all';
  acknowledged?: 'all' | 'acknowledged' | 'unacknowledged';
  dateRange?: 'all' | 'today' | '7d' | '14d';
  search?: string;
}
