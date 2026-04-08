import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/clients - List all clients (agency view)
 */
export async function GET() {
  const clients = await prisma.client.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      shareToken: true,
      fbAdAccountId: true,
      ghlLocationId: true,
      createdAt: true,
    },
  });
  return NextResponse.json(clients);
}

/**
 * POST /api/clients - Create a new client
 */
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, fbAdAccountId, fbAccessToken, ghlLocationId, ghlApiKey } = body;

  if (!name) {
    return NextResponse.json({ error: "Client name is required" }, { status: 400 });
  }

  const client = await prisma.client.create({
    data: {
      name,
      fbAdAccountId: fbAdAccountId || null,
      fbAccessToken: fbAccessToken || null,
      ghlLocationId: ghlLocationId || null,
      ghlApiKey: ghlApiKey || null,
    },
  });

  return NextResponse.json(client, { status: 201 });
}
