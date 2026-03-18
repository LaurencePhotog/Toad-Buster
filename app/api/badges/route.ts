import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);

  const allBadges = await db.badge.findMany({
    orderBy: [{ tier: "asc" }, { name: "asc" }],
  });

  if (!session?.user?.id) {
    return NextResponse.json({ badges: allBadges, earned: [] });
  }

  const earned = await db.userBadge.findMany({
    where: { userId: session.user.id },
    select: { badgeId: true, earnedAt: true },
  });

  const earnedMap = new Map(earned.map((e) => [e.badgeId, e.earnedAt]));

  return NextResponse.json({
    badges: allBadges.map((b) => ({
      ...b,
      earned: earnedMap.has(b.id),
      earnedAt: earnedMap.get(b.id) ?? null,
    })),
  });
}
