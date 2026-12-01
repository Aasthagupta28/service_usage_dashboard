import type { DailySummary } from "@/lib/types";

export default function CostSparkline({ data }: { data: DailySummary[] }) {
  const width = 118;
  const height = 40;
  const inset = 3;
  const values = data.map((item) => item.costUsd);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const span = max - min || 1;
  const points = values.map((value, index) => {
    const x = inset + (width - inset * 2) * (values.length < 2 ? 0.5 : index / (values.length - 1));
    const y = height - inset - ((value - min) / span) * (height - inset * 2);
    return `${x},${y}`;
  });
  const area = `${inset},${height - inset} ${points.join(" ")} ${width - inset},${height - inset}`;

  return <svg className="cost-sparkline" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Valid daily spend trend">
    <polygon points={area} className="spark-area"/>
    <polyline points={points.join(" ")} className="spark-line"/>
    {values.length > 0 && <circle cx={points.at(-1)?.split(",")[0]} cy={points.at(-1)?.split(",")[1]} r="2.7" className="spark-point"/>}
  </svg>;
}
