import Link from "next/link";
import { findRequestByTrackingCode } from "../../../lib/requests";

interface TrackPageProps {
  params: Promise<{
    trackingCode: string;
  }>;
}

export default async function TrackingPage({ params }: TrackPageProps) {
  const { trackingCode } = await params;
  const request = await findRequestByTrackingCode(trackingCode);

  if (!request) {
    return (
      <main style={{ padding: "2rem", maxWidth: "720px", margin: "0 auto" }}>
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
          <h1 style={{ margin: 0 }}>Tracking code not found</h1>
          <p style={{ margin: 0, color: "var(--muted)" }}>
            Double-check the tracking code or submit a new request.
          </p>
          <Link href="/request" style={{ color: "var(--accent)", fontWeight: 700 }}>
            Go to the request form
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main style={{ padding: "2rem", maxWidth: "760px", margin: "0 auto", display: "grid", gap: "1rem" }}>
      <section
        style={{
          background: "var(--panel)",
          border: "1px solid var(--border)",
          borderRadius: "24px",
          padding: "1.5rem",
          display: "grid",
          gap: "0.65rem"
        }}
      >
        <span style={{ color: "var(--accent)", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Tracking
        </span>
        <h1 style={{ margin: 0 }}>Request {request.trackingCode}</h1>
        <p style={{ margin: 0, color: "var(--muted)" }}>{request.routeSummary}</p>
      </section>

      <section
        style={{
          background: "var(--panel)",
          border: "1px solid var(--border)",
          borderRadius: "24px",
          padding: "1.5rem",
          display: "grid",
          gap: "0.75rem"
        }}
      >
        <div>
          <strong>Status:</strong> {request.status}
        </div>
        <div>
          <strong>Request type:</strong> {request.requestType}
        </div>
        <div>
          <strong>Items:</strong> {request.itemList}
        </div>
        <div>
          <strong>Window:</strong> {request.preferredTimeWindow}
        </div>
        <div>
          <strong>Runner:</strong> {request.runnerName ?? "Pending assignment"}
        </div>
        <div>
          <strong>Last update:</strong> {new Date(request.updatedAt).toLocaleString("en-GB")}
        </div>
      </section>
    </main>
  );
}
