import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_BACKEND_CONFIG,
  DEMO_CAMERAS,
  createInitialDemoEvents,
} from '../data/demoData';
import { checkBackendHealth } from '../services/aiBackendService';
import {
  AlertSeverity,
  BackendConfig,
  BackendConnectionMode,
  BoundingBox,
  CameraFeed,
  DetectionEvent,
  DetectionStatus,
} from '../types/detection';

const STORAGE_EVENTS_KEY = 'hygiene_vision_events_v1';
const STORAGE_BACKEND_KEY = 'hygiene_vision_backend_config_v1';

interface DetectionContextValue {
  events: DetectionEvent[];
  cameras: CameraFeed[];
  backendConfig: BackendConfig;
  connectionMode: BackendConnectionMode;
  connectionMessage: string;
  backendModelName: string | null;
  isLoadingData: boolean;
  dataError: string | null;
  isConfigModalOpen: boolean;
  setConfigModalOpen: (open: boolean) => void;
  acknowledgeAlert: (eventId: string, reviewerNote?: string) => void;
  updateEventStatus: (eventId: string, status: DetectionStatus, reviewerNote?: string) => void;
  addDetectionEvent: (params: {
    cameraId: string;
    confidence: number;
    boundingBox?: BoundingBox;
    isDemoData: boolean;
    sourceType: DetectionEvent['sourceType'];
    severity?: AlertSeverity;
  }) => DetectionEvent;
  deleteEvent: (eventId: string) => void;
  resetDemoData: () => void;
  refreshData: () => void;
  updateBackendConfig: (partial: Partial<BackendConfig>) => void;
  testBackendConnection: (overrideConfig?: BackendConfig) => Promise<boolean>;
}

const DetectionContext = createContext<DetectionContextValue | undefined>(undefined);

function loadStoredEvents(): DetectionEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_EVENTS_KEY);
    if (!raw) return createInitialDemoEvents();
    const parsed = JSON.parse(raw) as DetectionEvent[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return createInitialDemoEvents();
  } catch {
    return createInitialDemoEvents();
  }
}

function loadStoredBackendConfig(): BackendConfig {
  try {
    const raw = localStorage.getItem(STORAGE_BACKEND_KEY);
    if (!raw) return DEFAULT_BACKEND_CONFIG;
    const parsed = JSON.parse(raw) as Partial<BackendConfig>;
    return {
      ...DEFAULT_BACKEND_CONFIG,
      ...parsed,
    };
  } catch {
    return DEFAULT_BACKEND_CONFIG;
  }
}

