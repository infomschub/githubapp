import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * PUT /api/clients/:id - Update a client's config
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const { name, fbAdAccountId, fbAccessToken, ghlLocationId, ghlApiKey } = body;

  const client = await prisma.client.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(fbAdAccountId !== undefined && { fbAdAccountId }),
      ...(fbAccessToken !== undefined && { fbAccessToken }),
      ...(ghlLocationId !== undefined && { ghlLocationId }),
      ...(ghlApiKey !== undefined && { ghlApiKey }),
    },
  });

  return NextResponse.json(client);
}

/**
 * DELETE /api/clients/:id - Delete a client
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.client.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
