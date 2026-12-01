import { NextRequest, NextResponse } from "next/server";
import { getUsage } from "@/lib/usage";
import { CANONICAL_SERVICES } from "@/lib/types";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const service = request.nextUrl.searchParams.get("service");
  if (service && service !== "all" && !CANONICAL_SERVICES.includes(service as (typeof CANONICAL_SERVICES)[number])) {
    return NextResponse.json({ error: "Unknown service filter", allowed: ["all", ...CANONICAL_SERVICES] }, { status: 400 });
  }
  try {
    return NextResponse.json(getUsage(service === "all" ? null : service));
  } catch {
    return NextResponse.json({ error: "Usage data could not be processed" }, { status: 500 });
  }
}
