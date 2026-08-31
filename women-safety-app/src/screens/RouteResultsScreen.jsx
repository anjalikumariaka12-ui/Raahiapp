import { useState } from "react";
import "./shared.css";
import MapView from "../components/MapView";
import SafetyScoreRing from "../components/SafetyScoreRing";
import StatusPill from "../components/StatusPill";
import { ROUTES } from "../lib/mockData";

function toneFor(score) {
  if (score >= 75) return "safe";
  if (score >= 55) return "warn";
  return "danger";
}

function colorFor(score) {
  if (score >= 75) return "#49CDA8";
  if (score >= 55) return "#E8A94C";
  return "#E8604C";
}

export default function RouteResultsScreen({ trip, onBack, onStartTrip }) {
  const [activeId, setActiveId] = useState(ROUTES[0].id);
  const active = ROUTES.find((r) => r.id === activeId);

  const mapRoutes = ROUTES.map((r) => ({
    id: r.id,
    path: r.path,
    color: colorFor(r.score),
    weight: r.id === activeId ? 6 : 3,
    opacity: r.id === activeId ? 0.95 : 0.35,
  }));
  // Draw the active route last so it renders on top of the others.
  mapRoutes.sort((a, b) => (a.id === activeId ? 1 : 0) - (b.id === activeId ? 1 : 0));

  return (
    <div className="screen">
      <div className="screen-header" style={{ paddingBottom: 0 }}>
        <button className="back-btn" onClick={onBack} aria-label="Back">
          ‹ Back
        </button>
        <h1 className="screen-title" style={{ fontSize: 20, marginTop: 10 }}>
          To {trip?.destination || "your destination"}
        </h1>
        <p className="screen-subtitle">{ROUTES.length} routes compared · {trip?.mode === "walk" ? "on foot" : "by cab"}</p>
      </div>

      <div style={{ height: 190, flexShrink: 0, margin: "12px 20px 0", borderRadius: 18, overflow: "hidden", border: "1px solid var(--border)" }}>
        <MapView routes={mapRoutes} zoom={13} />
      </div>

      <div className="screen-body" style={{ paddingTop: 12 }}>
        {ROUTES.map((route) => {
          const isActive = route.id === activeId;
          return (
            <button
              key={route.id}
              className={`card route-card ${isActive ? "route-card-active" : ""}`}
              onClick={() => setActiveId(route.id)}
            >
              <div className="row" style={{ alignItems: "flex-start" }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <SafetyScoreRing score={route.score} size={48} />
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontWeight: 600, fontSize: 14.5 }}>{route.name}</div>
                    <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 2 }}>
                      {route.minutes} min · {route.distanceKm} km
                    </div>
                  </div>
                </div>
                <StatusPill tone={toneFor(route.score)}>{route.tag}</StatusPill>
              </div>

              {isActive && (
                <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                  {route.factors.map((f) => (
                    <div key={f.label}>
                      <div className="row" style={{ marginBottom: 4 }}>
                        <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{f.label}</span>
                        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{Math.round(f.value * 100)}%</span>
                      </div>
                      <div className="factor-bar-track">
                        <div
                          className="factor-bar-fill"
                          style={{ width: `${f.value * 100}%`, background: colorFor(route.score) }}
                        />
                      </div>
                    </div>
                  ))}
                  <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: "2px 0 0", lineHeight: 1.5 }}>
                    {route.note}
                  </p>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div style={{ padding: "0 20px 22px" }}>
        <button className="btn btn-primary" onClick={() => onStartTrip(active)}>
          Start trip on {active.name}
        </button>
      </div>
    </div>
  );
}
