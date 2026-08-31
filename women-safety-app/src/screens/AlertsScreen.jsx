import "./shared.css";
import StatusPill from "../components/StatusPill";
import { ALERT_HISTORY, EMERGENCY_CONTACTS } from "../lib/mockData";

function toneFor(level) {
  if (level === "none") return "safe";
  if (level === "checkin") return "warn";
  return "danger";
}

export default function AlertsScreen() {
  return (
    <div className="screen">
      <div className="screen-header">
        <h1 className="screen-title">Alerts &amp; contacts</h1>
        <p className="screen-subtitle">Everything that's happened on your trips, and who gets notified.</p>
      </div>

      <div className="screen-body">
        <div>
          <p className="section-label" style={{ marginBottom: 8 }}>Trip history</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {ALERT_HISTORY.map((a) => (
              <div className="card" key={a.id}>
                <div className="row" style={{ alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{a.route}</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{a.date}</div>
                  </div>
                  <StatusPill tone={toneFor(a.level)}>
                    {a.level === "none" ? "No alert" : a.level === "checkin" ? "Checked in" : "Contacts alerted"}
                  </StatusPill>
                </div>
                <p style={{ margin: "10px 0 0", fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  {a.outcome}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="section-label" style={{ marginBottom: 8 }}>Emergency contacts</p>
          <div className="card" style={{ padding: "6px 14px" }}>
            {EMERGENCY_CONTACTS.map((c) => (
              <div key={c.id} className="row" style={{ padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 500 }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{c.phone}</div>
                </div>
                {c.primary && <StatusPill tone="warn">Primary</StatusPill>}
              </div>
            ))}
          </div>
          <button className="btn btn-ghost" style={{ marginTop: 10 }}>
            + Add emergency contact
          </button>
        </div>
      </div>
    </div>
  );
}
