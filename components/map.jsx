"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { KARACHI } from "@/lib/constants";

// markers: [{id, lat, lng, title, sub, kind}]  onPick(lat,lng) enables pin picking
export function MapView({ markers = [], height = 460, onPick, picked }) {
  const ref = useRef(null); const mapRef = useRef(null); const layerRef = useRef(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current || mapRef.current) return;
      const map = L.map(ref.current, { scrollWheelZoom: true }).setView([KARACHI.lat, KARACHI.lng], 11);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors", maxZoom: 19 }).addTo(map);
      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      if (onPick) map.on("click", (e) => onPick(+e.latlng.lat.toFixed(6), +e.latlng.lng.toFixed(6)));
      renderMarkers(L);
    })();
    return () => { cancelled = true; };
  }, []); // eslint-disable-line

  const renderMarkers = async (Lmod) => {
    const L = Lmod || (await import("leaflet")).default;
    if (!mapRef.current || !layerRef.current) return;
    layerRef.current.clearLayers();
    const icons = { report: "!", campaign: "C", center: "R", initiative: "T", picked: "+" };
    for (const m of markers) {
      if (!m.lat || !m.lng) continue;
      const icon = L.divIcon({ className: "", html: `<div class="ck-pin" style="font-weight:800">${icons[m.kind] || "+"}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] });
      L.marker([m.lat, m.lng], { icon }).addTo(layerRef.current)
        .bindPopup(`<strong>${escapeHtml(m.title)}</strong><br/><span style="color:#A3A3A3">${escapeHtml(m.sub || "")}</span>`);
    }
    if (picked?.lat) {
      const icon = L.divIcon({ className: "", html: `<div class="ck-pin" style="background:#F2C96D;font-weight:800">+</div>`, iconSize: [30, 30], iconAnchor: [15, 15] });
      L.marker([picked.lat, picked.lng], { icon }).addTo(layerRef.current).bindPopup("Selected report location").openPopup();
    }
  };
  useEffect(() => { renderMarkers(); }, [markers, picked]); // eslint-disable-line
  useEffect(() => () => { mapRef.current?.remove(); mapRef.current = null; }, []);
  return <div ref={ref} style={{ height }} className="w-full overflow-hidden rounded-2xl border border-line" role="application" aria-label="Karachi environmental map" />;
}
const escapeHtml = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
