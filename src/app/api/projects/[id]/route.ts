/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import prisma from "@/server/db";
import { getServerSession } from "next-auth";
import authConfig from "@/auth.config";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
});

export async function PATCH(req: Request, { params }: any) {
  const session = await getServerSession(authConfig);
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const json = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(json);
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const result = await prisma.project.updateMany({
    where: { id: params.id, ownerId: session.user.id },
    data: parsed.data,
  });
  if (result.count === 0)
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  const project = await prisma.project.findUnique({ where: { id: params.id } });
  return NextResponse.json({ project });
}

export async function DELETE(_request: Request, { params }: any) {
  const session = await getServerSession(authConfig);
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const result = await prisma.project.deleteMany({
    where: { id: params.id, ownerId: session.user.id },
  });
  if (result.count === 0)
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
