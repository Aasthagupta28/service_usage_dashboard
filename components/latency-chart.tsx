import type { ServiceSummary } from "@/lib/types";
import { SERVICE_COLORS } from "@/lib/chart-colors";

const labels: Record<string, string> = { "auth-api": "Auth", "payments-api": "Payments", search: "Search", notifications: "Notify", reports: "Reports", "media-resize": "Media", "web-gateway": "Gateway", ledger: "Ledger" };

export default function LatencyChart({ services }: { services: ServiceSummary[] }) {
  const rows = services.filter((service) => service.latestP95Ms !== null);
  const width = Math.max(440, rows.length * 66 + 46);
  const height = 212, left = 38, right = 12, top = 17, bottom = 52;
  const plotWidth = width - left - right, plotHeight = height - top - bottom;
  const max = Math.max(1, ...rows.map((service) => service.latestP95Ms ?? 0));
  if (rows.length === 0) return <p className="empty-state">No latency observations for this selection.</p>;

  return <div className="latency-chart-scroll"><svg viewBox={`0 0 ${width} ${height}`} className="latency-svg" role="img" aria-label="Latest p95 latency by service">
    {[0, 1 / 3, 2 / 3, 1].map((ratio) => { const y = top + plotHeight * (1 - ratio); return <g key={ratio}><line x1={left} x2={width - right} y1={y} y2={y} className="chart-grid"/><text x={left - 7} y={y + 3} textAnchor="end" className="chart-axis">{Math.round(max * ratio)}</text></g>; })}
    {rows.map((service, index) => {
      const slot = plotWidth / rows.length;
      const barWidth = Math.min(32, slot * .52);
      const x = left + slot * index + (slot - barWidth) / 2;
      const barHeight = (service.latestP95Ms ?? 0) / max * plotHeight;
      const labelX = left + slot * index + slot / 2;
      return <g key={service.service}><rect x={x} y={top + plotHeight - barHeight} width={barWidth} height={barHeight} rx="4" fill={SERVICE_COLORS[service.service]} className="latency-bar"><title>{service.service}: {service.latestP95Ms} ms</title></rect><text x={labelX} y={top + plotHeight - barHeight - 6} textAnchor="middle" className="bar-value">{service.latestP95Ms}</text><text x={labelX} y={height - 24} textAnchor="end" transform={`rotate(-35 ${labelX} ${height - 24})`} className="service-axis">{labels[service.service] ?? service.service}</text></g>;
    })}
  </svg></div>;
}
