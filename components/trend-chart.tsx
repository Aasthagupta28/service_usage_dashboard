import type { DailySummary } from "@/lib/types";

const formatDate = (value: string) => new Intl.DateTimeFormat("en", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
const formatAxis = (value: number) => value >= 1000 ? `${(value / 1000).toFixed(value >= 10000 ? 0 : 1).replace(/\.0$/, "")}k` : `${Math.round(value)}`;

function Trend({ data, metric, title, tone }: { data: DailySummary[]; metric: "requests" | "errors"; title: string; tone: "indigo" | "coral" }) {
  const width = 940, height = 178, left = 57, right = 14, top = 17, bottom = 30;
  const plotWidth = width - left - right, plotHeight = height - top - bottom;
  const maxValue = Math.max(1, ...data.map((item) => item[metric]));
  const step = data.length > 1 ? plotWidth / data.length : plotWidth;
  const coordinates = data.map((item, index) => ({ x: left + step * index + step / 2, y: top + plotHeight - item[metric] / maxValue * plotHeight, item }));
  const linePath = coordinates.map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`).join(" ");
  const areaPath = coordinates.length ? `${linePath} L${coordinates.at(-1)?.x},${top + plotHeight} L${coordinates[0].x},${top + plotHeight} Z` : "";
  const ticks = [0, 1 / 3, 2 / 3, 1];

  return <div className={`trend-block trend-${tone}`}>
    <div className="trend-block-title"><span className="trend-symbol" aria-hidden="true"/><h3>{title}</h3><span className="trend-peak">Peak <strong>{Math.max(0, ...data.map((item) => item[metric])).toLocaleString()}</strong></span></div>
    {data.length === 0 ? <p className="empty-state">No usage data in this range.</p> : <div className="trend-plot-scroll"><svg className="trend-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Daily ${title.toLowerCase()} trend`}>
      <defs><linearGradient id={`fill-${metric}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" className={`fill-stop fill-${tone}`}/><stop offset="100%" className="fill-end"/></linearGradient></defs>
      {ticks.map((ratio) => { const y = top + plotHeight * (1 - ratio); const value = Math.round(maxValue * ratio); return <g key={ratio}><line x1={left} x2={width - right} y1={y} y2={y} className="chart-gridline"/><text x={left - 9} y={y + 4} textAnchor="end" className="chart-axis-label">{formatAxis(value)}</text></g>; })}
      <path d={areaPath} fill={`url(#fill-${metric})`}/><path d={linePath} className="area-line"/>
      {coordinates.map(({ x, y, item }) => <circle key={item.date} cx={x} cy={y} r="2.8" className="area-point"><title>{formatDate(item.date)} · {item[metric].toLocaleString()} {title.toLowerCase()}</title></circle>)}
      {data.map((item, index) => (index % 5 === 0 || index === data.length - 1) && <text key={`date-${item.date}`} x={left + step * index + step / 2} y={height - 7} textAnchor="middle" className="chart-axis-label">{formatDate(item.date)}</text>)}
    </svg></div>}
  </div>;
}

export default function TrendChart({ data }: { data: DailySummary[] }) {
  return <div className="trend-chart" aria-label="Usage trends">
    <Trend data={data} metric="requests" title="Requests" tone="indigo"/>
    <Trend data={data} metric="errors" title="Errors" tone="coral"/>
    <div className="chart-note">Daily totals · UTC <span>Hover a point or bar for the exact daily value</span></div>
  </div>;
}
