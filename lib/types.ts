export const CANONICAL_SERVICES = [
  "auth-api", "payments-api", "search", "notifications",
  "reports", "media-resize", "web-gateway", "ledger",
] as const;

export type CanonicalService = (typeof CANONICAL_SERVICES)[number];

export interface UsageRecord {
  date: string;
  service: string;
  region: string;
  requests: number;
  errors: number;
  p95_ms: number | null;
  cost_usd: number;
}

export type RecordIssue = "duplicate" | "suspicious-service-case" | "invalid-cost";
export interface AnnotatedRecord extends UsageRecord {
  issues: RecordIssue[];
  includedInMetrics: boolean;
}

export interface ServiceSummary {
  service: CanonicalService;
  requests: number;
  errors: number;
  errorRate: number;
  latestP95Ms: number | null;
  costUsd: number;
  records: number;
  excludedRecords: number;
}

export interface DailySummary {
  date: string;
  requests: number;
  errors: number;
  costUsd: number;
}

export interface UsageResponse {
  service: "all" | CanonicalService;
  range: { from: string; to: string };
  summary: {
    requests: number;
    errors: number;
    errorRate: number;
    latestP95Ms: number | null;
    latestP95Service: string | null;
    latestP95Date: string | null;
    validCostUsd: number;
  };
  daily: DailySummary[];
  services: ServiceSummary[];
  alerts: { id: string; severity: "critical" | "warning" | "info"; title: string; detail: string; date?: string }[];
  dataQuality: { rawRecords: number; duplicateRecords: number; suspiciousRecords: number; missingP95Records: number; invalidCostRecords: number };
  records: AnnotatedRecord[];
}
