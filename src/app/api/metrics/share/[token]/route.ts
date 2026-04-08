import { NextRequest, NextResponse } from "next/server";
import { getDashboardDataByToken } from "@/lib/metrics";

/**
 * GET /api/metrics/share/:token
 * Public endpoint - returns dashboard data for a shared client link
 * No authentication required
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const data = await getDashboardDataByToken(token);

  if (!data) {
    return NextResponse.json({ error: "Invalid or expired link" }, { status: 404 });
  }

  // Add CORS and cache headers for iframe embedding
  const response = NextResponse.json(data);
  response.headers.set("Access-Control-Allow-Origin", "*");
  response.headers.set("Cache-Control", "public, max-age=60");
  return response;
}
