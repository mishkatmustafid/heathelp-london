import { RequestIntakeForm } from "./request-intake-form";

export default function PublicRequestPage() {
  return (
    <main style={{ padding: "2rem", display: "grid", gap: "1.5rem", maxWidth: "820px", margin: "0 auto" }}>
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
          Public intake
        </span>
        <h1 style={{ margin: 0, fontSize: "2.2rem" }}>Request a HeatHelp errand</h1>
        <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.6 }}>
          This is the fastest live route: a public request form backed by the same intake API the Expo app uses.
        </p>
      </section>

      <RequestIntakeForm />
    </main>
  );
}
