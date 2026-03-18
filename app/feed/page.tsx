"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { BustCard } from "@/components/ui/BustCard";
import Link from "next/link";

interface Bust {
  id: string;
  quantity: number;
  method: string;
  notes?: string | null;
  locationName?: string | null;
  weatherDesc?: string | null;
  weatherTemp?: number | null;
  weatherIcon?: string | null;
  createdAt: string;
  user: { id: string; name: string; avatarUrl?: string | null };
  _count: { likes: number; comments: number };
  likes: { id: string }[];
}

export default function FeedPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [busts, setBusts] = useState<Bust[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const loadFeed = useCallback(async (cursor?: string) => {
    const params = new URLSearchParams({ limit: "10" });
    if (cursor) params.set("cursor", cursor);

    const res = await fetch(`/api/social/feed?${params}`);
    if (!res.ok) return;
    const data = await res.json();
    return data;
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login");
  }, [status, router]);

  useEffect(() => {
    if (!session) return;
    setLoading(true);
    loadFeed().then((data) => {
      if (data) {
        setBusts(data.busts);
        setNextCursor(data.nextCursor);
      }
      setLoading(false);
    });
  }, [session, loadFeed]);

  const loadMore = async () => {
    if (!nextCursor) return;
    setLoadingMore(true);
    const data = await loadFeed(nextCursor);
    if (data) {
      setBusts((prev) => [...prev, ...data.busts]);
      setNextCursor(data.nextCursor);
    }
    setLoadingMore(false);
  };

  if (status === "loading" || loading) {
    return (
      <div className="space-y-4 max-w-xl mx-auto">
        <div className="h-8 bg-gray-800 rounded w-1/3 animate-pulse" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="card animate-pulse space-y-3">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-800" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-800 rounded w-1/4" />
                <div className="h-3 bg-gray-800 rounded w-1/6" />
              </div>
            </div>
            <div className="h-16 bg-gray-800 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Activity Feed 📰</h1>
        <Link href="/log-bust" className="btn-primary text-sm">
          + Log Bust
        </Link>
      </div>

      {busts.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-4">🐸</p>
          <p className="text-gray-400 font-semibold">No activity yet</p>
          <p className="text-gray-600 text-sm mt-1 mb-4">
            Follow other busters or log your first bust!
          </p>
          <div className="flex gap-2 justify-center">
            <Link href="/leaderboard" className="btn-secondary text-sm">
              Find Busters
            </Link>
            <Link href="/log-bust" className="btn-primary text-sm">
              Log Bust
            </Link>
          </div>
        </div>
      ) : (
        <>
          {busts.map((bust) => (
            <BustCard key={bust.id} bust={bust} />
          ))}
          {nextCursor && (
            <button
              onClick={loadMore}
              disabled={loadingMore}
              className="btn-secondary w-full text-sm"
            >
              {loadingMore ? "Loading..." : "Load more"}
            </button>
          )}
        </>
      )}
    </div>
  );
}
