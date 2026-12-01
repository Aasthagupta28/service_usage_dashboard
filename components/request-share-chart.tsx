import type { ServiceSummary } from "@/lib/types";
import { SERVICE_COLORS } from "@/lib/chart-colors";

const compact = (n: number) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);

export default function RequestShareChart({ services }: { services: ServiceSummary[] }) {
  const total = services.reduce((sum, service) => sum + service.requests, 0);
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  if (services.length === 0 || total === 0) return <p className="empty-state">No request data for this selection.</p>;

  return <div className="share-chart">
    <div className="donut-wrap"><svg viewBox="0 0 180 180" role="img" aria-label="Request share by service">
      <circle cx="90" cy="90" r={radius} className="donut-track"/>
      {services.map((service) => {
        const length = service.requests / total * circumference;
        const current = offset;
        offset += length;
        return <circle key={service.service} cx="90" cy="90" r={radius} fill="none" stroke={SERVICE_COLORS[service.service]} strokeWidth="24" strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={-current} className="donut-segment" transform="rotate(-90 90 90)"><title>{service.service}: {((service.requests / total) * 100).toFixed(1)}%</title></circle>;
      })}
      <text x="90" y="86" textAnchor="middle" className="donut-total">{compact(total)}</text><text x="90" y="104" textAnchor="middle" className="donut-caption">requests</text>
    </svg></div>
    <ul className="share-legend">{services.slice().sort((a, b) => b.requests - a.requests).map((service) => <li key={service.service}><span className="share-label"><i style={{ background: SERVICE_COLORS[service.service] }}/>{service.service}</span><strong>{((service.requests / total) * 100).toFixed(1)}%</strong></li>)}</ul>
  </div>;
}
