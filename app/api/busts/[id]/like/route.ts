import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: bustId } = await params;

  const existing = await db.like.findUnique({
    where: { bustId_userId: { bustId, userId: session.user.id } },
  });

  if (existing) {
    await db.like.delete({ where: { id: existing.id } });
    return NextResponse.json({ liked: false });
  }

  await db.like.create({ data: { bustId, userId: session.user.id } });

  // Notify bust owner
  const bust = await db.bust.findUnique({
    where: { id: bustId },
    select: { userId: true, user: { select: { name: true } } },
  });
  if (bust && bust.userId !== session.user.id) {
    await db.notification.create({
      data: {
        userId: bust.userId,
        type: "like",
        message: `${session.user.name} liked your bust!`,
        linkUrl: `/busts/${bustId}`,
      },
    });
  }

  return NextResponse.json({ liked: true });
}
