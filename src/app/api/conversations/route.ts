import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return new NextResponse("Não autorizado", { status: 401 });
  }

  const conversations = await prisma.conversation.findMany({
    where: { userId: (session.user as any).id },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(conversations);
}