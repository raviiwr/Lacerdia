import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Não autorizado", { status: 401 });

  const { id } = await params;

  const conversation = await prisma.conversation.findUnique({
    where: { id, userId: (session.user as any).id },
    include: { messages: { orderBy: { createdAt: "asc" } } }
  });

  if (!conversation) return new NextResponse("Não encontrada", { status: 404 });
  return NextResponse.json(conversation);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Não autorizado", { status: 401 });

  const { id } = await params;

  // deleteMany permite filtrar por id E userId ao mesmo tempo
  const deleted = await prisma.conversation.deleteMany({
    where: { id, userId: (session.user as any).id }
  });

  if (deleted.count === 0) return new NextResponse("Não encontrada", { status: 404 });
  return new NextResponse(null, { status: 204 });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return new NextResponse("Não autorizado", { status: 401 });

  const { id } = await params;
  const { title } = await req.json();

  const updated = await prisma.conversation.updateMany({
    where: { id, userId: (session.user as any).id },
    data: { title }
  });

  if (updated.count === 0) return new NextResponse("Não encontrada", { status: 404 });
  return NextResponse.json({ success: true });
}