import type { ReactNode, SVGProps } from "react";

type IconName = "brand" | "requests" | "latency" | "cost" | "calendar" | "chevron" | "info" | "alert" | "check" | "services";

const paths: Record<IconName, ReactNode> = {
  brand: <><path d="M4 17V7"/><path d="M10 17V4"/><path d="M16 17v-7"/></>,
  requests: <><path d="M3 17.5 8 12l3.5 3.5L18 7"/><path d="M13.5 7H18v4.5"/></>,
  latency: <><path d="M2.5 12h3l2-6 4 12 2.5-8 2 4h3.5"/></>,
  cost: <><path d="M12 3v18"/><path d="M17 7.5c0-1.4-1.9-2.5-4.5-2.5S8 6.1 8 7.5 9.9 10 12.5 10s4.5 1.1 4.5 2.5-1.9 2.5-4.5 2.5S8 13.9 8 12.5"/><path d="M8 16c0 1.4 1.9 2.5 4.5 2.5"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
  chevron: <path d="m7 10 5 5 5-5"/>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></>,
  alert: <><path d="M10.3 4.3 2.8 17.2A1.8 1.8 0 0 0 4.4 20h15.2a1.8 1.8 0 0 0 1.6-2.8L13.7 4.3a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 16.5h.01"/></>,
  check: <><path d="m5 12 4 4L19 6"/></>,
  services: <><rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M7 7h.01M7 17h.01M11 7h6M11 17h6"/></>,
};

export function Icon({ name, size = 18, ...props }: SVGProps<SVGSVGElement> & { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false" {...props}>{paths[name]}</svg>;
}
