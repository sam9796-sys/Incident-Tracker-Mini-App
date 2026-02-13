"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createIncident } from "@/app/lib/api";

const SEVERITIES = ["SEV1", "SEV2", "SEV3", "SEV4"];
const STATUSES = ["OPEN", "MITIGATED", "RESOLVED"];

export default function NewIncidentPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [service, setService] = useState("");
  const [severity, setSeverity] = useState("SEV3");
  const [status, setStatus] = useState("OPEN");
  const [owner, setOwner] = useState("");
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const incident = await createIncident({
        title: title.trim(),
        service: service.trim(),
        severity,
        status,
        owner: owner.trim() || undefined,
        summary: summary.trim() || undefined,
      });
      router.push(`/incidents/${incident.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create incident");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="app-container">
      <div style={{ marginBottom: "1rem" }}>
        <Link href="/" style={{ color: "var(--muted)" }}>
          ← Back to incidents
        </Link>
      </div>
      <h1 className="page-title">Create incident</h1>
      <form onSubmit={handleSubmit} style={{ maxWidth: "480px" }}>
        <div className="form-group">
          <label htmlFor="title">Title *</label>
          <input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="e.g. Database connection timeout"
          />
        </div>
        <div className="form-group">
          <label htmlFor="service">Service *</label>
          <input
            id="service"
            value={service}
            onChange={(e) => setService(e.target.value)}
            required
            placeholder="e.g. api-gateway"
          />
        </div>
        <div className="form-group">
          <label htmlFor="severity">Severity *</label>
          <select
            id="severity"
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
          >
            {SEVERITIES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="status">Status *</label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="owner">Owner (optional)</label>
          <input
            id="owner"
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
            placeholder="e.g. engineer-1"
          />
        </div>
        <div className="form-group">
          <label htmlFor="summary">Summary (optional)</label>
          <textarea
            id="summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={3}
            placeholder="Brief description of the incident"
          />
        </div>
        {error && <p className="error-msg">{error}</p>}
        <div className="actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Creating…" : "Create incident"}
          </button>
          <Link href="/" className="btn btn-ghost">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
