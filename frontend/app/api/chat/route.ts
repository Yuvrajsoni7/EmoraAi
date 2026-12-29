import { NextResponse } from "next/server";
import { hasAccess } from "@/lib/access";

export async function POST(request: Request) {
  if (!(await hasAccess())) return NextResponse.json({ detail: "Access required." }, { status: 401 });
  if (process.env.NODE_ENV === "production" && !process.env.BACKEND_ACCESS_KEY) {
    return NextResponse.json({ detail: "Backend access is not configured." }, { status: 503 });
  }
  const base = process.env.BACKEND_URL || (process.env.NODE_ENV === "development" ? "http://127.0.0.1:8000" : "");
  if (!base) return NextResponse.json({ detail: "Backend is not configured." }, { status: 503 });
  try {
    const body = await request.text();
    if (body.length > 500000) return NextResponse.json({ detail: "Request too large." }, { status: 413 });
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (process.env.BACKEND_ACCESS_KEY) headers["X-Backend-Key"] = process.env.BACKEND_ACCESS_KEY;
    const result = await fetch(base.replace(/\/$/, "") + "/api/chat/stream", {
      method: "POST", headers, body, cache: "no-store", signal: AbortSignal.timeout(360000),
    });
    if (!result.ok) return NextResponse.json({ detail: "The intelligence service is unavailable. Please try again." }, { status: result.status >= 500 ? 503 : 400 });
    return new Response(result.body, { headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    } });
  } catch {
    return NextResponse.json({ detail: "Could not reach the intelligence service." }, { status: 503 });
  }
}
