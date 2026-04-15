import { OverviewClient } from "@/components/overview-client";
import { dashboardConfig, fetchOverview } from "@/lib/api";

export default async function OverviewPage() {
  const overview = await fetchOverview();
  const wsUrl = dashboardConfig.backendBaseUrl.replace("http", "ws") + "/ws/alerts";

  return (
    <section>
      <header className="page-header">
        <h2>Overview</h2>
        <p>Platform-level risk and synchronization insights.</p>
      </header>
      <OverviewClient initialOverview={overview} websocketUrl={wsUrl} />
    </section>
  );
}
