import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";

const backendBaseUrl =
  process.env.BACKEND_URL ?? process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:8000";

export interface OverviewPayload {
  registered_workers: number;
  active_alerts: number;
  synced_records_today: number;
  high_risk_workers: number;
  alert_feed: Array<{
    id: string;
    message: string;
    severity: string;
    location_id: string;
    created_at: number;
  }>;
  recent_activity: Array<{
    id: string;
    kind: string;
    worker_id: string;
    timestamp: number;
    sync_status: string;
  }>;
}

export interface DistrictHeatmapItem {
  district_id: string;
  workers_count: number;
  cases_count: number;
  top_symptoms: Array<{ symptom: string; count: number }>;
  outbreak_clusters: number;
}

export interface AlertItem {
  id: string;
  type: string;
  message: string;
  severity: string;
  location_id: string;
  read: number;
  created_at: number;
  pushed_to_idsp: number;
}

export interface WorkerSearchItem {
  id: string;
  name: string;
  phone: string;
  abdm_health_id: string;
  location_id: string;
  occupation_type: string;
}

export interface WorkerTimelineItem {
  id: string;
  type: string;
  summary: string;
  timestamp: number;
  sync_status: string;
}

export interface FhirEverythingBundle {
  resourceType?: string;
  type?: string;
  total?: number;
  entry?: Array<{
    resource?: {
      id?: string;
      resourceType?: string;
      status?: string;
      meta?: { lastUpdated?: string };
    };
  }>;
}

async function authHeaders(): Promise<HeadersInit> {
  const session = await getServerSession(authOptions);
  const token = session?.accessToken;
  if (!token) {
    return { "Content-Type": "application/json" };
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchOverview(): Promise<OverviewPayload> {
  const response = await fetch(`${backendBaseUrl}/api/v1/surveillance/overview`, {
    headers: await authHeaders(),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Failed to load overview");
  }
  return (await response.json()) as OverviewPayload;
}

export async function fetchHeatmap(): Promise<DistrictHeatmapItem[]> {
  const response = await fetch(`${backendBaseUrl}/api/v1/surveillance/heatmap`, {
    headers: await authHeaders(),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Failed to load heatmap");
  }
  return (await response.json()) as DistrictHeatmapItem[];
}

export async function fetchAlerts(): Promise<AlertItem[]> {
  const response = await fetch(`${backendBaseUrl}/api/v1/surveillance/alerts`, {
    headers: await authHeaders(),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Failed to load alerts");
  }
  return (await response.json()) as AlertItem[];
}

export async function pushAlertToIdsp(alertId: string): Promise<void> {
  const response = await fetch(`${backendBaseUrl}/api/v1/surveillance/push-idsp/${alertId}`, {
    method: "POST",
    headers: await authHeaders(),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Failed to push alert to IDSP");
  }
}

export async function sendSmsBlast(alertId: string): Promise<void> {
  const response = await fetch(`${backendBaseUrl}/api/v1/surveillance/sms-blast/${alertId}`, {
    method: "POST",
    headers: await authHeaders(),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Failed to send SMS blast");
  }
}

export async function searchWorkers(query: string): Promise<WorkerSearchItem[]> {
  const params = new URLSearchParams();
  if (query.trim()) {
    params.set("query", query.trim());
  }

  const response = await fetch(`${backendBaseUrl}/api/v1/reports/workers/search?${params.toString()}`, {
    headers: await authHeaders(),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Failed to search workers");
  }
  return (await response.json()) as WorkerSearchItem[];
}

export async function fetchWorkerTimeline(workerId: string): Promise<WorkerTimelineItem[]> {
  const response = await fetch(`${backendBaseUrl}/api/v1/reports/worker/${workerId}/timeline`, {
    headers: await authHeaders(),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Failed to fetch worker timeline");
  }
  return (await response.json()) as WorkerTimelineItem[];
}

export async function fetchPatientEverything(healthId: string): Promise<FhirEverythingBundle> {
  const response = await fetch(`${backendBaseUrl}/api/v1/fhir/patients/${encodeURIComponent(healthId)}/everything`, {
    headers: await authHeaders(),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Failed to fetch patient FHIR bundle");
  }
  return (await response.json()) as FhirEverythingBundle;
}

export const dashboardConfig = {
  backendBaseUrl,
};
