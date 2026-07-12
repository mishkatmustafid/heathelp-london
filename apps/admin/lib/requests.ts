import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { adminEnv, hasSupabaseAdminEnv } from "./env";
import { demoRequests, requestStatuses } from "./demo-data";

export const intakeRequestSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  customerPhone: z.string().trim().min(7).max(30),
  postcode: z.string().trim().min(2).max(12),
  requestType: z.string().trim().min(3).max(40),
  pickupLocation: z.string().trim().min(3).max(160),
  dropoffLocation: z.string().trim().min(3).max(160),
  itemList: z.string().trim().min(3).max(500),
  preferredTimeWindow: z.string().trim().min(2).max(80),
  customerNotes: z.string().trim().max(400).optional().default(""),
  confirmSafety: z.boolean().refine((value) => value, {
    message: "Safety rules must be confirmed."
  })
});

export type IntakeRequestInput = z.infer<typeof intakeRequestSchema>;
export type RequestStatus = (typeof requestStatuses)[number];

export interface DashboardRequest {
  id: string;
  trackingCode: string;
  customerName: string;
  customerPhone: string | null;
  requestType: string;
  pickupLocation: string;
  dropoffLocation: string;
  postcode: string;
  itemList: string;
  preferredTimeWindow: string;
  customerNotes: string | null;
  riskLevel: string;
  status: RequestStatus | string;
  runnerName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingResponse extends DashboardRequest {
  routeSummary: string;
}

function createServiceClient() {
  if (!hasSupabaseAdminEnv()) {
    return null;
  }

  return createClient(adminEnv.publicSupabaseUrl, adminEnv.serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}

function mapRowToDashboardRequest(row: Record<string, unknown>): DashboardRequest {
  return {
    id: String(row.id),
    trackingCode: String(row.tracking_code),
    customerName: String(row.customer_name),
    customerPhone: row.customer_phone ? String(row.customer_phone) : null,
    requestType: String(row.request_type),
    pickupLocation: String(row.pickup_location),
    dropoffLocation: String(row.dropoff_location),
    postcode: String(row.postcode),
    itemList: String(row.item_list),
    preferredTimeWindow: String(row.preferred_time_window),
    customerNotes: row.customer_notes ? String(row.customer_notes) : null,
    riskLevel: String(row.risk_level),
    status: String(row.status),
    runnerName: row.runner_name ? String(row.runner_name) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function generateTrackingCode() {
  return `HTL-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

export function formatRouteSummary(request: DashboardRequest) {
  return `${request.pickupLocation} -> ${request.dropoffLocation}`;
}

export async function listRequests(): Promise<DashboardRequest[]> {
  const client = createServiceClient();
  if (!client) {
    return [...demoRequests].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  }

  const { data, error } = await client
    .from("errand_requests")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load requests: ${error.message}`);
  }

  return (data ?? []).map((row) => mapRowToDashboardRequest(row as Record<string, unknown>));
}

export async function createIntakeRequest(input: IntakeRequestInput) {
  const client = createServiceClient();
  if (!client) {
    throw new Error("Supabase admin credentials are missing. Configure env vars before accepting live requests.");
  }

  const trackingCode = generateTrackingCode();

  const { data, error } = await client
    .from("errand_requests")
    .insert({
      tracking_code: trackingCode,
      customer_name: input.customerName,
      customer_phone: input.customerPhone,
      request_type: input.requestType,
      pickup_location: input.pickupLocation,
      dropoff_location: input.dropoffLocation,
      postcode: input.postcode,
      item_list: input.itemList,
      preferred_time_window: input.preferredTimeWindow,
      customer_notes: input.customerNotes,
      status: "pending_review",
      risk_level: "low"
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Failed to create request: ${error?.message ?? "unknown error"}`);
  }

  await client.from("request_events").insert({
    request_id: data.id,
    actor_id: null,
    actor_name: "system",
    event_type: "submitted",
    event_note: "Request submitted through public intake."
  });

  return mapRowToDashboardRequest(data as Record<string, unknown>);
}

export async function findRequestByTrackingCode(trackingCode: string): Promise<TrackingResponse | null> {
  const client = createServiceClient();
  if (!client) {
    const demo = demoRequests.find((request) => request.trackingCode === trackingCode);
    return demo ? { ...demo, routeSummary: formatRouteSummary(demo) } : null;
  }

  const { data, error } = await client
    .from("errand_requests")
    .select("*")
    .eq("tracking_code", trackingCode)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch request: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  const request = mapRowToDashboardRequest(data as Record<string, unknown>);
  return {
    ...request,
    routeSummary: formatRouteSummary(request)
  };
}

export async function updateReviewDecision(input: {
  requestId: string;
  decision: "approved" | "rejected";
  adminNotes?: string;
}) {
  const client = createServiceClient();
  if (!client) {
    throw new Error("Supabase admin credentials are missing.");
  }

  const { error } = await client
    .from("errand_requests")
    .update({
      status: input.decision,
      admin_notes: input.adminNotes?.trim() || null
    })
    .eq("id", input.requestId);

  if (error) {
    throw new Error(`Failed to update request review: ${error.message}`);
  }

  await client.from("request_events").insert({
    request_id: input.requestId,
    actor_id: null,
    actor_name: "admin",
    event_type: input.decision,
    event_note: input.adminNotes?.trim() || `Request ${input.decision}.`
  });
}

export async function assignRunner(input: {
  requestId: string;
  runnerName: string;
  adminNotes?: string;
}) {
  const client = createServiceClient();
  if (!client) {
    throw new Error("Supabase admin credentials are missing.");
  }

  const runnerName = input.runnerName.trim();
  const { error } = await client
    .from("errand_requests")
    .update({
      runner_name: runnerName || null,
      status: runnerName ? "assigned" : "approved",
      admin_notes: input.adminNotes?.trim() || null
    })
    .eq("id", input.requestId);

  if (error) {
    throw new Error(`Failed to assign runner: ${error.message}`);
  }

  await client.from("request_events").insert({
    request_id: input.requestId,
    actor_id: null,
    actor_name: "admin",
    event_type: runnerName ? "assigned" : "unassigned",
    event_note: runnerName ? `Runner assigned: ${runnerName}` : "Runner cleared."
  });
}

export async function updateRequestStatus(input: {
  requestId: string;
  status: RequestStatus;
  runnerName?: string;
}) {
  const client = createServiceClient();
  if (!client) {
    throw new Error("Supabase admin credentials are missing.");
  }

  const patch: Record<string, string | null> = {
    status: input.status
  };

  if (input.runnerName !== undefined) {
    patch.runner_name = input.runnerName.trim() || null;
  }

  const { error } = await client.from("errand_requests").update(patch).eq("id", input.requestId);
  if (error) {
    throw new Error(`Failed to update request status: ${error.message}`);
  }

  await client.from("request_events").insert({
    request_id: input.requestId,
    actor_id: null,
    actor_name: input.runnerName?.trim() || "runner",
    event_type: input.status,
    event_note: `Status changed to ${input.status}.`
  });
}
