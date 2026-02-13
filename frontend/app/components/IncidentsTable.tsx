"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { fetchIncidents, type Incident, type ListParams } from "@/app/lib/api";

const SEVERITIES = ["SEV1", "SEV2", "SEV3", "SEV4"];
const STATUSES = ["OPEN", "MITIGATED", "RESOLVED"];
const SORT_FIELDS = [
  { value: "createdAt", label: "Created" },
  { value: "updatedAt", label: "Updated" },
  { value: "title", label: "Title" },
  { value: "service", label: "Service" },
  { value: "severity", label: "Severity" },
  { value: "status", label: "Status" },
];

export function IncidentsTable() {
  const [data, setData] = useState<{ data: Incident[]; pagination: IncidentsResponse["pagination"] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  const [service, setService] = useState("");
  const [severity, setSeverity] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: ListParams = {
        page,
        limit,
        sortBy,
        sortOrder,
      };
      if (searchDebounced) params.search = searchDebounced;
      if (service) params.service = service;
      if (severity) params.severity = severity;
      if (status) params.status = status;
      const res = await fetchIncidents(params);
      setData({ data: res.data, pagination: res.pagination });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, limit, searchDebounced, service, severity, status, sortBy, sortOrder]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
    setPage(1);
  };

  const pagination = data?.pagination;
  const incidents = data?.data ?? [];

  return (
    <>
      <div className="filters">
        <div className="form-group search-input">
          <label htmlFor="search">Search</label>
          <input
            id="search"
            type="text"
            placeholder="Title, service, summary..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="form-group">
          <label htmlFor="filter-service">Service</label>
          <select
            id="filter-service"
            value={service}
            onChange={(e) => {
              setService(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All</option>
            <option value="api-gateway">api-gateway</option>
            <option value="auth-service">auth-service</option>
            <option value="payment-service">payment-service</option>
            <option value="user-service">user-service</option>
            <option value="notification-service">notification-service</option>
            <option value="search-service">search-service</option>
            <option value="analytics-service">analytics-service</option>
            <option value="storage-service">storage-service</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="filter-severity">Severity</label>
          <select
            id="filter-severity"
            value={severity}
            onChange={(e) => {
              setSeverity(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All</option>
            {SEVERITIES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="filter-status">Status</label>
          <select
            id="filter-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="sort">Sort by</label>
          <select
            id="sort"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
          >
            {SORT_FIELDS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label} ({sortBy === s.value ? sortOrder : "desc"})
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
        >
          {sortOrder === "asc" ? "↑ Asc" : "↓ Desc"}
        </button>
      </div>

      {error && <p className="error-msg">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th
                className="sortable"
                onClick={() => toggleSort("title")}
              >
                Title {sortBy === "title" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th
                className="sortable"
                onClick={() => toggleSort("service")}
              >
                Service {sortBy === "service" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th
                className="sortable"
                onClick={() => toggleSort("severity")}
              >
                Severity {sortBy === "severity" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th
                className="sortable"
                onClick={() => toggleSort("status")}
              >
                Status {sortBy === "status" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th>Owner</th>
              <th
                className="sortable"
                onClick={() => toggleSort("createdAt")}
              >
                Created {sortBy === "createdAt" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr className="loading-row">
                <td colSpan={7}>Loading…</td>
              </tr>
            )}
            {!loading && incidents.length === 0 && (
              <tr className="empty-row">
                <td colSpan={7}>No incidents found.</td>
              </tr>
            )}
            {!loading &&
              incidents.map((inc) => (
                <tr key={inc.id}>
                  <td>{inc.title}</td>
                  <td>{inc.service}</td>
                  <td>
                    <span className={`badge badge-${inc.severity.toLowerCase()}`}>
                      {inc.severity}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${inc.status.toLowerCase()}`}>
                      {inc.status}
                    </span>
                  </td>
                  <td>{inc.owner ?? "—"}</td>
                  <td>{new Date(inc.createdAt).toLocaleString()}</td>
                  <td>
                    <Link href={`/incidents/${inc.id}`} className="btn btn-ghost" style={{ padding: "0.35rem 0.75rem" }}>
                      View
                    </Link>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {pagination && !loading && (
        <div className="pagination">
          <span className="pagination-info">
            Showing {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
          </span>
          <div className="pagination-btns">
            <button
              type="button"
              className="btn btn-ghost"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <span style={{ alignSelf: "center", color: "var(--muted)" }}>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </>
  );
}

type IncidentsResponse = {
  data: Incident[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};
