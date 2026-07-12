"use server";

import { revalidatePath } from "next/cache";
import { isDashboardUnlocked } from "../lib/env";
import { requestStatuses } from "../lib/demo-data";
import { assignRunner, updateRequestStatus, updateReviewDecision } from "../lib/requests";

function assertDashboardKey(formData: FormData) {
  const key = String(formData.get("key") ?? "");
  if (!isDashboardUnlocked(key)) {
    throw new Error("Invalid admin dashboard key.");
  }

  return key;
}

export async function reviewRequestAction(formData: FormData) {
  assertDashboardKey(formData);
  const requestId = String(formData.get("requestId") ?? "");
  const decision = String(formData.get("decision") ?? "") as "approved" | "rejected";
  const adminNotes = String(formData.get("adminNotes") ?? "");

  if (!requestId || !["approved", "rejected"].includes(decision)) {
    throw new Error("Request review payload is incomplete.");
  }

  await updateReviewDecision({ requestId, decision, adminNotes });
  revalidatePath("/");
}

export async function assignRunnerAction(formData: FormData) {
  assertDashboardKey(formData);
  const requestId = String(formData.get("requestId") ?? "");
  const runnerName = String(formData.get("runnerName") ?? "");
  const adminNotes = String(formData.get("adminNotes") ?? "");

  if (!requestId) {
    throw new Error("Runner assignment payload is incomplete.");
  }

  await assignRunner({ requestId, runnerName, adminNotes });
  revalidatePath("/");
}

export async function updateRunnerStatusAction(formData: FormData) {
  assertDashboardKey(formData);
  const requestId = String(formData.get("requestId") ?? "");
  const status = String(formData.get("status") ?? "");
  const runnerName = String(formData.get("runnerName") ?? "");

  if (!requestId || !requestStatuses.includes(status as (typeof requestStatuses)[number])) {
    throw new Error("Status update payload is incomplete.");
  }

  await updateRequestStatus({
    requestId,
    status: status as (typeof requestStatuses)[number],
    runnerName
  });
  revalidatePath("/");
}
