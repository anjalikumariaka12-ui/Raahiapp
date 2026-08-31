import { useEffect, useState } from "react";
import "./shared.css";
import MapView from "../components/MapView";
import StatusPill from "../components/StatusPill";
import { useTripSimulation } from "../lib/useTripSimulation";
import { ESCALATION_STEPS } from "../lib/mockData";

export default function LiveTripScreen({ route, onEndTrip }) {
  const sim = useTripSimulation(route.path, { speed: 0.006 });
  const [escalationStep, setEscalationStep] = useState(0); // 0 none, 1 checkin, 2 contacts, 3 control-room
  const [checkinTimer, setCheckinTimer] = useState(30);

  useEffect(() => {
    if (sim.deviated && escalationStep === 0) {
      setEscalationStep(1);
      setCheckinTimer(30);
    }
  }, [sim.deviated, escalationStep]);

  useEffect(() => {
    if (escalationStep !== 1) return undefined;
    if (checkinTimer <= 0) {
      setEscalationStep(2);
      return undefined;
    }
    const id = setTimeout(() => setCheckinTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [escalationStep, checkinTimer]);

  function resolveAll() {
    setEscalationStep(0);
    sim.resolveDeviation();
  }

  function manualSOS() {
    sim.triggerDeviation();
    setEscalationStep(2);
  }

  const mapRoute = [{ id: route.id, path: route.path, color: "#49CDA8", weight: 5, opacity: 0.85 }];

  return (
    <div className="screen">
      <div className="screen-header" style={{ paddingBottom: 0 }}>
        <button className="back-btn" onClick={onEndTrip} aria-label="End trip">
          ‹ End trip
        </button>
        <div className="row" style={{ marginTop: 8, alignItems: "flex-start" }}>
          <div>
            <h1 className="screen-title" style={{ fontSize: 19 }}>{route.name}</h1>
            <p className="screen-subtitle">Live trip monitoring</p>
          </div>
          <StatusPill tone={escalationStep === 0 ? "safe" : escalationStep === 1 ? "warn" : "danger"}>
            {escalationStep === 0 ? "On expected path" : escalationStep === 1 ? "Checking in" : "Escalating"}
          </StatusPill>
        </div>
      </div>

      <div style={{ height: 230, flexShrink: 0, margin: "12px 20px 0", borderRadius: 18, overflow: "hidden", border: "1px solid var(--border)" }}>
        <MapView
          routes={mapRoute}
          marker={sim.position}
          markerColor={escalationStep === 0 ? "var(--teal)" : "var(--coral)"}
          zoom={13}
        />
      </div>

      <div className="screen-body" style={{ paddingTop: 12 }}>
        {escalationStep === 0 ? (
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.55 }}>
              We're comparing this trip's live path against the route you chose. If it drifts or stalls in a
              low-safety zone, we'll check in with you before doing anything else.
            </p>
            <button className="btn btn-ghost" onClick={sim.triggerDeviation}>
              Simulate a route deviation (demo)
            </button>
          </div>
        ) : (
          <div className="card card-raised">
            <p className="section-label" style={{ marginBottom: 10 }}>Alert escalation</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {ESCALATION_STEPS.map((step, i) => {
                const stepNumber = i + 1;
                const state = stepNumber < escalationStep ? "done" : stepNumber === escalationStep ? "active" : "pending";
                return (
                  <div key={step.id} style={{ display: "flex", gap: 12 }}>
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: "50%",
                        flexShrink: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 11,
                        fontWeight: 600,
                        background:
                          state === "pending" ? "rgba(244,241,234,0.08)" : state === "active" ? "var(--coral)" : "var(--teal)",
                        color: state === "pending" ? "var(--text-muted)" : "#0B0F1D",
                      }}
                    >
                      {state === "done" ? "✓" : stepNumber}
                    </div>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: state === "pending" ? "var(--text-muted)" : "var(--text-primary)" }}>
                        {step.title}
                        {state === "active" && stepNumber === 1 ? ` · ${checkinTimer}s` : ""}
                      </div>
                      <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 2, lineHeight: 1.5 }}>
                        {step.detail}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={resolveAll}>
              I'm safe — stop the alert
            </button>
          </div>
        )}

        <button className="btn btn-danger" onClick={manualSOS}>
          SOS — alert my contacts now
        </button>
      </div>
    </div>
  );
}
