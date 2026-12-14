// Maps: the places that matter, drawn locally as SVG. No map tiles, no geocoding, no
// geolocation: every coordinate is in data/portfolio.js, so nothing leaves the page.
import { useState } from "react";
import { MapPin, Plane, Clock, Route, Home, Building2, Compass } from "lucide-react";
import { Shell, usePalette, clockAt, useNow } from "../components/appKit";
import { places, distanceKm, tzDelta } from "../data/portfolio";
import { prefersReducedMotion } from "../components/portfolioNav";

// Equirectangular window over the Arabian Sea: lon 50°E–86°E, lat 6°N–30°N.
const VIEW = { w: 720, h: 480, lon0: 50, lon1: 86, lat0: 6, lat1: 30 };
const project = ({ lat, lon }) => ({
  x: ((lon - VIEW.lon0) / (VIEW.lon1 - VIEW.lon0)) * VIEW.w,
  y: ((VIEW.lat1 - lat) / (VIEW.lat1 - VIEW.lat0)) * VIEW.h,
});

const ICON = { chennai: Home, hyderabad: Building2, dubai: Compass };
const TONE = { chennai: "#FF9F0A", hyderabad: "#30D158", dubai: "#0A84FF" };

const byId = (id) => places.find((p) => p.id === id);
const chennai = byId("chennai");
const dubai = byId("dubai");

function arcPath(a, b) {
  const p = project(a);
  const q = project(b);
  const mx = (p.x + q.x) / 2;
  const my = (p.y + q.y) / 2;
  const lift = Math.hypot(q.x - p.x, q.y - p.y) * 0.32;
  return `M ${p.x} ${p.y} Q ${mx} ${my - lift} ${q.x} ${q.y}`;
}

