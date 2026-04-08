import { prisma } from "./prisma";

export interface AggregatedMetrics {
  adSpend: number;
  adLeads: number;
  ghlLeads: number;
  ghlBookedAppointments: number;
}

export interface DashboardData {
  clientId: string;
  clientName: string;
  last7: AggregatedMetrics;
  last30: AggregatedMetrics;
  last60: AggregatedMetrics;
  lifetime: AggregatedMetrics;
}

function daysAgo(days: number): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - days);
  return d;
}

async function aggregateMetrics(
  clientId: string,
  since?: Date
): Promise<AggregatedMetrics> {
  const where: Record<string, unknown> = { clientId };
  if (since) {
    where.date = { gte: since };
  }

  const result = await prisma.metricSnapshot.aggregate({
    where,
    _sum: {
      adSpend: true,
      adLeads: true,
      ghlLeads: true,
      ghlBookedAppointments: true,
    },
  });

  return {
    adSpend: result._sum.adSpend ?? 0,
    adLeads: result._sum.adLeads ?? 0,
    ghlLeads: result._sum.ghlLeads ?? 0,
    ghlBookedAppointments: result._sum.ghlBookedAppointments ?? 0,
  };
}

export async function getDashboardData(clientId: string): Promise<DashboardData | null> {
  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client) return null;

  const [last7, last30, last60, lifetime] = await Promise.all([
    aggregateMetrics(clientId, daysAgo(7)),
    aggregateMetrics(clientId, daysAgo(30)),
    aggregateMetrics(clientId, daysAgo(60)),
    aggregateMetrics(clientId),
  ]);

  return {
    clientId: client.id,
    clientName: client.name,
    last7,
    last30,
    last60,
    lifetime,
  };
}

export async function getDashboardDataByToken(token: string): Promise<DashboardData | null> {
  const client = await prisma.client.findUnique({ where: { shareToken: token } });
  if (!client) return null;
  return getDashboardData(client.id);
}

export async function getAllClientsDashboard(): Promise<DashboardData[]> {
  const clients = await prisma.client.findMany({ orderBy: { name: "asc" } });
  const results = await Promise.all(clients.map((c) => getDashboardData(c.id)));
  return results.filter((r): r is DashboardData => r !== null);
}
