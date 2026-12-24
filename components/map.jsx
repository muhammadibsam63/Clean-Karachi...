"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { KARACHI } from "@/lib/constants";

/* Dark Onyx Gold Leaflet styling, scoped to .ck-map-dark so global CSS is untouched. */
const MAP_CSS = `
.ck-map-dark{background:#0A0A0A;font-family:Inter,system-ui,sans-serif}
.ck-map-dark .leaflet-tile-pane{filter:invert(92%) hue-rotate(185deg) grayscale(38%) brightness(.82) contrast(.96) sepia(.28)}
.ck-map-dark .leaflet-control-zoom{border:1px solid rgba(214,173,85,.35)!important;border-radius:2px!important;overflow:hidden;box-shadow:0 14px 34px -12px rgba(0,0,0,.85)}
.ck-map-dark .leaflet-control-zoom a{background:#111111!important;color:#F4D184!important;border:0!important;border-radius:0!important;width:34px;height:34px;line-height:34px}
.ck-map-dark .leaflet-control-zoom a:hover{background:#202020!important;color:#F8F8F8!important}
.ck-map-dark .leaflet-control-attribution{background:rgba(5,5,5,.78)!important;color:#696969!important;font-size:10px;padding:2px 7px}
.ck-map-dark .leaflet-control-attribution a{color:#A98239!important}
.ck-map-dark .leaflet-popup-content-wrapper{background:linear-gradient(160deg,#191919,#0A0A0A);color:#F8F8F8;border:1px solid rgba(214,173,85,.4);border-top:2px solid #D6AD55;border-radius:2px;box-shadow:0 26px 55px -16px rgba(0,0,0,.9)}
.ck-map-dark .leaflet-popup-content{margin:13px 16px;font-family:Inter,system-ui,sans-serif;line-height:1.45}
.ck-map-dark .leaflet-popup-tip{background:#0A0A0A;border:1px solid rgba(214,173,85,.4)}
.ck-map-dark .leaflet-popup-close-button{color:#A1A1A1!important;padding:6px 8px 0 0!important}
.ck-map-dark .leaflet-popup-close-button:hover{color:#F4D184!important}
.ck-pin-wrap{background:transparent;border:0}
.ck-pin{width:32px;height:32px;display:flex;align-items:center;justify-content:center;font-family:'Space Grotesk',sans-serif;font-size:13px;font-weight:800;color:#050505;background:linear-gradient(145deg,#F4D184,#D6AD55 55%,#A98239);border:1px solid #050505;clip-path:polygon(50% 0,100% 28%,100% 72%,50% 100%,0 72%,0 28%);box-shadow:0 10px 22px rgba(0,0,0,.65);transition:transform .18s ease}
.ck-pin:hover{transform:scale(1.14)}
.ck-pin-picked{background:linear-gradient(145deg,#F8F8F8,#F4D184 60%,#D6AD55)}
`;

const KIND_LABEL = { report: "Waste report", campaign: "Campaign", center: "Recycling center", initiative: "Green initiative", picked: "Selected location" };

// markers: [{id, lat, lng, title, sub, kind}]  onPick(lat,lng) enables pin picking
export function MapView({ markers = [], height = 460, onPick, picked }) {
  const ref = useRef(null); const mapRef = useRef(null); const layerRef = useRef(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current || mapRef.current) return;
      const map = L.map(ref.current, { scrollWheelZoom: true, zoomControl: false }).setView([KARACHI.lat, KARACHI.lng], 11);
      L.control.zoom({ position: "bottomright" }).addTo(map);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors", maxZoom: 19 }).addTo(map);
      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      map.on("click", (e) => { if (pickRef.current) pickRef.current(+e.latlng.lat.toFixed(6), +e.latlng.lng.toFixed(6)); });
      renderMarkers(L);
      setTimeout(() => map.invalidateSize(), 60);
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
      const icon = L.divIcon({ className: "ck-pin-wrap", html: `<div class="ck-pin">${icons[m.kind] || "+"}</div>`, iconSize: [32, 32], iconAnchor: [16, 16] });
      L.marker([m.lat, m.lng], { icon }).addTo(layerRef.current)
        .bindPopup(
          `<div style="min-width:170px;max-width:240px">` +
          `<div style="font-family:'Space Grotesk',sans-serif;font-size:9px;font-weight:700;letter-spacing:.28em;text-transform:uppercase;color:#A98239;margin-bottom:5px">${escapeHtml(KIND_LABEL[m.kind] || "Clean Karachi")}</div>` +
          `<strong style="font-size:14px;color:#F8F8F8">${escapeHtml(m.title)}</strong>` +
          (m.sub ? `<div style="margin-top:3px;font-size:12px;color:#A1A1A1">${escapeHtml(m.sub)}</div>` : "") +
          `</div>`
        );
    }
    if (picked?.lat) {
      const icon = L.divIcon({ className: "ck-pin-wrap", html: `<div class="ck-pin ck-pin-picked">+</div>`, iconSize: [32, 32], iconAnchor: [16, 16] });
      L.marker([picked.lat, picked.lng], { icon }).addTo(layerRef.current)
        .bindPopup(`<div style="font-family:'Space Grotesk',sans-serif;font-size:9px;font-weight:700;letter-spacing:.28em;text-transform:uppercase;color:#A98239;margin-bottom:5px">Selected location</div><strong style="font-size:14px;color:#F8F8F8">Report pin</strong><div style="margin-top:3px;font-size:12px;color:#A1A1A1">${Number(picked.lat).toFixed(5)}, ${Number(picked.lng).toFixed(5)}</div>`)
        .openPopup();
    }
  };
  useEffect(() => { renderMarkers(); }, [markers, picked]); // eslint-disable-line
  useEffect(() => () => { mapRef.current?.remove(); mapRef.current = null; }, []);
  return (
    <div className="relative w-full overflow-hidden" style={{ height, border: "1px solid rgba(214,173,85,.28)", borderRadius: 2, background: "#0A0A0A", boxShadow: "0 30px 70px -30px rgba(0,0,0,.9)" }}>
      <style>{MAP_CSS}</style>
      <div ref={ref} className="ck-map-dark h-full w-full" role="application" aria-label="Karachi environmental map" />
      <span aria-hidden className="pointer-events-none absolute left-3 top-3 z-[500] px-2.5 py-1.5 text-[9px] font-bold uppercase"
        style={{ background: "rgba(5,5,5,.82)", color: "#F4D184", border: "1px solid rgba(214,173,85,.35)", letterSpacing: ".26em", fontFamily: "'Space Grotesk',sans-serif", backdropFilter: "blur(6px)" }}>
        Karachi · Live Map
      </span>
    </div>
  );
}
const escapeHtml = (s) => String(s || "").replace(/[&<>\"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
