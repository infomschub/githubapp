import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { v4 as uuidv4 } from "uuid";

/**
 * POST /api/clients/:id/regenerate-token
 * Regenerates the share token for a client (invalidates old link)
 */
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const client = await prisma.client.update({
    where: { id },
    data: { shareToken: uuidv4() },
  });

  return NextResponse.json({ shareToken: client.shareToken });
}
