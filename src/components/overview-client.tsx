"use client";

import { useEffect, useMemo, useState } from "react";

import type { OverviewPayload } from "@/lib/api";

interface AlertFeedItem {
  id: string;
  message: string;
  severity: string;
  location_id: string;
  created_at: number;
}

export function OverviewClient({
  initialOverview,
  websocketUrl,
}: {
  initialOverview: OverviewPayload;
  websocketUrl: string;
}) {
  const [liveAlerts, setLiveAlerts] = useState<AlertFeedItem[]>(initialOverview.alert_feed);

  useEffect(() => {
    const socket = new WebSocket(websocketUrl);
    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as { type?: string; alerts?: AlertFeedItem[] };
        if (payload.type === "alerts_snapshot" && Array.isArray(payload.alerts)) {
          setLiveAlerts(payload.alerts);
        }
      } catch {
        return;
      }
    };

    return () => {
      socket.close();
    };
  }, [websocketUrl]);

  const statCards = useMemo(
    () => [
      { label: "Registered Workers", value: initialOverview.registered_workers },
      { label: "Active Alerts", value: initialOverview.active_alerts },
      { label: "Synced Records Today", value: initialOverview.synced_records_today },
      { label: "High-Risk Workers", value: initialOverview.high_risk_workers },
    ],
    [initialOverview],
  );

  return (
    <div className="dashboard-stack">
      <section className="stats-grid">
        {statCards.map((card) => (
          <article key={card.label} className="stat-card">
            <p>{card.label}</p>
            <h2>{card.value}</h2>
          </article>
        ))}
      </section>

      <section className="split-grid">
        <article className="panel-card">
          <header className="panel-head">
            <h3>Real-Time Alert Feed</h3>
          </header>
          <ul className="feed-list">
            {liveAlerts.length ? (
              liveAlerts.slice(0, 8).map((alert) => (
                <li key={alert.id} className={`feed-item severity-${alert.severity.toLowerCase()}`}>
                  <p>{alert.message}</p>
                  <span>
                    {alert.location_id} | {new Date(alert.created_at).toLocaleString()}
                  </span>
                </li>
              ))
            ) : (
              <li className="feed-item">No active alerts.</li>
            )}
          </ul>
        </article>

        <article className="panel-card">
          <header className="panel-head">
            <h3>Recent Activity Timeline</h3>
          </header>
          <ol className="timeline-list">
            {initialOverview.recent_activity.map((activity) => (
              <li key={activity.id}>
                <strong>{activity.kind}</strong>
                <p>
                  Worker {activity.worker_id} | {activity.sync_status}
                </p>
                <span>{new Date(activity.timestamp).toLocaleString()}</span>
              </li>
            ))}
          </ol>
        </article>
      </section>
    </div>
  );
}
