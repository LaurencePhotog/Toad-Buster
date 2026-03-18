"use client";

import { useEffect, useState } from "react";
import { BadgeDisplay } from "@/components/ui/BadgeDisplay";
import clsx from "clsx";

interface BadgeWithStatus {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  tier: string;
  earned: boolean;
  earnedAt?: Date | null;
}

type TierFilter = "all" | "bronze" | "silver" | "gold" | "platinum";

export default function BadgesPage() {
  const [badges, setBadges] = useState<BadgeWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<TierFilter>("all");

  useEffect(() => {
    fetch("/api/badges")
      .then((r) => r.json())
      .then((data) => setBadges(data.badges))
      .finally(() => setLoading(false));
  }, []);

  const earnedCount = badges.filter((b) => b.earned).length;
  const filteredBadges = filter === "all" ? badges : badges.filter((b) => b.tier === filter);

  const TIERS: TierFilter[] = ["all", "bronze", "silver", "gold", "platinum"];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Badges 🎖️</h1>
        <p className="text-gray-500 text-sm mt-1">
          {earnedCount} of {badges.length} badges earned
        </p>
      </div>

      {/* Progress */}
      <div className="card">
        <div className="flex justify-between text-xs text-gray-500 mb-2">
          <span>Progress</span>
          <span>{earnedCount}/{badges.length}</span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-2">
          <div
            className="bg-toad-500 h-2 rounded-full transition-all"
            style={{ width: `${badges.length > 0 ? (earnedCount / badges.length) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* Tier filter */}
      <div className="flex gap-2 flex-wrap">
        {TIERS.map((tier) => (
          <button
            key={tier}
            onClick={() => setFilter(tier)}
            className={clsx(
              "px-3 py-1 rounded-full text-sm capitalize font-medium transition-colors",
              filter === tier
                ? "bg-toad-700 text-toad-100"
                : "bg-gray-800 text-gray-400 hover:text-gray-200"
            )}
          >
            {tier === "all" ? "All" : `${tier}`}
            {tier !== "all" && (
              <span className="ml-1 text-xs opacity-60">
                ({badges.filter((b) => b.tier === tier && b.earned).length}/
                {badges.filter((b) => b.tier === tier).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {[1, 2, 3, 4, 5, 6, 8].map((i) => (
            <div key={i} className="card animate-pulse h-32" />
          ))}
        </div>
      ) : (
        <>
          {/* Earned badges first */}
          {filteredBadges.some((b) => b.earned) && (
            <div>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                ✨ Earned
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {filteredBadges
                  .filter((b) => b.earned)
                  .map((badge) => (
                    <BadgeDisplay key={badge.id} badge={badge} size="md" />
                  ))}
              </div>
            </div>
          )}

          {/* Locked badges */}
          {filteredBadges.some((b) => !b.earned) && (
            <div>
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                🔒 Locked
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {filteredBadges
                  .filter((b) => !b.earned)
                  .map((badge) => (
                    <BadgeDisplay key={badge.id} badge={badge} size="md" />
                  ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
