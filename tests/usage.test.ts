import { describe, expect, it } from "vitest";
import { annotateRecords, getUsage, validateRecords } from "../lib/usage";
import type { UsageRecord } from "../lib/types";

const row: UsageRecord = { date: "2026-10-01", service: "auth-api", region: "ap-south-1", requests: 100, errors: 2, p95_ms: 50, cost_usd: 1 };

describe("usage data validation", () => {
  it("accepts null latency and preserves the source shape", () => {
    expect(validateRecords([{ ...row, p95_ms: null }])[0].p95_ms).toBeNull();
  });
  it("rejects invalid dates and negative counts", () => {
    expect(() => validateRecords([{ ...row, date: "bad" }])).toThrow(/date/);
    expect(() => validateRecords([{ ...row, date: "2026-02-31" }])).toThrow(/date/);
    expect(() => validateRecords([{ ...row, errors: -1 }])).toThrow(/errors/);
  });
});

describe("record annotations and aggregation", () => {
  it("detects exact duplicate rows without removing their source copy", () => {
    const result = annotateRecords([row, row]);
    expect(result).toHaveLength(2);
    expect(result[1].issues).toContain("duplicate");
    expect(result[1].includedInMetrics).toBe(false);
  });
  it("excludes uncertain attribution from metrics and retains the original label", () => {
    const result = annotateRecords([{ ...row, service: "Payments-API" }]);
    expect(result[0].service).toBe("Payments-API");
    expect(result[0].issues).toContain("suspicious-service-case");
    expect(result[0].includedInMetrics).toBe(false);
  });
  it("excludes a negative value from spend while keeping usage metrics", () => {
    const result = annotateRecords([{ ...row, cost_usd: -10 }]);
    expect(result[0].includedInMetrics).toBe(true);
    expect(result[0].issues).toContain("invalid-cost");
  });
});

describe("dashboard aggregation and filters", () => {
  it("returns expected default totals and data quality flags", () => {
    const result = getUsage();
    expect(result.services).toHaveLength(8);
    expect(result.daily).toHaveLength(30);
    expect(result.dataQuality.duplicateRecords).toBe(1);
    expect(result.dataQuality.suspiciousRecords).toBe(1);
    expect(result.dataQuality.missingP95Records).toBe(2);
    expect(result.dataQuality.invalidCostRecords).toBe(1);
    expect(result.records).toHaveLength(241);
    expect(result.summary.validCostUsd).toBeGreaterThan(0);
    expect(result.summary.errorRate).toBeGreaterThan(0);
  });
  it("filters metrics and alerts consistently to a canonical service", () => {
    const result = getUsage("search");
    expect(result.services).toHaveLength(1);
    expect(result.services[0].service).toBe("search");
    expect(result.records.every((r) => r.service.toLowerCase() === "search")).toBe(true);
    expect(result.alerts.map((a) => a.id)).toContain("negative-cost");
    expect(result.alerts.map((a) => a.id)).toContain("search-surge");
    expect(result.alerts.map((a) => a.id)).not.toContain("duplicate");
    expect(() => getUsage("Payments-API")).toThrow(/Unknown/);
  });
});