export default function Maps({ windowId }) {
  const p = usePalette();
  const now = useNow();
  const [selected, setSelected] = useState("chennai");
  const [route, setRoute] = useState(true);
  const place = byId(selected);
  const km = Math.round(distanceKm(chennai, dubai));
  const animate = !prefersReducedMotion();

  const sea = p.dark ? "#0E1A2B" : "#D8E9F7";
  const grid = p.dark ? "rgba(255,255,255,0.06)" : "rgba(10,60,120,0.08)";
  const label = p.dark ? "rgba(255,255,255,0.35)" : "rgba(10,40,80,0.35)";

  return (
    <Shell windowId={windowId} title="Maps" subtitle="Chennai → Dubai" data-maps>
      <aside className={`w-[260px] shrink-0 border-r overflow-y-auto p-3 space-y-2 ${p.side}`}>
        <div className={`px-1 pb-1 text-[10px] font-semibold uppercase tracking-wide ${p.muted}`}>Pinned places</div>
        {places.map((pl) => {
          const Icon = ICON[pl.id] || MapPin;
          const sel = pl.id === selected;
          return (
            <button
              key={pl.id}
              type="button"
              data-place={pl.id}
              onClick={() => setSelected(pl.id)}
              className={`w-full text-left rounded-xl border p-2.5 transition ${sel ? "border-[#0A84FF] ring-1 ring-[#0A84FF]/40" : p.line} ${p.card}`}
            >
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0" style={{ background: TONE[pl.id] }}>
                  <Icon size={14} />
                </span>
                <span className="min-w-0">
                  <span className={`block text-[10px] font-semibold uppercase tracking-wide ${p.muted}`}>{pl.role}</span>
                  <span className="block font-semibold truncate">{pl.name}</span>
                </span>
              </div>
            </button>
          );
        })}

        <button
          type="button"
          data-route-toggle
          aria-pressed={route}
          onClick={() => setRoute((r) => !r)}
          className={`w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2 font-medium transition ${
            route ? "bg-[#0A84FF] text-white" : `border ${p.chip}`
          }`}
        >
          <Plane size={14} /> {route ? "Hide route" : "Show Chennai → Dubai"}
        </button>

        {route && (
          <div data-route-card className={`rounded-xl border p-3 space-y-1.5 ${p.card}`}>
            <div className="flex items-center gap-2 font-semibold"><Route size={14} className="text-[#0A84FF]" /> Chennai → Dubai</div>
            <div className="flex justify-between"><span className={p.muted}>Great-circle distance</span><span data-distance>{km.toLocaleString("en-IN")} km</span></div>
            <div className="flex justify-between"><span className={p.muted}>Time zones</span><span data-tz>IST {chennai.tz.offset} → GST {dubai.tz.offset}</span></div>
            <div className="flex justify-between"><span className={p.muted}>Dubai is</span><span>{tzDelta(chennai, dubai)}</span></div>
          </div>
        )}
      </aside>

      <main className="flex-1 min-w-0 relative overflow-hidden" style={{ background: sea }}>
        <svg viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" role="img" aria-label="Map of Chennai, Hyderabad and Dubai">
          {Array.from({ length: 9 }, (_, i) => VIEW.lon0 + i * 4.5).map((lon) => {
            const { x } = project({ lat: 0, lon });
            return <line key={`lon${lon}`} x1={x} x2={x} y1={0} y2={VIEW.h} stroke={grid} />;
          })}
          {Array.from({ length: 7 }, (_, i) => VIEW.lat0 + i * 4).map((lat) => {
            const { y } = project({ lat, lon: 0 });
            return (
              <g key={`lat${lat}`}>
                <line x1={0} x2={VIEW.w} y1={y} y2={y} stroke={grid} />
                <text x={6} y={y - 4} fontSize="10" fill={label}>{lat}°N</text>
              </g>
            );
          })}
          <text {...project({ lat: 15, lon: 63 })} fontSize="15" fill={label} letterSpacing="6" fontStyle="italic">ARABIAN SEA</text>
          <text {...project({ lat: 12, lon: 82.5 })} fontSize="11" fill={label} letterSpacing="3" fontStyle="italic">BAY OF BENGAL</text>
          <text {...project({ lat: 22.3, lon: 76.5 })} fontSize="13" fill={label} letterSpacing="5">INDIA</text>
          <text {...project({ lat: 27.6, lon: 52.2 })} fontSize="11" fill={label} letterSpacing="3">GULF</text>

          {route && (
            <path
              d={arcPath(chennai, dubai)}
              fill="none"
              stroke="#0A84FF"
              strokeWidth="2.5"
              strokeDasharray="7 6"
              strokeLinecap="round"
              data-route
              className={animate ? "maps-route-anim" : ""}
            />
          )}

          {places.map((pl) => {
            const { x, y } = project(pl);
            const sel = pl.id === selected;
            return (
              <g key={pl.id} data-pin={pl.id} onClick={() => setSelected(pl.id)} style={{ cursor: "pointer" }}>
                {sel && <circle cx={x} cy={y} r="16" fill={TONE[pl.id]} opacity="0.2" />}
                <circle cx={x} cy={y} r={sel ? 8 : 6} fill={TONE[pl.id]} stroke="white" strokeWidth="2.5" />
                <text x={x + 12} y={y + 4} fontSize="12" fontWeight="600" fill={p.dark ? "white" : "#0b2540"}>{pl.name}</text>
              </g>
            );
          })}
        </svg>
        <style>{`.maps-route-anim{animation:maps-dash 1.2s linear infinite}@keyframes maps-dash{to{stroke-dashoffset:-26}}`}</style>

        <div data-pin-card={place.id} className={`absolute left-4 right-4 bottom-4 sm:right-auto sm:max-w-sm rounded-2xl border p-4 backdrop-blur-xl ${p.dark ? "bg-black/55 border-white/10" : "bg-white/85 border-black/10"}`}>
          <div className={`text-[10px] font-semibold uppercase tracking-wide ${p.muted}`}>{place.role}</div>
          <div className="text-[15px] font-semibold">{place.region}</div>
          <p className="mt-1 leading-relaxed">{place.note}</p>
          <div className={`mt-2 flex items-center gap-1.5 text-[11px] ${p.muted}`}>
            <Clock size={12} /> {clockAt(place.tz.minutes, now)} {place.tz.label} ({place.tz.offset}) · {place.lat.toFixed(2)}°N, {place.lon.toFixed(2)}°E
          </div>
        </div>
      </main>
    </Shell>
  );
}
