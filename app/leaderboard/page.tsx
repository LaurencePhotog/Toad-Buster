"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import clsx from "clsx";

interface LeaderUser {
  id: string;
  name: string;
  avatarUrl?: string | null;
  location?: string | null;
  totalToads: number;
  bustCount: number;
  badgeCount: number;
  followerCount: number;
}

type Period = "all" | "week" | "month";

const PERIOD_LABELS: Record<Period, string> = {
  all: "All Time",
  week: "This Week",
  month: "This Month",
};

const RANK_ICONS = ["🥇", "🥈", "🥉"];

export default function LeaderboardPage() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<LeaderUser[]>([]);
  const [period, setPeriod] = useState<Period>("all");
  const [loading, setLoading] = useState(true);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setLoading(true);
    fetch(`/api/leaderboard?period=${period}`)
      .then((r) => r.json())
      .then(setUsers)
      .finally(() => setLoading(false));
  }, [period]);

  const toggleFollow = async (userId: string) => {
    if (!session) return;
    const res = await fetch("/api/social/follow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: userId }),
    });
    if (res.ok) {
      const data = await res.json();
      setFollowingIds((prev) => {
        const next = new Set(prev);
        if (data.following) next.add(userId);
        else next.delete(userId);
        return next;
      });
    }
  };

  const myRank = session
    ? users.findIndex((u) => u.id === session.user?.id) + 1
    : 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Leaderboard 🏆</h1>
        <p className="text-gray-500 text-sm mt-1">Top toad busters in the community</p>
      </div>

      {/* Period selector */}
      <div className="flex gap-2">
        {(["all", "month", "week"] as Period[]).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={clsx(
              "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
              period === p
                ? "bg-toad-700 text-toad-100"
                : "bg-gray-800 text-gray-400 hover:text-gray-200"
            )}
          >
            {PERIOD_LABELS[p]}
          </button>
        ))}
      </div>

      {/* My rank banner */}
      {myRank > 0 && (
        <div className="card bg-toad-950/40 border-toad-800/40 flex items-center justify-between">
          <p className="text-sm text-gray-400">Your rank</p>
          <p className="text-2xl font-bold text-toad-400">#{myRank}</p>
        </div>
      )}

      {/* Leaderboard */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="card animate-pulse flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-800 rounded-full" />
              <div className="flex-1 space-y-1">
                <div className="h-4 bg-gray-800 rounded w-1/3" />
                <div className="h-3 bg-gray-800 rounded w-1/5" />
              </div>
            </div>
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-3">🐸</p>
          <p className="text-gray-400">No busts logged yet for this period</p>
          <Link href="/log-bust" className="btn-primary text-sm mt-4 inline-block">
            Be the first!
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {users.map((user, i) => (
            <div
              key={user.id}
              className={clsx(
                "card flex items-center gap-3",
                user.id === session?.user?.id && "border-toad-700/50 bg-toad-950/20"
              )}
            >
              {/* Rank */}
              <div className="w-8 text-center font-bold">
                {i < 3 ? (
                  <span className="text-xl">{RANK_ICONS[i]}</span>
                ) : (
                  <span className="text-gray-500">#{i + 1}</span>
                )}
              </div>

              {/* Avatar */}
              <Link href={`/profile/${user.id}`}>
                {user.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatarUrl}
                    alt=""
                    className="w-9 h-9 rounded-full hover:opacity-80"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-toad-800 flex items-center justify-center font-bold text-sm hover:opacity-80">
                    {user.name[0].toUpperCase()}
                  </div>
                )}
              </Link>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <Link
                  href={`/profile/${user.id}`}
                  className="font-semibold text-gray-100 hover:text-toad-400 transition-colors"
                >
                  {user.name}
                </Link>
                {user.location && (
                  <p className="text-xs text-gray-500 truncate">📍 {user.location}</p>
                )}
                <p className="text-xs text-gray-600">
                  {user.bustCount} sessions · {user.badgeCount} badges
                </p>
              </div>

              {/* Toad count */}
              <div className="text-right">
                <p className="text-xl font-bold text-toad-400">
                  {user.totalToads.toLocaleString()}
                </p>
                <p className="text-xs text-gray-600">toads</p>
              </div>

              {/* Follow button */}
              {session && user.id !== session.user?.id && (
                <button
                  onClick={() => toggleFollow(user.id)}
                  className={clsx(
                    "text-xs px-3 py-1 rounded-full border transition-colors",
                    followingIds.has(user.id)
                      ? "border-gray-600 text-gray-400 hover:border-red-700 hover:text-red-400"
                      : "border-toad-700 text-toad-400 hover:bg-toad-900/50"
                  )}
                >
                  {followingIds.has(user.id) ? "Following" : "Follow"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
