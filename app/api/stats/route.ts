import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  const busts = await db.bust.findMany({
    where: { userId },
    select: {
      quantity: true,
      method: true,
      createdAt: true,
      latitude: true,
      longitude: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const totalToads = busts.reduce((s, b) => s + b.quantity, 0);
  const bustCount = busts.length;

  // Toads per day (last 30 days)
  const last30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const dailyMap = new Map<string, number>();
  for (const b of busts) {
    if (b.createdAt >= last30) {
      const day = b.createdAt.toISOString().split("T")[0];
      dailyMap.set(day, (dailyMap.get(day) ?? 0) + b.quantity);
    }
  }

  // Fill in missing days
  const dailyData: { date: string; count: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().split("T")[0];
    dailyData.push({ date: key, count: dailyMap.get(key) ?? 0 });
  }

  // Method breakdown
  const methodMap = new Map<string, number>();
  for (const b of busts) {
    methodMap.set(b.method, (methodMap.get(b.method) ?? 0) + b.quantity);
  }

  // Streak
  const days = new Set(busts.map((b) => b.createdAt.toISOString().split("T")[0]));
  const sortedDays = [...days].sort().reverse();
  let streak = 0;
  const today = new Date().toISOString().split("T")[0];
  if (sortedDays[0] === today || sortedDays[0] === new Date(Date.now() - 86400000).toISOString().split("T")[0]) {
    streak = 1;
    for (let i = 1; i < sortedDays.length; i++) {
      const prev = new Date(sortedDays[i - 1]);
      const curr = new Date(sortedDays[i]);
      const diff = (prev.getTime() - curr.getTime()) / 86400000;
      if (diff === 1) streak++;
      else break;
    }
  }

  return NextResponse.json({
    totalToads,
    bustCount,
    streak,
    dailyData,
    methodBreakdown: Object.fromEntries(methodMap),
  });
}
