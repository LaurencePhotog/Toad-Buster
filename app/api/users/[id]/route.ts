import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  const { id } = await params;

  const user = await db.user.findUnique({
    where: { id },
    include: {
      busts: {
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { _count: { select: { likes: true, comments: true } } },
      },
      badges: {
        include: { badge: true },
        orderBy: { earnedAt: "desc" },
      },
      _count: {
        select: { followers: true, following: true, busts: true },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Check if current user follows this user
  let isFollowing = false;
  if (session?.user?.id && session.user.id !== id) {
    const follow = await db.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: session.user.id,
          followingId: id,
        },
      },
    });
    isFollowing = !!follow;
  }

  const totalToads = user.busts.reduce((s, b) => s + b.quantity, 0);

  return NextResponse.json({
    id: user.id,
    name: user.name,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    location: user.location,
    createdAt: user.createdAt,
    totalToads,
    bustCount: user._count.busts,
    followerCount: user._count.followers,
    followingCount: user._count.following,
    isFollowing,
    recentBusts: user.busts,
    badges: user.badges.map((ub) => ub.badge),
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  const { id } = await params;

  if (!session?.user?.id || session.user.id !== id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, bio, location } = body;

  const user = await db.user.update({
    where: { id },
    data: { name, bio, location },
    select: { id: true, name: true, bio: true, location: true, avatarUrl: true },
  });

  return NextResponse.json(user);
}
