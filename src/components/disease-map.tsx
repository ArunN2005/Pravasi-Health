"use client";

import "leaflet/dist/leaflet.css";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { PathOptions } from "leaflet";

import type { DistrictHeatmapItem } from "@/lib/api";

const MapContainer = dynamic(
  () => import("react-leaflet").then((module) => module.MapContainer),
  { ssr: false },
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((module) => module.TileLayer),
  { ssr: false },
);
const GeoJSON = dynamic(
  () => import("react-leaflet").then((module) => module.GeoJSON),
  { ssr: false },
);

const colorScale = (density: number) => {
  if (density > 50) return "#9a031e";
  if (density > 25) return "#dc2f02";
  if (density > 10) return "#f48c06";
  if (density > 5) return "#ffba08";
  return "#94d2bd";
};

export function DiseaseMap({
  geoJson,
  districts,
}: {
  geoJson: FeatureCollection;
  districts: DistrictHeatmapItem[];
}) {
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictHeatmapItem | null>(null);
  const [showHeatLayer, setShowHeatLayer] = useState(true);

  const districtLookup = useMemo(() => {
    return new Map(districts.map((district) => [district.district_id, district]));
  }, [districts]);

  const styleFeature = (feature?: Feature<Geometry, Record<string, unknown>>): PathOptions => {
    const districtId = String(feature?.properties?.district_id ?? "unknown-district");
    const district = districtLookup.get(districtId);
    const cases = district?.cases_count ?? 0;

    return {
      color: "#0b1d51",
      weight: 1,
      fillOpacity: showHeatLayer ? 0.6 : 0.15,
      fillColor: showHeatLayer ? colorScale(cases) : "#d7e3fc",
    };
  };

  return (
    <div className="map-layout">
      <div className="map-card">
        <div className="map-toolbar">
          <h2>Disease Density by District</h2>
          <button className="toggle-button" onClick={() => setShowHeatLayer((current) => !current)}>
            {showHeatLayer ? "Hide Heat Layer" : "Show Heat Layer"}
          </button>
        </div>
        <MapContainer center={[22.5, 79]} zoom={5} style={{ height: "560px", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <GeoJSON
            data={geoJson}
            style={styleFeature}
            onEachFeature={(feature, layer) => {
              const districtId = String(feature.properties?.district_id ?? "unknown-district");
              const district = districtLookup.get(districtId);
              layer.bindTooltip(`${districtId}: ${district?.cases_count ?? 0} cases`);
              layer.on("click", () => {
                setSelectedDistrict(district ?? null);
              });
            }}
          />
        </MapContainer>
      </div>
      <aside className="district-sidebar">
        <h3>District Drilldown</h3>
        {selectedDistrict ? (
          <div className="district-details">
            <p>
              <strong>District:</strong> {selectedDistrict.district_id}
            </p>
            <p>
              <strong>Affected Workers:</strong> {selectedDistrict.workers_count}
            </p>
            <p>
              <strong>Case Density:</strong> {selectedDistrict.cases_count}
            </p>
            <p>
              <strong>Outbreak Clusters:</strong> {selectedDistrict.outbreak_clusters}
            </p>
            <h4>Top Symptoms</h4>
            <ul>
              {selectedDistrict.top_symptoms.map((item) => (
                <li key={item.symptom}>
                  {item.symptom} ({item.count})
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p>Click a district to view top symptoms, worker counts, and clusters.</p>
        )}
      </aside>
    </div>
  );
}
