import type { ServiceSummary } from "@/lib/types";

const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(value);
const percent = (value: number) => `${(value * 100).toFixed(2)}%`;

export default function ServiceTable({ services }: { services: ServiceSummary[] }) {
  if (services.length === 0) return <p className="empty-state">No services match this selection.</p>;

  return <div className="table-scroll"><table>
    <caption className="sr-only">Service requests, errors, error rate, latest p95 latency, cost, and data review status</caption>
    <thead><tr><th scope="col">Service</th><th scope="col" className="numeric">Requests</th><th scope="col" className="numeric">Errors</th><th scope="col" className="numeric">Error rate</th><th scope="col" className="numeric">Latest p95</th><th scope="col" className="numeric">Cost (USD)</th></tr></thead>
    <tbody>{services.map((service) => <tr key={service.service}>
      <th scope="row"><span className="service-name"><i className={`service-mark mark-${service.service}`} aria-hidden="true"/>{service.service}</span>
        {service.excludedRecords > 0 ? <span className="service-review"><span/>Data review</span> : <span className="service-source"><span/>Included in metrics</span>}
      </th>
      <td className="numeric value-strong">{service.requests.toLocaleString()}</td>
      <td className="numeric">{service.errors.toLocaleString()}</td>
      <td className="numeric"><span className="rate-value">{percent(service.errorRate)}</span></td>
      <td className="numeric">{service.latestP95Ms === null ? <span className="missing">Unavailable</span> : <span className="latency-value">{service.latestP95Ms.toLocaleString()}<small>ms</small></span>}</td>
      <td className="numeric value-strong">{money(service.costUsd)}</td>
    </tr>)}</tbody>
  </table></div>;
}
