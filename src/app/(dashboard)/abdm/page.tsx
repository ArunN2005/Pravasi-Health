import { fetchPatientEverything } from "@/lib/api";

export default async function AbdmPage({
  searchParams,
}: {
  searchParams: Promise<{ healthId?: string }>;
}) {
  const params = await searchParams;
  const healthId = params.healthId?.trim() ?? "";

  let accessError = "";
  let bundle:
    | {
        resourceType?: string;
        type?: string;
        total?: number;
        entry?: Array<{
          resource?: {
            id?: string;
            resourceType?: string;
            status?: string;
            meta?: { lastUpdated?: string };
          };
        }>;
      }
    | null = null;

  if (healthId) {
    try {
      bundle = await fetchPatientEverything(healthId);
    } catch {
      accessError = "Could not load ABDM/FHIR bundle for this Health ID. Verify role access and backend availability.";
    }
  }

  const entries = bundle?.entry ?? [];
  const resourceCounts = entries.reduce<Record<string, number>>((acc, item) => {
    const type = item.resource?.resourceType ?? "Unknown";
    acc[type] = (acc[type] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <section>
      <header className="page-header">
        <h2>ABDM</h2>
        <p>Lookup ABDM/FHIR records using Health ID and inspect the $everything bundle.</p>
      </header>

      <article className="panel-card">
        <h3>FHIR Patient Lookup</h3>
        <form method="GET" className="reports-form">
          <input
            name="healthId"
            defaultValue={healthId}
            placeholder="Enter ABDM Health ID"
            aria-label="ABDM Health ID"
          />
          <button className="small-button" type="submit">
            Fetch Bundle
          </button>
        </form>
      </article>

      {accessError ? <article className="panel-card">{accessError}</article> : null}

      {healthId && !accessError ? (
        <>
          <article className="panel-card">
            <h3>Bundle Summary</h3>
            <p>
              <strong>Health ID:</strong> {healthId}
            </p>
            <p>
              <strong>Resource Type:</strong> {bundle?.resourceType ?? "Bundle"}
            </p>
            <p>
              <strong>Bundle Kind:</strong> {bundle?.type ?? "Unknown"}
            </p>
            <p>
              <strong>Total Entries:</strong> {bundle?.total ?? entries.length}
            </p>
            {Object.keys(resourceCounts).length ? (
              <div className="action-row">
                {Object.entries(resourceCounts).map(([type, count]) => (
                  <span key={type}>
                    {type}: {count}
                  </span>
                ))}
              </div>
            ) : null}
          </article>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Resource Type</th>
                  <th>Resource ID</th>
                  <th>Status</th>
                  <th>Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {entries.length ? (
                  entries.map((entry, index) => {
                    const resource = entry.resource;
                    return (
                      <tr key={`${resource?.id ?? "resource"}-${index}`}>
                        <td>{resource?.resourceType ?? "Unknown"}</td>
                        <td>{resource?.id ?? "-"}</td>
                        <td>{resource?.status ?? "-"}</td>
                        <td>{resource?.meta?.lastUpdated ?? "-"}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={4}>No records found in this FHIR bundle.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </section>
  );
}