export function DetectionProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<DetectionEvent[]>(loadStoredEvents);
  const [cameras] = useState<CameraFeed[]>(DEMO_CAMERAS);
  const [backendConfig, setBackendConfig] = useState<BackendConfig>(loadStoredBackendConfig);
  const [connectionMode, setConnectionMode] = useState<BackendConnectionMode>('demo');
  const [connectionMessage, setConnectionMessage] = useState<string>(
    'Operating in Demo Mode using local browser storage. Connect a Python FastAPI or Flask backend for live CV inference.'
  );
  const [backendModelName, setBackendModelName] = useState<string | null>(null);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [isConfigModalOpen, setConfigModalOpen] = useState<boolean>(false);

  // Persist events to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(events));
      setDataError(null);
    } catch {
      setDataError('Browser storage quota exceeded. Recent changes could not be saved.');
    }
  }, [events]);

  // Persist backend config to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BACKEND_KEY, JSON.stringify(backendConfig));
    } catch {
      // Ignore storage failures for config
    }
  }, [backendConfig]);

  const testBackendConnection = useCallback(
    async (overrideConfig?: BackendConfig): Promise<boolean> => {
      const targetConfig = overrideConfig ?? backendConfig;
      if (!targetConfig.enabled) {
        setConnectionMode('demo');
        setBackendModelName(null);
        setConnectionMessage(
          'Operating in Demo Mode using local browser storage. Enable backend integration to connect FastAPI or Flask.'
        );
        return false;
      }

      setConnectionMode('checking');
      const result = await checkBackendHealth(targetConfig);
      if (result.connected) {
        setConnectionMode('connected');
        setBackendModelName(result.modelName ?? 'Python CV Model');
        setConnectionMessage(result.message);
        return true;
      } else {
        setConnectionMode('error');
        setBackendModelName(null);
        setConnectionMessage(result.message);
        return false;
      }
    },
    [backendConfig]
  );

  // Check backend health once on mount if user previously enabled it
  useEffect(() => {
    if (backendConfig.enabled) {
      void testBackendConnection(backendConfig);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const acknowledgeAlert = useCallback((eventId: string, reviewerNote?: string) => {
    setEvents((prev) =>
      prev.map((event) =>
        event.id === eventId
          ? {
              ...event,
              acknowledged: true,
              acknowledgedAt: new Date().toISOString(),
              reviewerNote: reviewerNote?.trim() ? reviewerNote.trim() : event.reviewerNote,
            }
          : event
      )
    );
  }, []);

  const updateEventStatus = useCallback(
    (eventId: string, status: DetectionStatus, reviewerNote?: string) => {
      setEvents((prev) =>
        prev.map((event) =>
          event.id === eventId
            ? {
                ...event,
                status,
                acknowledged: status !== 'pending' ? true : event.acknowledged,
                acknowledgedAt:
                  status !== 'pending' && !event.acknowledgedAt
                    ? new Date().toISOString()
                    : event.acknowledgedAt,
                reviewerNote: reviewerNote?.trim() ? reviewerNote.trim() : event.reviewerNote,
              }
            : event
        )
      );
    },
    []
  );

  const addDetectionEvent = useCallback(
    (params: {
      cameraId: string;
      confidence: number;
      boundingBox?: BoundingBox;
      isDemoData: boolean;
      sourceType: DetectionEvent['sourceType'];
      severity?: AlertSeverity;
    }): DetectionEvent => {
      const cam = cameras.find((c) => c.id === params.cameraId) ?? cameras[0];
      const nextNum = Math.floor(1000 + Math.random() * 8999);
      const computedSeverity: AlertSeverity =
        params.severity ??
        (params.confidence >= 85 ? 'high' : params.confidence >= 72 ? 'medium' : 'low');

      const newEvent: DetectionEvent = {
        id: `EVT-${new Date().getFullYear()}-${nextNum}`,
        timestamp: new Date().toISOString(),
        cameraId: cam.id,
        cameraName: cam.name,
        location: cam.location,
        zone: cam.zone,
        status: 'pending',
        severity: computedSeverity,
        confidence: Number(params.confidence.toFixed(1)),
        acknowledged: false,
        boundingBox: params.boundingBox,
        isDemoData: params.isDemoData,
        sourceType: params.sourceType,
      };

      setEvents((prev) => [newEvent, ...prev]);
      return newEvent;
    },
    [cameras]
  );

  const deleteEvent = useCallback((eventId: string) => {
    setEvents((prev) => prev.filter((item) => item.id !== eventId));
  }, []);

  const resetDemoData = useCallback(() => {
    setIsLoadingData(true);
    window.setTimeout(() => {
      const fresh = createInitialDemoEvents();
      setEvents(fresh);
      setIsLoadingData(false);
    }, 260);
  }, []);

  const refreshData = useCallback(() => {
    setIsLoadingData(true);
    window.setTimeout(() => {
      setIsLoadingData(false);
    }, 260);
  }, []);

  const updateBackendConfig = useCallback((partial: Partial<BackendConfig>) => {
    setBackendConfig((prev) => {
      const updated = { ...prev, ...partial };
      if (!updated.enabled) {
        setConnectionMode('demo');
        setBackendModelName(null);
        setConnectionMessage(
          'Operating in Demo Mode using local browser storage. Enable backend integration to connect FastAPI or Flask.'
        );
      }
      return updated;
    });
  }, []);

  const value = useMemo<DetectionContextValue>(
    () => ({
      events,
      cameras,
      backendConfig,
      connectionMode,
      connectionMessage,
      backendModelName,
      isLoadingData,
      dataError,
      isConfigModalOpen,
      setConfigModalOpen,
      acknowledgeAlert,
      updateEventStatus,
      addDetectionEvent,
      deleteEvent,
      resetDemoData,
      refreshData,
      updateBackendConfig,
      testBackendConnection,
    }),
    [
      events,
      cameras,
      backendConfig,
      connectionMode,
      connectionMessage,
      backendModelName,
      isLoadingData,
      dataError,
      isConfigModalOpen,
      acknowledgeAlert,
      updateEventStatus,
      addDetectionEvent,
      deleteEvent,
      resetDemoData,
      refreshData,
      updateBackendConfig,
      testBackendConnection,
    ]
  );

  return <DetectionContext.Provider value={value}>{children}</DetectionContext.Provider>;
}

export function useDetections(): DetectionContextValue {
  const ctx = useContext(DetectionContext);
  if (!ctx) {
    throw new Error('useDetections must be used within DetectionProvider');
  }
  return ctx;
}
