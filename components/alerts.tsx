import type { UsageResponse } from "@/lib/types";

const severityLabel = { critical: "Critical", warning: "Warning", info: "Review" };
const severityIcon = { critical: "!", warning: "!", info: "i" };

export default function Alerts({ alerts, dataQuality }: { alerts: UsageResponse["alerts"]; dataQuality: UsageResponse["dataQuality"] }) {
  return <section className="panel alerts-panel" id="alerts" aria-labelledby="alerts-heading">
    <div className="section-heading alert-heading"><div><p className="eyebrow">ATTENTION REQUIRED</p><h2 id="alerts-heading">Data quality &amp; operational alerts</h2><p className="section-subtitle">Source anomalies and notable service behavior in the selected view.</p></div><span className="issue-count">{alerts.length} {alerts.length === 1 ? "alert" : "alerts"}</span></div>
    <div className="quality-strip" aria-label="Data quality counts"><span><b>{dataQuality.rawRecords}</b><small>Source rows</small></span><span><b>{dataQuality.duplicateRecords}</b><small>Exact duplicate</small></span><span><b>{dataQuality.suspiciousRecords}</b><small>Unverified label</small></span><span><b>{dataQuality.missingP95Records}</b><small>Missing p95</small></span><span><b>{dataQuality.invalidCostRecords}</b><small>Invalid cost</small></span></div>
    {alerts.length ? <ul className="alert-list">{alerts.map((alert) => <li className={`alert-item alert-${alert.severity}`} key={alert.id}><span className="alert-icon" aria-hidden="true">{severityIcon[alert.severity]}</span><div className="alert-copy"><div className="alert-title-row"><h3>{alert.title}</h3><span className={`severity-pill severity-${alert.severity}`}>{severityLabel[alert.severity]}</span>{alert.date && <time dateTime={alert.date}>{new Intl.DateTimeFormat("en", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${alert.date}T00:00:00Z`))}</time>}</div><p>{alert.detail}</p></div></li>)}</ul> : <p className="empty-state">No flagged source records for this service.</p>}
    <p className="method-note">Original rows remain available. Exact duplicates and uncertain service attribution are excluded from usage metrics; negative cost is excluded from spend only. Missing latency is omitted from latency summaries.</p>
  </section>;
}
