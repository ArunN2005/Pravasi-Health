import Link from "next/link";

import { searchWorkers, type WorkerSearchItem } from "@/lib/api";

export default async function WorkersPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string }>;
}) {
  const params = await searchParams;
  const query = params.query ?? "";

  let workers: WorkerSearchItem[] = [];
  let accessError = "";

  try {
    workers = await searchWorkers(query);
  } catch {
    accessError = "Workers access requires a privileged role (govt_official, doctor, NGO, or employer).";
  }

  return (
    <section>
      <header className="page-header">
        <h2>Workers</h2>
        <p>Search by name, phone, or ABDM health ID and jump to timeline/report actions.</p>
      </header>

      <article className="panel-card">
        <form method="GET" className="reports-form">
          <input
            name="query"
            defaultValue={query}
            placeholder="Search workers by name, phone, or ABDM ID"
            aria-label="Search workers"
          />
          <button className="small-button" type="submit">
            Search
          </button>
        </form>
      </article>

      {accessError ? <article className="panel-card">{accessError}</article> : null}

      {!accessError ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>ABDM Health ID</th>
                <th>Location</th>
                <th>Occupation</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {workers.length ? (
                workers.map((worker) => (
                  <tr key={worker.id}>
                    <td>{worker.name}</td>
                    <td>{worker.phone}</td>
                    <td>{worker.abdm_health_id}</td>
                    <td>{worker.location_id}</td>
                    <td>{worker.occupation_type}</td>
                    <td>
                      <div className="action-row">
                        <Link href={`/reports?query=${encodeURIComponent(query)}&workerId=${worker.id}`}>
                          Timeline
                        </Link>
                        <a href={`/api/reports/worker/${worker.id}/pdf`}>PDF</a>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6}>{query ? "No workers found for this search." : "No workers available yet."}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
