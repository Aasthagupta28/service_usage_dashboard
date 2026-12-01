"use client";

import { useEffect, useState } from "react";
import Alerts from "@/components/alerts";
import CostSparkline from "@/components/cost-sparkline";
import { Icon } from "@/components/icon";
import LatencyChart from "@/components/latency-chart";
import RequestSparkline from "@/components/request-sparkline";
import RequestShareChart from "@/components/request-share-chart";
import ServiceTable from "@/components/service-table";
import ServiceVolumeChart from "@/components/service-volume-chart";
import TrendChart from "@/components/trend-chart";
import { CANONICAL_SERVICES, type UsageResponse } from "@/lib/types";

const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n);
const percent = (n: number) => `${(n * 100).toFixed(2)}%`;

export default function Dashboard() {
  const [service, setService] = useState("all");
  const [data, setData] = useState<UsageResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(null); setData(null);
    fetch(`/api/usage?service=${encodeURIComponent(service)}`, { signal: controller.signal })
      .then(async (response) => { if (!response.ok) throw new Error("Usage data could not be loaded."); return response.json() as Promise<UsageResponse>; })
      .then(setData).catch((e: unknown) => { if (e instanceof Error && e.name !== "AbortError") setError(e.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [service, retry]);

  const title = service === "all" ? "All services" : service;
  const status = error ? "Unavailable" : loading ? "Refreshing" : "Dataset loaded";
  return <div className="app-layout" id="top">
    <header className="topbar"><a className="brand" href="#top" aria-label="Opsline dashboard home"><span className="brand-monogram" aria-hidden="true">O</span><span className="brand-word">OPS<span>LINE</span></span></a><div className="topbar-meta"><span className={`load-status ${error ? "load-error" : ""}`}><i aria-hidden="true"/>{status}</span><span className="avatar" aria-label="Operations lead">OL</span></div></header>
    <div className="dashboard-body">
    <aside className="sidebar" aria-label="Dashboard navigation"><p className="sidebar-label">WORKSPACE</p><nav className="side-nav"><a className="side-nav-active" href="#overview" aria-current="page">Overview</a><a href="#trends">Usage</a><a href="#services">Services</a><a href="#service-comparison">Comparison</a><a href="#alerts">Data quality</a></nav></aside>
    <main className="content">
      <section className="hero" id="overview"><div className="hero-copy-wrap"><p className="eyebrow"><span>OVERVIEW</span><span className="crumb-slash">/</span><span>USAGE ANALYTICS</span></p><h1>Service usage</h1><p className="hero-copy">Monitor volume, reliability, and spend across your production services.</p></div><div className="filters"><div className="filter-control"><label htmlFor="service-filter">Service</label><div className="select-wrap"><select id="service-filter" value={service} onChange={(event) => setService(event.target.value)} aria-label="Filter dashboard by service"><option value="all">All services</option>{CANONICAL_SERVICES.map((name) => <option key={name} value={name}>{name}</option>)}</select><Icon name="chevron" size={16}/></div></div><div className="filter-control"><span className="control-label">Dataset range</span><div className="range-pill"><Icon name="calendar" size={15}/><span>{data ? `${data.range.from} to ${data.range.to}` : "Loading range"}</span></div></div></div></section>
      {error && <div className="error-banner" role="alert"><div><strong>Dashboard data is unavailable.</strong><span>{error}</span></div><button onClick={() => setRetry((number) => number + 1)}>Retry</button></div>}
      {loading && !data ? <div className="loading-state" role="status"><span className="spinner"/><span>Loading service usage</span></div> : data && <>
        <div className="view-context"><span className="selection-dot"/>Viewing <strong>{title}</strong><span className="context-divider"/><span>{data.services.length} {data.services.length === 1 ? "service" : "services"}</span><span className="context-spacer"/><span className="context-period">30-day dataset</span></div>
        <section className="kpi-grid" aria-label="Usage key performance indicators">
          <article className="kpi-card kpi-requests"><div className="kpi-head"><span className="kpi-label">TOTAL REQUESTS</span><span className="metric-period">30 DAYS</span></div><div className="metric-value-row"><p className="kpi-value">{data.summary.requests.toLocaleString()}</p><RequestSparkline data={data.daily}/></div><div className="kpi-bottom"><span className="kpi-support"><strong>{data.summary.errors.toLocaleString()}</strong> errors recorded</span><span className="metric-chip chip-indigo">{percent(data.summary.errorRate)} error rate</span></div></article>
          <article className="kpi-card kpi-latency"><div className="kpi-head"><span className="kpi-label">LATEST AVAILABLE P95</span><span className="metric-period">LATEST</span></div><div className="latency-readout"><p className="kpi-value">{data.summary.latestP95Ms === null ? <span className="metric-unavailable">Unavailable</span> : <>{data.summary.latestP95Ms.toLocaleString()}<small>ms</small></>}</p><div className="latency-context"><strong>{data.summary.latestP95Service ?? "No reading"}</strong><span>{data.summary.latestP95Date ?? "No available date"}</span></div></div><div className="latency-foot"><span>Most recent available observation</span><span className="latency-rule"/></div></article>
          <article className="kpi-card kpi-cost"><div className="kpi-head"><span className="kpi-label">TOTAL VALID COST</span><span className="metric-period">USD</span></div><div className="metric-value-row"><p className="kpi-value">{money(data.summary.validCostUsd)}</p><CostSparkline data={data.daily}/></div><div className="kpi-bottom"><span className="kpi-support">Daily valid spend</span><span className="metric-chip chip-neutral">30 days</span></div></article>
        </section>
        <div className="charts-grid">
          <section className="panel chart-panel chart-daily" id="trends" aria-labelledby="trend-heading"><div className="section-heading"><div><p className="eyebrow">USAGE OVER TIME</p><h2 id="trend-heading">Daily usage trend</h2><p className="section-subtitle">Day-by-day traffic and service errors.</p></div><span className="range-tag"><Icon name="calendar" size={14}/>{data.range.from} <span>to</span> {data.range.to}</span></div><TrendChart data={data.daily}/></section>
          <section className="panel chart-panel" id="services" aria-labelledby="volume-heading"><div className="section-heading"><div><p className="eyebrow">SERVICE MIX</p><h2 id="volume-heading">Requests by service</h2><p className="section-subtitle">Relative request volume in this view.</p></div></div><ServiceVolumeChart services={data.services}/></section>
          <section className="panel chart-panel" aria-labelledby="share-heading"><div className="section-heading"><div><p className="eyebrow">TRAFFIC DISTRIBUTION</p><h2 id="share-heading">Request share</h2><p className="section-subtitle">Share of included requests by service.</p></div></div><RequestShareChart services={data.services}/></section>
          <section className="panel chart-panel" aria-labelledby="latency-heading"><div className="section-heading"><div><p className="eyebrow">RESPONSE TIME</p><h2 id="latency-heading">Latest p95 latency</h2><p className="section-subtitle">Latest available daily reading, in milliseconds.</p></div></div><LatencyChart services={data.services}/></section>
        </div>
        <section className="panel table-panel" id="service-comparison" aria-labelledby="comparison-heading"><div className="section-heading"><div><p className="eyebrow">SERVICE BREAKDOWN</p><h2 id="comparison-heading">Service comparison</h2><p className="section-subtitle">Requests, reliability, latency, and spend by service.</p></div><span className="rows-count">{data.services.length} {data.services.length === 1 ? "service" : "services"}</span></div><ServiceTable services={data.services}/><p className="table-caption">Latest p95 is the most recent available daily observation. Error rate = total errors / total requests.</p></section>
        <Alerts alerts={data.alerts} dataQuality={data.dataQuality} />
      </>}
      <footer className="footer"><span>OPSLINE <span className="footer-sep">/</span> SERVICE INTELLIGENCE</span><span>{data ? `${data.dataQuality.rawRecords} source records` : "Service usage dataset"}</span></footer>
    </main>
    </div>
  </div>;
}
