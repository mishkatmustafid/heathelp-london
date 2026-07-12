import { mobileEnv } from "./env";
import type { MobileRequestFormValues } from "./request-schema";

export interface IntakeResult {
  trackingCode: string;
  status: string;
  requestId: string;
}

export interface TrackingResult {
  trackingCode: string;
  requestType: string;
  itemList: string;
  preferredTimeWindow: string;
  status: string;
  runnerName: string | null;
  updatedAt: string;
  routeSummary: string;
}

function ensureApiUrl() {
  if (!mobileEnv.adminApiUrl) {
    throw new Error("EXPO_PUBLIC_ADMIN_API_URL is not configured.");
  }

  return mobileEnv.adminApiUrl;
}

export async function submitRequest(values: MobileRequestFormValues): Promise<IntakeResult> {
  const adminApiUrl = ensureApiUrl();
  const response = await fetch(`${adminApiUrl}/api/intake`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(values)
  });

  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(result.error ?? "Unable to submit the request.");
  }

  return {
    trackingCode: result.trackingCode,
    status: result.status,
    requestId: result.requestId
  };
}

export async function fetchTracking(trackingCode: string): Promise<TrackingResult> {
  const adminApiUrl = ensureApiUrl();
  const response = await fetch(`${adminApiUrl}/api/requests/${trackingCode}`);
  const result = await response.json();

  if (!response.ok || !result.ok) {
    throw new Error(result.error ?? "Unable to fetch request tracking.");
  }

  return result.request as TrackingResult;
}
