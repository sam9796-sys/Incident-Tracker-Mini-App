import Link from "next/link";
import { IncidentsTable } from "@/app/components/IncidentsTable";

export default function HomePage() {
  return (
    <div className="app-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "1rem" }}>
        <h1 className="page-title">Incidents</h1>
        <Link href="/incidents/new" className="btn btn-primary">
          New incident
        </Link>
      </div>
      <IncidentsTable />
    </div>
  );
}
