"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { fetchIncident, updateIncident, type Incident } from "@/app/lib/api";

const SEVERITIES = ["SEV1", "SEV2", "SEV3", "SEV4"];
const STATUSES = ["OPEN", "MITIGATED", "RESOLVED"];

export default function IncidentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [incident, setIncident] = useState<Incident | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    title: "",
    service: "",
    severity: "SEV3",
    status: "OPEN",
    owner: "",
    summary: "",
  });
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchIncident(id);
      setIncident(data);
      setForm({
        title: data.title,
        service: data.service,
        severity: data.severity,
        status: data.status,
        owner: data.owner ?? "",
        summary: data.summary ?? "",
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
      setIncident(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSave() {
    setSaveError("");
    setSaving(true);
    try {
      const updated = await updateIncident(id, {
        title: form.title.trim(),
        service: form.service.trim(),
        severity: form.severity,
        status: form.status,
        owner: form.owner.trim() || undefined,
        summary: form.summary.trim() || undefined,
      });
      setIncident(updated);
      setEditing(false);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Failed to update");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="app-container">
        <p style={{ color: "var(--muted)" }}>Loading…</p>
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="app-container">
        <p className="error-msg">{error || "Incident not found"}</p>
        <Link href="/" className="btn btn-ghost" style={{ marginTop: "1rem" }}>
          Back to list
        </Link>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div style={{ marginBottom: "1rem" }}>
        <Link href="/" style={{ color: "var(--muted)" }}>
          ← Back to incidents
        </Link>
      </div>
      <h1 className="page-title">Incident details</h1>

      {!editing ? (
        <div className="detail-grid">
          <div className="form-group">
            <label>Title</label>
            <div>{incident.title}</div>
          </div>
          <div className="form-group">
            <label>Service</label>
            <div>{incident.service}</div>
          </div>
          <div className="form-group">
            <label>Severity</label>
            <div>
              <span className={`badge badge-${incident.severity.toLowerCase()}`}>
                {incident.severity}
              </span>
            </div>
          </div>
          <div className="form-group">
            <label>Status</label>
            <div>
              <span className={`badge badge-${incident.status.toLowerCase()}`}>
                {incident.status}
              </span>
            </div>
          </div>
          <div className="form-group">
            <label>Owner</label>
            <div>{incident.owner ?? "—"}</div>
          </div>
          <div className="form-group">
            <label>Summary</label>
            <div style={{ whiteSpace: "pre-wrap" }}>{incident.summary ?? "—"}</div>
          </div>
          <div className="form-group">
            <label>Created</label>
            <div>{new Date(incident.createdAt).toLocaleString()}</div>
          </div>
          <div className="form-group">
            <label>Updated</label>
            <div>{new Date(incident.updatedAt).toLocaleString()}</div>
          </div>
          <div className="actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setEditing(true)}
            >
              Edit
            </button>
          </div>
        </div>
      ) : (
        <div className="detail-grid" style={{ maxWidth: "480px" }}>
          <div className="form-group">
            <label htmlFor="edit-title">Title *</label>
            <input
              id="edit-title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-service">Service *</label>
            <input
              id="edit-service"
              value={form.service}
              onChange={(e) => setForm((f) => ({ ...f, service: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-severity">Severity</label>
            <select
              id="edit-severity"
              value={form.severity}
              onChange={(e) => setForm((f) => ({ ...f, severity: e.target.value }))}
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="edit-status">Status</label>
            <select
              id="edit-status"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="edit-owner">Owner</label>
            <input
              id="edit-owner"
              value={form.owner}
              onChange={(e) => setForm((f) => ({ ...f, owner: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-summary">Summary</label>
            <textarea
              id="edit-summary"
              value={form.summary}
              onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
              rows={3}
            />
          </div>
          {saveError && <p className="error-msg">{saveError}</p>}
          <div className="actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setEditing(false);
                setForm({
                  title: incident.title,
                  service: incident.service,
                  severity: incident.severity,
                  status: incident.status,
                  owner: incident.owner ?? "",
                  summary: incident.summary ?? "",
                });
                setSaveError("");
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
