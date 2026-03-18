import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: bustId } = await params;
  const comments = await db.comment.findMany({
    where: { bustId },
    include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(comments);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: bustId } = await params;
  const body = await req.json();
  const { content } = z.object({ content: z.string().min(1).max(300) }).parse(body);

  const comment = await db.comment.create({
    data: { bustId, userId: session.user.id, content },
    include: { user: { select: { id: true, name: true, avatarUrl: true } } },
  });

  // Notify bust owner
  const bust = await db.bust.findUnique({
    where: { id: bustId },
    select: { userId: true },
  });
  if (bust && bust.userId !== session.user.id) {
    await db.notification.create({
      data: {
        userId: bust.userId,
        type: "comment",
        message: `${session.user.name} commented on your bust.`,
        linkUrl: `/busts/${bustId}`,
      },
    });
  }

  return NextResponse.json(comment, { status: 201 });
}
