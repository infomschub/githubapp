import { NextRequest, NextResponse } from "next/server";
import { getAllClientsDashboard, getDashboardData } from "@/lib/metrics";

/**
 * GET /api/metrics?clientId=xxx - Get metrics for a specific client
 * GET /api/metrics - Get metrics for all clients (agency view)
 */
export async function GET(req: NextRequest) {
  const clientId = req.nextUrl.searchParams.get("clientId");

  if (clientId) {
    const data = await getDashboardData(clientId);
    if (!data) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }
    return NextResponse.json(data);
  }

  const all = await getAllClientsDashboard();
  return NextResponse.json(all);
}
