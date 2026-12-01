import rawData from "../service-usage.json";
import { CANONICAL_SERVICES, type AnnotatedRecord, type CanonicalService, type DailySummary, type ServiceSummary, type UsageRecord, type UsageResponse } from "./types";

const canonicalSet = new Set<string>(CANONICAL_SERVICES);
const source = rawData as UsageRecord[];

export function validateRecords(records: unknown): UsageRecord[] {
  if (!Array.isArray(records)) throw new Error("Usage data must be an array");
  return records.map((item, index) => {
    if (!item || typeof item !== "object") throw new Error(`Record ${index} must be an object`);
    const row = item as Record<string, unknown>;
    const date = row.date;
    const service = row.service;
    const region = row.region;
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`)) || new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date) throw new Error(`Record ${index} has an invalid date`);
    if (typeof service !== "string" || !service.trim()) throw new Error(`Record ${index} has an invalid service`);
    if (typeof region !== "string" || !region.trim()) throw new Error(`Record ${index} has an invalid region`);
    for (const key of ["requests", "errors"] as const) if (!Number.isInteger(row[key]) || (row[key] as number) < 0) throw new Error(`Record ${index} has invalid ${key}`);
    if (!(row.p95_ms === null || (Number.isFinite(row.p95_ms) && Number.isInteger(row.p95_ms) && (row.p95_ms as number) >= 0))) throw new Error(`Record ${index} has invalid p95_ms`);
    if (typeof row.cost_usd !== "number" || !Number.isFinite(row.cost_usd)) throw new Error(`Record ${index} has invalid cost_usd`);
    return { date, service, region, requests: row.requests as number, errors: row.errors as number, p95_ms: row.p95_ms as number | null, cost_usd: row.cost_usd };
  });
}

export function annotateRecords(input: UsageRecord[]): AnnotatedRecord[] {
  const validated = validateRecords(input);
  const seen = new Set<string>();
  return validated.map((record) => {
    const key = JSON.stringify([record.date, record.service, record.region, record.requests, record.errors, record.p95_ms, record.cost_usd]);
    const duplicate = seen.has(key);
    seen.add(key);
    const issues: AnnotatedRecord["issues"] = [];
    if (duplicate) issues.push("duplicate");
    if (record.service.toLowerCase() === "payments-api" && record.service !== "payments-api") issues.push("suspicious-service-case");
    if (record.cost_usd < 0) issues.push("invalid-cost");
    return { ...record, issues, includedInMetrics: !duplicate && !issues.includes("suspicious-service-case") };
  });
}

const round = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const isService = (value: string): value is CanonicalService => canonicalSet.has(value);

export function getUsage(serviceParam: string | null = null): UsageResponse {
  const service = serviceParam ?? "all";
  if (service !== "all" && !isService(service)) throw new Error("Unknown service filter");
  const annotated = annotateRecords(source);
  const scoped = annotated.filter((r) => service === "all" || r.service.toLowerCase() === service);
  const included = scoped.filter((r) => r.includedInMetrics);
  const dates = [...new Set(source.map((r) => r.date))].sort();
  const from = dates[0] ?? "";
  const to = dates.at(-1) ?? "";
  const latestDate = scoped.reduce<string | null>((latest, r) => r.p95_ms !== null && (!latest || r.date > latest) ? r.date : latest, null);
  const latestCandidates = scoped.filter((r) => r.date === latestDate && r.p95_ms !== null && r.includedInMetrics);
  const latest = latestCandidates.reduce<AnnotatedRecord | null>((best, r) => !best || r.p95_ms! > best.p95_ms! ? r : best, null);

  const services: ServiceSummary[] = CANONICAL_SERVICES.filter((s) => service === "all" || service === s).map((name) => {
    const rows = included.filter((r) => r.service === name);
    const excludedRecords = scoped.filter((r) => r.service.toLowerCase() === name && !r.includedInMetrics).length;
    const requests = rows.reduce((sum, r) => sum + r.requests, 0);
    const errors = rows.reduce((sum, r) => sum + r.errors, 0);
    const p95Rows = rows.filter((r) => r.p95_ms !== null).sort((a, b) => b.date.localeCompare(a.date));
    const costs = rows.filter((r) => r.cost_usd >= 0).reduce((sum, r) => sum + r.cost_usd, 0);
    return { service: name, requests, errors, errorRate: requests ? errors / requests : 0, latestP95Ms: p95Rows[0]?.p95_ms ?? null, costUsd: round(costs), records: rows.length, excludedRecords };
  });
  const daily: DailySummary[] = dates.map((date) => {
    const rows = included.filter((r) => r.date === date);
    return { date, requests: rows.reduce((s, r) => s + r.requests, 0), errors: rows.reduce((s, r) => s + r.errors, 0), costUsd: round(rows.filter((r) => r.cost_usd >= 0).reduce((s, r) => s + r.cost_usd, 0)) };
  });
  // For a single-service view, keep all 30 calendar days and emit zero only when that service has no included row.
  if (service !== "all") {
    for (const day of daily) {
      const rows = included.filter((r) => r.date === day.date && r.service === service);
      day.requests = rows.reduce((s, r) => s + r.requests, 0);
      day.errors = rows.reduce((s, r) => s + r.errors, 0);
      day.costUsd = round(rows.filter((r) => r.cost_usd >= 0).reduce((s, r) => s + r.cost_usd, 0));
    }
  }
  const requests = included.reduce((s, r) => s + r.requests, 0);
  const errors = included.reduce((s, r) => s + r.errors, 0);
  const validCostUsd = round(included.filter((r) => r.cost_usd >= 0).reduce((s, r) => s + r.cost_usd, 0));
  const alerts: UsageResponse["alerts"] = [];
  const add = (id: string, severity: "critical" | "warning" | "info", title: string, detail: string, date?: string) => alerts.push({ id, severity, title, detail, date });
  if (scoped.some((r) => r.issues.includes("duplicate"))) add("duplicate", "warning", "Exact duplicate excluded", "The second identical payments-api row on October 12 is retained in source records and excluded from metrics.", "2026-10-12");
  if (scoped.some((r) => r.issues.includes("suspicious-service-case"))) add("service-case", "warning", "Unverified service label", "The original Payments-API row on October 19 is preserved and excluded from metrics because its attribution is uncertain; it resembles a web-gateway record but is not relabeled.", "2026-10-19");
  const missing = scoped.filter((r) => r.p95_ms === null);
  if (missing.length) add("missing-p95", "info", "Missing p95 latency", `${missing.map((r) => `${r.service} on ${r.date}`).join("; ")}. Missing values are omitted from latency calculations.`);
  const invalidCosts = scoped.filter((r) => r.cost_usd < 0);
  if (invalidCosts.length) add("negative-cost", "warning", "Negative cost excluded", `Search on October 9 reports $${Math.abs(invalidCosts[0].cost_usd).toFixed(2)}. The row is preserved; this invalid cost is excluded from spend totals.`, "2026-10-09");
  const searchRows = included.filter((r) => r.service === "search").sort((a, b) => a.date.localeCompare(b.date));
  if (service === "all" || service === "search") {
    const start = searchRows.find((r) => r.date === "2026-10-21");
    const end = searchRows.find((r) => r.date === "2026-10-30");
    if (start && end) add("search-surge", "critical", "Search latency and errors accelerating", `From Oct 21 to Oct 30, p95 rose ${start.p95_ms} → ${end.p95_ms} ms and daily errors rose ${start.errors.toLocaleString()} → ${end.errors.toLocaleString()}.`, "2026-10-30");
  }
  const rawRecords = scoped.length;
  return {
    service: service as UsageResponse["service"], range: { from, to },
    summary: { requests, errors, errorRate: requests ? errors / requests : 0, latestP95Ms: latest?.p95_ms ?? null, latestP95Service: latest?.service ?? null, latestP95Date: latest?.date ?? null, validCostUsd },
    daily, services, alerts,
    dataQuality: { rawRecords, duplicateRecords: scoped.filter((r) => r.issues.includes("duplicate")).length, suspiciousRecords: scoped.filter((r) => r.issues.includes("suspicious-service-case")).length, missingP95Records: missing.length, invalidCostRecords: invalidCosts.length },
    records: scoped,
  };
}
