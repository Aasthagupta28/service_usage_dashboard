import type { DailySummary } from "@/lib/types";

export default function RequestSparkline({ data }: { data: DailySummary[] }) {
  const width = 132;
  const height = 38;
  const gap = 2;
  const barWidth = data.length ? (width - gap * (data.length - 1)) / data.length : width;
  const max = Math.max(1, ...data.map((day) => day.requests));

  return <svg className="request-sparkline" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Daily request volume for the selected period">
    {data.map((day, index) => {
      const barHeight = Math.max(1, day.requests / max * (height - 3));
      const x = index * (barWidth + gap);
      return <rect key={day.date} x={x} y={height - barHeight} width={barWidth} height={barHeight} rx="1.5" className="request-spark-bar"><title>{day.date}: {day.requests.toLocaleString()} requests</title></rect>;
    })}
  </svg>;
}
