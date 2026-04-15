import Link from "next/link";

import { fetchWorkerTimeline, searchWorkers, type WorkerSearchItem, type WorkerTimelineItem } from "@/lib/api";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; workerId?: string; districtId?: string }>;
}) {
  const params = await searchParams;
  const query = params.query ?? "";
  const workerId = params.workerId ?? "";
  const districtId = params.districtId ?? "mumbai";

  let workers: WorkerSearchItem[] = [];
  let timeline: WorkerTimelineItem[] = [];
  let accessError = "";

  try {
    workers = await searchWorkers(query);
    if (workerId) {
      timeline = await fetchWorkerTimeline(workerId);
    }
  } catch {
    accessError = "Reports access requires a privileged role (govt_official, doctor, NGO, or employer).";
  }

  return (
    <section>
      <header className="page-header">
        <h2>Reports</h2>
        <p>Search workers, inspect FHIR timeline, and export reports.</p>
      </header>

      {accessError ? <article className="panel-card">{accessError}</article> : null}

      <div className="split-grid">
        <article className="panel-card">
          <h3>Worker Search</h3>
          <form method="GET" className="reports-form">
            <input
              name="query"
              defaultValue={query}
              placeholder="Search by name, phone, or Health ID"
              aria-label="Search workers"
            />
            <input type="hidden" name="districtId" value={districtId} />
            <button className="small-button" type="submit">
              Search
            </button>
          </form>

          <ul className="timeline-list">
            {workers.length ? (
              workers.map((worker) => (
                <li key={worker.id}>
                  <strong>{worker.name}</strong>
                  <p>
                    {worker.phone} | {worker.abdm_health_id}
                  </p>
                  <p>
                    {worker.location_id} | {worker.occupation_type}
                  </p>
                  <div className="action-row">
                    <Link href={`/reports?query=${encodeURIComponent(query)}&workerId=${worker.id}&districtId=${districtId}`}>
                      View Timeline
                    </Link>
                    <a href={`/api/reports/worker/${worker.id}/pdf`}>Download PDF</a>
                  </div>
                </li>
              ))
            ) : (
              <li>No workers found for current query.</li>
            )}
          </ul>
        </article>

        <article className="panel-card">
          <h3>FHIR Timeline</h3>
          {workerId ? (
            <>
              <p>
                Showing timeline for <strong>{workerId}</strong>
              </p>
              <ul className="timeline-list">
                {timeline.length ? (
                  timeline.map((item) => (
                    <li key={item.id}>
                      <strong>{item.type}</strong>
                      <p>{item.summary}</p>
                      <span>
                        {new Date(item.timestamp).toLocaleString()} | {item.sync_status}
                      </span>
                    </li>
                  ))
                ) : (
                  <li>No records available.</li>
                )}
              </ul>
            </>
          ) : (
            <p>Select a worker to view timeline.</p>
          )}

          <form method="GET" className="reports-form reports-form-spaced">
            <label htmlFor="districtId">District CSV Export</label>
            <input id="districtId" name="districtId" defaultValue={districtId} />
            <input type="hidden" name="query" value={query} />
            <input type="hidden" name="workerId" value={workerId} />
            <button className="small-button" type="submit">
              Apply District
            </button>
          </form>
          <p className="reports-export-link">
            <a href={`/api/reports/district/${districtId}/csv`}>Export CSV for {districtId}</a>
          </p>
        </article>
      </div>
    </section>
  );
}
