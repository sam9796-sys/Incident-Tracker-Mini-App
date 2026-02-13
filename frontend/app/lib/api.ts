const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export type Incident = {
  id: string;
  title: string;
  service: string;
  severity: string;
  status: string;
  owner: string | null;
  summary: string | null;
  createdAt: string;
  updatedAt: string;
};

export type IncidentsResponse = {
  data: Incident[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type ListParams = {
  page?: number;
  limit?: number;
  search?: string;
  service?: string;
  severity?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

export async function fetchIncidents(params: ListParams = {}): Promise<IncidentsResponse> {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") sp.set(k, String(v));
  });
  const res = await fetch(`${API}/api/incidents?${sp}`);
  if (!res.ok) throw new Error("Failed to fetch incidents");
  return res.json();
}

export async function fetchIncident(id: string): Promise<Incident> {
  const res = await fetch(`${API}/api/incidents/${id}`);
  if (!res.ok) {
    if (res.status === 404) throw new Error("Incident not found");
    throw new Error("Failed to fetch incident");
  }
  return res.json();
}

export async function createIncident(body: Partial<Incident>): Promise<Incident> {
  const res = await fetch(`${API}/api/incidents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.errors?.[0]?.msg || "Failed to create incident");
  }
  return res.json();
}

export async function updateIncident(id: string, body: Partial<Incident>): Promise<Incident> {
  const res = await fetch(`${API}/api/incidents/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.errors?.[0]?.msg || data?.error || "Failed to update incident");
  }
  return res.json();
}
