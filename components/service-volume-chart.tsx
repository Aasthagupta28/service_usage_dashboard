import type { ServiceSummary } from "@/lib/types";
import { SERVICE_COLORS } from "@/lib/chart-colors";

export default function ServiceVolumeChart({ services }: { services: ServiceSummary[] }) {
  const max = Math.max(1, ...services.map((service) => service.requests));
  if (services.length === 0) return <p className="empty-state">No service data for this selection.</p>;

  return <div className="volume-chart"><div className="chart-scale"><span>Service</span><span>Requests</span></div><ol className="volume-list">
    {services.slice().sort((a, b) => b.requests - a.requests).map((service) => <li key={service.service}>
      <div className="volume-row-head"><span className="volume-service"><i style={{ background: SERVICE_COLORS[service.service] }}/>{service.service}</span><strong>{service.requests.toLocaleString()}</strong></div>
      <div className="volume-track" role="img" aria-label={`${service.service}: ${service.requests.toLocaleString()} requests`}><span style={{ width: `${Math.max(2, service.requests / max * 100)}%`, background: SERVICE_COLORS[service.service] }}/></div>
    </li>)}
  </ol></div>;
}
