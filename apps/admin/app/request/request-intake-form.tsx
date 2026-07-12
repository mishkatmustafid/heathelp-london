"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

const fields = [
  { name: "customerName", label: "Name", type: "text", placeholder: "Your name" },
  { name: "customerPhone", label: "Phone", type: "tel", placeholder: "07..." },
  { name: "postcode", label: "Postcode", type: "text", placeholder: "E1" },
  { name: "requestType", label: "Request type", type: "text", placeholder: "cooling_supplies" },
  { name: "pickupLocation", label: "Pickup location", type: "text", placeholder: "Tesco Express, Plaistow" },
  { name: "dropoffLocation", label: "Drop-off location", type: "text", placeholder: "Customer address" },
  { name: "preferredTimeWindow", label: "Preferred time window", type: "text", placeholder: "After 18:00" }
] as const;

export function RequestIntakeForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    const form = new FormData(event.currentTarget);
    const payload = {
      customerName: String(form.get("customerName") ?? ""),
      customerPhone: String(form.get("customerPhone") ?? ""),
      postcode: String(form.get("postcode") ?? ""),
      requestType: String(form.get("requestType") ?? ""),
      pickupLocation: String(form.get("pickupLocation") ?? ""),
      dropoffLocation: String(form.get("dropoffLocation") ?? ""),
      itemList: String(form.get("itemList") ?? ""),
      preferredTimeWindow: String(form.get("preferredTimeWindow") ?? ""),
      customerNotes: String(form.get("customerNotes") ?? ""),
      confirmSafety: Boolean(form.get("confirmSafety"))
    };

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error ?? "Unable to submit request.");
      }

      router.push(`/track/${result.trackingCode}`);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Unable to submit request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        background: "var(--panel)",
        border: "1px solid var(--border)",
        borderRadius: "24px",
        padding: "1.5rem",
        display: "grid",
        gap: "1rem"
      }}
    >
      {fields.map((field) => (
        <label key={field.name} style={{ display: "grid", gap: "0.45rem" }}>
          <span style={{ fontWeight: 700 }}>{field.label}</span>
          <input
            name={field.name}
            type={field.type}
            placeholder={field.placeholder}
            required
            style={{
              borderRadius: "14px",
              border: "1px solid var(--border)",
              padding: "0.85rem 1rem",
              fontSize: "1rem"
            }}
          />
        </label>
      ))}

      <label style={{ display: "grid", gap: "0.45rem" }}>
        <span style={{ fontWeight: 700 }}>Items</span>
        <textarea
          name="itemList"
          required
          rows={4}
          placeholder="2x water, 1x fan, 1x ice bag"
          style={{
            borderRadius: "14px",
            border: "1px solid var(--border)",
            padding: "0.85rem 1rem",
            fontSize: "1rem"
          }}
        />
      </label>

      <label style={{ display: "grid", gap: "0.45rem" }}>
        <span style={{ fontWeight: 700 }}>Notes</span>
        <textarea
          name="customerNotes"
          rows={3}
          placeholder="Doorstep only, gate code, or anything useful"
          style={{
            borderRadius: "14px",
            border: "1px solid var(--border)",
            padding: "0.85rem 1rem",
            fontSize: "1rem"
          }}
        />
      </label>

      <label style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", lineHeight: 1.6 }}>
        <input name="confirmSafety" type="checkbox" required />
        <span>
          I confirm this request does not include alcohol, tobacco, vapes, knives, prescription medication, illegal items,
          cash handling, or anything that requires entry into a private home.
        </span>
      </label>

      <div
        style={{
          background: "var(--panel-soft)",
          border: "1px solid var(--border)",
          borderRadius: "18px",
          padding: "1rem",
          color: "var(--muted)"
        }}
      >
        HeatHelp is not an emergency, medical, or care service. If you need urgent help, contact NHS 111, 999, or the
        appropriate emergency service.
      </div>

      {error ? (
        <div
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#991b1b",
            borderRadius: "18px",
            padding: "1rem"
          }}
        >
          {error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        style={{
          border: "none",
          borderRadius: "999px",
          background: "var(--accent)",
          color: "white",
          padding: "0.95rem 1.25rem",
          fontSize: "1rem",
          fontWeight: 700,
          cursor: submitting ? "wait" : "pointer"
        }}
      >
        {submitting ? "Submitting..." : "Submit request"}
      </button>
    </form>
  );
}
