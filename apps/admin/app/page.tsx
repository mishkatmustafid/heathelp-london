import Link from "next/link";
import { assignRunnerAction, reviewRequestAction, updateRunnerStatusAction } from "./actions";
import { adminEnv, hasSupabaseAdminEnv, isDashboardUnlocked } from "../lib/env";
import { listRequests } from "../lib/requests";
import { requestStatuses, statusOrder } from "../lib/demo-data";

interface HomePageProps {
  searchParams: Promise<{
    key?: string;
  }>;
}

function badgeColor(status: string) {
  if (status === "pending_review") return "#9a3412";
  if (status === "approved") return "#c2410c";
  if (status === "assigned") return "#ea580c";
  if (status === "completed") return "#15803d";
  if (status === "rejected") return "#b91c1c";
  return "#7c2d12";
}

export default async function AdminHomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const key = params.key ?? "";
  const unlocked = isDashboardUnlocked(key);
  const requests = await listRequests();
  const liveBackend = hasSupabaseAdminEnv();

  if (!unlocked) {
    return (
      <main style={{ padding: "2rem", display: "grid", gap: "1.5rem", maxWidth: "860px", margin: "0 auto" }}>
        <section
          style={{
            background: "var(--panel)",
            border: "1px solid var(--border)",
            borderRadius: "24px",
            padding: "1.5rem",
            display: "grid",
            gap: "0.8rem"
          }}
        >
          <span style={{ color: "var(--accent)", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Private dispatch console
          </span>
          <h1 style={{ margin: 0, fontSize: "2.2rem" }}>HeatHelp Admin Dashboard</h1>
          <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.6 }}>
            This page is locked behind `ADMIN_DASHBOARD_SECRET` so the live Vercel deployment can stay simple while you are
            still moving fast.
          </p>
        </section>

        <section
          style={{
            background: "var(--panel)",
            border: "1px solid var(--border)",
            borderRadius: "24px",
            padding: "1.5rem",
            display: "grid",
            gap: "1rem"
          }}
        >
          <div style={{ fontWeight: 700 }}>How to unlock</div>
          <ol style={{ margin: 0, paddingLeft: "1.25rem", color: "var(--muted)", lineHeight: 1.7 }}>
            <li>Set `ADMIN_DASHBOARD_SECRET` in local env or Vercel.</li>
            <li>Open the dashboard with `?key=YOUR_SECRET` appended to the URL.</li>
            <li>Keep the dashboard URL private until proper auth is added.</li>
          </ol>
          {adminEnv.dashboardSecret ? (
            <Link href={`/?key=${adminEnv.dashboardSecret}`} style={{ color: "var(--accent)", fontWeight: 700 }}>
              Open unlocked dashboard locally
            </Link>
          ) : (
            <div style={{ color: "var(--muted)" }}>No local dashboard secret is configured yet.</div>
          )}
          <Link href="/request" style={{ color: "var(--accent)", fontWeight: 700 }}>
            Open the public request page
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main style={{ padding: "2rem", display: "grid", gap: "1.5rem" }}>
      <section
        style={{
          background: "var(--panel)",
          border: "1px solid var(--border)",
          borderRadius: "24px",
          padding: "1.5rem",
          display: "grid",
          gap: "0.6rem"
        }}
      >
        <span style={{ color: "var(--accent)", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Dispatch console
        </span>
        <h1 style={{ margin: 0, fontSize: "2.2rem" }}>HeatHelp Admin Dashboard</h1>
        <p style={{ margin: 0, color: "var(--muted)", maxWidth: "62ch", lineHeight: 1.6 }}>
          Review requests, assign runners, and drive the full flow from a Vercel-hosted URL.
        </p>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          <Link href="/request" style={{ color: "var(--accent)", fontWeight: 700 }}>
            Public intake form
          </Link>
          <span style={{ color: liveBackend ? "#15803d" : "#b45309", fontWeight: 700 }}>
            {liveBackend ? "Live Supabase mode" : "Demo mode until env vars are set"}
          </span>
        </div>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem" }}>
        {statusOrder.map((status) => {
          const count = requests.filter((request) => request.status === status).length;
          return (
            <article
              key={status}
              style={{
                background: "var(--panel-soft)",
                border: "1px solid var(--border)",
                borderRadius: "20px",
                padding: "1rem"
              }}
            >
              <div style={{ color: "var(--muted)", fontSize: "0.9rem", textTransform: "capitalize" }}>{status.replaceAll("_", " ")}</div>
              <div style={{ fontSize: "2rem", fontWeight: 800 }}>{count}</div>
            </article>
          );
        })}
      </section>

      <section style={{ display: "grid", gap: "1rem" }}>
        {requests.map((request) => (
          <article
            key={request.id}
            style={{
              background: "var(--panel)",
              border: "1px solid var(--border)",
              borderRadius: "24px",
              padding: "1.5rem",
              display: "grid",
              gap: "1rem"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
              <div style={{ display: "grid", gap: "0.35rem" }}>
                <strong style={{ fontSize: "1.1rem" }}>{request.customerName}</strong>
                <span style={{ color: "var(--muted)" }}>{request.requestType}</span>
                <span style={{ color: "var(--muted)" }}>
                  {request.pickupLocation} {"->"} {request.dropoffLocation}
                </span>
              </div>
              <div
                style={{
                  alignSelf: "start",
                  display: "inline-flex",
                  padding: "0.4rem 0.75rem",
                  borderRadius: "999px",
                  background: "#fff7ed",
                  color: badgeColor(request.status),
                  fontWeight: 700
                }}
              >
                {request.status}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
              <div>
                <strong>Tracking</strong>
                <div>{request.trackingCode}</div>
              </div>
              <div>
                <strong>Phone</strong>
                <div>{request.customerPhone ?? "Not provided"}</div>
              </div>
              <div>
                <strong>Items</strong>
                <div>{request.itemList}</div>
              </div>
              <div>
                <strong>Window</strong>
                <div>{request.preferredTimeWindow}</div>
              </div>
              <div>
                <strong>Runner</strong>
                <div>{request.runnerName ?? "Unassigned"}</div>
              </div>
              <div>
                <strong>Risk</strong>
                <div>{request.riskLevel}</div>
              </div>
            </div>

            {request.customerNotes ? (
              <div>
                <strong>Customer notes</strong>
                <div style={{ color: "var(--muted)", marginTop: "0.35rem" }}>{request.customerNotes}</div>
              </div>
            ) : null}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem" }}>
              <form
                action={reviewRequestAction}
                style={{
                  background: "var(--panel-soft)",
                  border: "1px solid var(--border)",
                  borderRadius: "20px",
                  padding: "1rem",
                  display: "grid",
                  gap: "0.75rem"
                }}
              >
                <input type="hidden" name="key" value={key} />
                <input type="hidden" name="requestId" value={request.id} />
                <strong>Review decision</strong>
                <textarea
                  name="adminNotes"
                  defaultValue=""
                  rows={3}
                  placeholder="Short note for approval or rejection"
                  style={{ borderRadius: "14px", border: "1px solid var(--border)", padding: "0.8rem" }}
                />
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                  <button
                    type="submit"
                    name="decision"
                    value="approved"
                    disabled={!liveBackend}
                    style={{
                      border: "none",
                      borderRadius: "999px",
                      padding: "0.8rem 1rem",
                      background: "#15803d",
                      color: "white",
                      fontWeight: 700,
                      cursor: liveBackend ? "pointer" : "not-allowed"
                    }}
                  >
                    Approve
                  </button>
                  <button
                    type="submit"
                    name="decision"
                    value="rejected"
                    disabled={!liveBackend}
                    style={{
                      border: "none",
                      borderRadius: "999px",
                      padding: "0.8rem 1rem",
                      background: "#b91c1c",
                      color: "white",
                      fontWeight: 700,
                      cursor: liveBackend ? "pointer" : "not-allowed"
                    }}
                  >
                    Reject
                  </button>
                </div>
              </form>

              <form
                action={assignRunnerAction}
                style={{
                  background: "var(--panel-soft)",
                  border: "1px solid var(--border)",
                  borderRadius: "20px",
                  padding: "1rem",
                  display: "grid",
                  gap: "0.75rem"
                }}
              >
                <input type="hidden" name="key" value={key} />
                <input type="hidden" name="requestId" value={request.id} />
                <strong>Assign runner</strong>
                <input
                  name="runnerName"
                  defaultValue={request.runnerName ?? ""}
                  placeholder="Runner display name"
                  style={{ borderRadius: "14px", border: "1px solid var(--border)", padding: "0.8rem" }}
                />
                <textarea
                  name="adminNotes"
                  defaultValue=""
                  rows={3}
                  placeholder="Optional note for dispatch"
                  style={{ borderRadius: "14px", border: "1px solid var(--border)", padding: "0.8rem" }}
                />
                <button
                  type="submit"
                  disabled={!liveBackend}
                  style={{
                    border: "none",
                    borderRadius: "999px",
                    padding: "0.8rem 1rem",
                    background: "var(--accent)",
                    color: "white",
                    fontWeight: 700,
                    cursor: liveBackend ? "pointer" : "not-allowed"
                  }}
                >
                  Save runner
                </button>
              </form>

              <form
                action={updateRunnerStatusAction}
                style={{
                  background: "var(--panel-soft)",
                  border: "1px solid var(--border)",
                  borderRadius: "20px",
                  padding: "1rem",
                  display: "grid",
                  gap: "0.75rem"
                }}
              >
                <input type="hidden" name="key" value={key} />
                <input type="hidden" name="requestId" value={request.id} />
                <input type="hidden" name="runnerName" value={request.runnerName ?? ""} />
                <strong>Runner status</strong>
                <select
                  name="status"
                  defaultValue={request.status}
                  style={{ borderRadius: "14px", border: "1px solid var(--border)", padding: "0.8rem" }}
                >
                  {requestStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={!liveBackend}
                  style={{
                    border: "none",
                    borderRadius: "999px",
                    padding: "0.8rem 1rem",
                    background: "#7c2d12",
                    color: "white",
                    fontWeight: 700,
                    cursor: liveBackend ? "pointer" : "not-allowed"
                  }}
                >
                  Update status
                </button>
              </form>
            </div>

            <Link href={`/track/${request.trackingCode}`} style={{ color: "var(--accent)", fontWeight: 700 }}>
              Open public tracking page
            </Link>
          </article>
        ))}
      </section>
    </main>
  );
}
