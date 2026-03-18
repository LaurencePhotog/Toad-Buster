import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const period = searchParams.get("period") ?? "all"; // all, week, month

  let dateFilter: Date | undefined;
  if (period === "week") {
    dateFilter = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  } else if (period === "month") {
    dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  }

  const users = await db.user.findMany({
    include: {
      busts: {
        where: dateFilter ? { createdAt: { gte: dateFilter } } : {},
        select: { quantity: true },
      },
      badges: { select: { badgeId: true } },
      _count: { select: { followers: true } },
    },
  });

  const leaderboard = users
    .map((u) => ({
      id: u.id,
      name: u.name,
      avatarUrl: u.avatarUrl,
      location: u.location,
      totalToads: u.busts.reduce((s, b) => s + b.quantity, 0),
      bustCount: u.busts.length,
      badgeCount: u.badges.length,
      followerCount: u._count.followers,
    }))
    .filter((u) => u.totalToads > 0)
    .sort((a, b) => b.totalToads - a.totalToads)
    .slice(0, 50);

  return NextResponse.json(leaderboard);
}
