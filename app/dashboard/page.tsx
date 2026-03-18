import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { StatCard } from "@/components/ui/StatCard";
import { WeatherWidget } from "@/components/ui/WeatherWidget";
import { DashboardCharts } from "./DashboardCharts";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/auth/login");

  const userId = session.user.id;

  const [busts, badgeCount, followerCount, followingCount] = await Promise.all([
    db.bust.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      select: { quantity: true, method: true, createdAt: true, latitude: true, longitude: true },
    }),
    db.userBadge.count({ where: { userId } }),
    db.follow.count({ where: { followingId: userId } }),
    db.follow.count({ where: { followerId: userId } }),
  ]);

  const totalToads = busts.reduce((s, b) => s + b.quantity, 0);
  const bustCount = busts.length;

  // Streak calculation
  const days = new Set(busts.map((b) => b.createdAt.toISOString().split("T")[0]));
  const sortedDays = [...days].sort().reverse();
  let streak = 0;
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  if (sortedDays[0] === today || sortedDays[0] === yesterday) {
    streak = 1;
    for (let i = 1; i < sortedDays.length; i++) {
      const prev = new Date(sortedDays[i - 1]);
      const curr = new Date(sortedDays[i]);
      const diff = (prev.getTime() - curr.getTime()) / 86400000;
      if (diff === 1) streak++;
      else break;
    }
  }

  // Last 30 days activity
  const last30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const dailyMap = new Map<string, number>();
  for (const b of busts) {
    if (b.createdAt >= last30) {
      const day = b.createdAt.toISOString().split("T")[0];
      dailyMap.set(day, (dailyMap.get(day) ?? 0) + b.quantity);
    }
  }
  const dailyData = [];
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
  const methodBreakdown = Object.fromEntries(methodMap);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            G&apos;day, {session.user.name?.split(" ")[0]}! 🐸
          </h1>
          <p className="text-gray-500 text-sm">Your toad-busting dashboard</p>
        </div>
        <Link href="/log-bust" className="btn-primary flex items-center gap-2">
          <span>+</span> Log Bust
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon="🐸" label="Total Toads" value={totalToads.toLocaleString()} highlight />
        <StatCard icon="🎯" label="Sessions" value={bustCount} />
        <StatCard icon="🔥" label="Day Streak" value={streak} sub={streak > 0 ? "Keep it up!" : "Start today!"} />
        <StatCard icon="🎖️" label="Badges" value={badgeCount} />
      </div>

      {/* Two column layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 space-y-4">
          <div className="card">
            <h2 className="font-semibold text-gray-300 mb-4">30-Day Activity</h2>
            <DashboardCharts dailyData={dailyData} methodBreakdown={methodBreakdown} />
          </div>
        </div>
        <div className="space-y-4">
          <WeatherWidget />
          <div className="card space-y-3">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Community</h3>
            <div className="flex justify-around text-center">
              <Link href={`/profile/${userId}`} className="hover:text-toad-400 transition-colors">
                <p className="text-xl font-bold">{followerCount}</p>
                <p className="text-xs text-gray-500">Followers</p>
              </Link>
              <div className="w-px bg-gray-800" />
              <Link href={`/profile/${userId}`} className="hover:text-toad-400 transition-colors">
                <p className="text-xl font-bold">{followingCount}</p>
                <p className="text-xs text-gray-500">Following</p>
              </Link>
            </div>
            <Link href="/leaderboard" className="btn-secondary w-full text-center text-sm">
              🏆 View Leaderboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
