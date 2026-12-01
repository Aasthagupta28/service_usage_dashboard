# Service Usage Dashboard

A responsive operations dashboard for the 30-day service usage dataset. Built with Next.js App Router, TypeScript, and a small server-side aggregation layer. The original `service-usage.json` is read as-is and is never rewritten.

## Requirements

- Node.js 20.9 or later
- npm

## Run locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The dashboard reads its data through `GET /api/usage`.

Run the unit suite with `npm test` and create a production build with `npm run build`.

## API

`GET /api/usage` returns an all-service view. Add `?service=search` to filter the summary, daily trend, service table, alerts, and source records to a canonical service. `?service=all` is equivalent to the default. Unsupported filters return HTTP 400.

The response includes period summary KPIs, daily aggregates, per-service summaries, quality counts, alert details, and preserved annotated source rows. Each source row carries its original field values, issue labels, and `includedInMetrics` status.

## Data treatment

- Exact duplicate rows remain in the response. Only subsequent identical copies are excluded from all aggregates.
- The Oct 19 `Payments-API` capitalization anomaly remains unchanged and is excluded from aggregates because its service attribution is uncertain. The dashboard does not guess a replacement label.
- A negative cost remains on its source row and is excluded from spend totals only. Its requests/errors and latency remain eligible for metrics.
- Null latency stays null and is omitted from latency summaries.
- Error rate is total errors divided by total included requests. Latest p95 is the latest available daily observation, not a recomputation across daily p95 values.

## Project map

- `app/api/usage/route.ts` — API endpoint and query validation
- `lib/usage.ts` — data validation, issue annotation, and aggregation
- `components/` — dashboard, chart, comparison table, and alert panels
- `tests/usage.test.ts` — validation and aggregation tests
