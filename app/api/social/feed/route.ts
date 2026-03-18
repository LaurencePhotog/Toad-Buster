import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const limit = Number(searchParams.get("limit") ?? "20");
  const cursor = searchParams.get("cursor");

  // Get following list
  const following = await db.follow.findMany({
    where: { followerId: session.user.id },
    select: { followingId: true },
  });

  const followingIds = [
    session.user.id,
    ...following.map((f) => f.followingId),
  ];

  const busts = await db.bust.findMany({
    where: { userId: { in: followingIds } },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, avatarUrl: true } },
      _count: { select: { likes: true, comments: true } },
      likes: {
        where: { userId: session.user.id },
        select: { id: true },
      },
    },
  });

  const hasMore = busts.length > limit;
  const items = hasMore ? busts.slice(0, -1) : busts;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  return NextResponse.json({ busts: items, nextCursor });
}
