import type { FeatureCollection } from "geojson";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { DiseaseMap } from "@/components/disease-map";
import { fetchHeatmap } from "@/lib/api";

export default async function DiseaseMapPage() {
  const districts = await fetchHeatmap();
  const geoPath = path.join(process.cwd(), "public", "india-districts.geojson");
  const geoJsonRaw = await readFile(geoPath, "utf-8");
  const geoJson = JSON.parse(geoJsonRaw) as FeatureCollection;

  return (
    <section>
      <header className="page-header">
        <h2>Disease Map</h2>
        <p>District-level case density and symptom clusters.</p>
      </header>
      <DiseaseMap geoJson={geoJson} districts={districts} />
    </section>
  );
}
