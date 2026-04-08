import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fetchFbInsights } from "@/lib/facebook";
import { fetchGhlMetrics } from "@/lib/ghl";

/**
 * POST /api/sync
 * Syncs metrics from Facebook Ads + GHL for all configured clients
 * Optionally pass ?clientId=xxx to sync a single client
 * Secured with SYNC_SECRET header
 */
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-sync-secret");
  if (secret !== process.env.SYNC_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const clientId = searchParams.get("clientId");

  const where = clientId ? { id: clientId } : {};
  const clients = await prisma.client.findMany({ where });

  const results: { clientId: string; name: string; status: string; error?: string }[] = [];

  for (const client of clients) {
    try {
      // Determine date range: sync last 61 days to cover the 60-day window
      const until = new Date();
      const since = new Date();
      since.setUTCDate(since.getUTCDate() - 61);

      const sinceStr = since.toISOString().slice(0, 10);
      const untilStr = until.toISOString().slice(0, 10);

      // Fetch Facebook Ads data
      let fbData: { date: string; spend: number; leads: number }[] = [];
      if (client.fbAdAccountId && client.fbAccessToken) {
        fbData = await fetchFbInsights(
          client.fbAdAccountId,
          client.fbAccessToken,
          sinceStr,
          untilStr
        );
      }

      // Fetch GHL data
      let ghlData: { date: string; leads: number; bookedAppointments: number }[] = [];
      if (client.ghlLocationId && client.ghlApiKey) {
        ghlData = await fetchGhlMetrics(
          client.ghlLocationId,
          client.ghlApiKey,
          sinceStr,
          untilStr
        );
      }

      // Merge into daily snapshots and upsert
      const dailyMap: Record<string, {
        adSpend: number;
        adLeads: number;
        ghlLeads: number;
        ghlBookedAppointments: number;
      }> = {};

      for (const fb of fbData) {
        if (!dailyMap[fb.date]) dailyMap[fb.date] = { adSpend: 0, adLeads: 0, ghlLeads: 0, ghlBookedAppointments: 0 };
        dailyMap[fb.date].adSpend += fb.spend;
        dailyMap[fb.date].adLeads += fb.leads;
      }

      for (const g of ghlData) {
        if (!dailyMap[g.date]) dailyMap[g.date] = { adSpend: 0, adLeads: 0, ghlLeads: 0, ghlBookedAppointments: 0 };
        dailyMap[g.date].ghlLeads += g.leads;
        dailyMap[g.date].ghlBookedAppointments += g.bookedAppointments;
      }

      // Upsert each day
      for (const [dateStr, metrics] of Object.entries(dailyMap)) {
        const date = new Date(dateStr + "T00:00:00.000Z");
        await prisma.metricSnapshot.upsert({
          where: { clientId_date: { clientId: client.id, date } },
          create: {
            clientId: client.id,
            date,
            ...metrics,
          },
          update: metrics,
        });
      }

      results.push({ clientId: client.id, name: client.name, status: "ok" });
    } catch (err) {
      results.push({
        clientId: client.id,
        name: client.name,
        status: "error",
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return NextResponse.json({ synced: results });
}
