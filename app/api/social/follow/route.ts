import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { checkAndAwardBadges } from "@/lib/badges";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { targetUserId } = await req.json();

  if (targetUserId === session.user.id) {
    return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });
  }

  const existing = await db.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: session.user.id,
        followingId: targetUserId,
      },
    },
  });

  if (existing) {
    await db.follow.delete({ where: { id: existing.id } });
    return NextResponse.json({ following: false });
  }

  await db.follow.create({
    data: { followerId: session.user.id, followingId: targetUserId },
  });

  // Notify the followed user
  await db.notification.create({
    data: {
      userId: targetUserId,
      type: "follow",
      message: `${session.user.name} started following you!`,
      linkUrl: `/profile/${session.user.id}`,
    },
  });

  // Check badges for both users
  checkAndAwardBadges(session.user.id).catch(console.error);
  checkAndAwardBadges(targetUserId).catch(console.error);

  return NextResponse.json({ following: true });
}
