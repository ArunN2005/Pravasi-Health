import { fetchAlerts } from "@/lib/api";

import { PushToIdspButton } from "./push-button";
import { SmsBlastButton } from "./smsBlastButton";

const severityClass = (severity: string) => `severity-pill severity-${severity.toLowerCase()}`;

export default async function AlertsPage() {
  const alerts = await fetchAlerts();

  return (
    <section>
      <header className="page-header">
        <h2>Alerts</h2>
        <p>Active outbreak alerts with IDSP push control.</p>
      </header>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Message</th>
              <th>Location</th>
              <th>Severity</th>
              <th>Created</th>
              <th>IDSP</th>
              <th>SMS Blast</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {alerts.map((alert) => (
              <tr key={alert.id}>
                <td>{alert.id}</td>
                <td>{alert.message}</td>
                <td>{alert.location_id}</td>
                <td>
                  <span className={severityClass(alert.severity)}>{alert.severity}</span>
                </td>
                <td>{new Date(alert.created_at).toLocaleString()}</td>
                <td>{alert.pushed_to_idsp ? "Pushed" : "Pending"}</td>
                <td>
                  <SmsBlastButton alertId={alert.id} />
                </td>
                <td>
                  <PushToIdspButton alertId={alert.id} disabled={Boolean(alert.pushed_to_idsp)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
