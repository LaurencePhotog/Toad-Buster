"use client";

import { useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { useSession } from "next-auth/react";
import clsx from "clsx";

interface BustCardProps {
  bust: {
    id: string;
    quantity: number;
    method: string;
    notes?: string | null;
    locationName?: string | null;
    weatherDesc?: string | null;
    weatherTemp?: number | null;
    weatherIcon?: string | null;
    createdAt: string | Date;
    user: { id: string; name: string; avatarUrl?: string | null };
    _count: { likes: number; comments: number };
    likes?: { id: string }[];
  };
}

const METHOD_LABELS: Record<string, string> = {
  "humane-capture": "Humane Capture",
  freeze: "Freeze",
  co2: "CO₂",
  other: "Other",
};

export function BustCard({ bust }: BustCardProps) {
  const { data: session } = useSession();
  const [likeCount, setLikeCount] = useState(bust._count.likes);
  const [liked, setLiked] = useState((bust.likes?.length ?? 0) > 0);
  const [liking, setLiking] = useState(false);

  const handleLike = async () => {
    if (!session || liking) return;
    setLiking(true);
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount((c) => c + (newLiked ? 1 : -1));

    try {
      await fetch(`/api/busts/${bust.id}/like`, { method: "POST" });
    } catch {
      setLiked(!newLiked);
      setLikeCount((c) => c + (newLiked ? -1 : 1));
    } finally {
      setLiking(false);
    }
  };

  return (
    <div className="card space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href={`/profile/${bust.user.id}`} className="flex items-center gap-2 hover:opacity-80">
          {bust.user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={bust.user.avatarUrl} alt="" className="w-8 h-8 rounded-full" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-toad-800 flex items-center justify-center text-sm font-bold">
              {bust.user.name[0].toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-semibold text-sm text-gray-100">{bust.user.name}</p>
            <p className="text-xs text-gray-500">
              {formatDistanceToNow(new Date(bust.createdAt), { addSuffix: true })}
            </p>
          </div>
        </Link>
        {bust.weatherTemp && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <span>{Math.round(bust.weatherTemp)}°C</span>
            <span>{bust.weatherDesc}</span>
          </div>
        )}
      </div>

      {/* Main content */}
      <div className="flex items-center gap-3">
        <div className="bg-toad-900/50 border border-toad-700/30 rounded-xl px-4 py-3 text-center min-w-[70px]">
          <p className="text-2xl font-bold text-toad-400">{bust.quantity}</p>
          <p className="text-xs text-gray-500">toads</p>
        </div>
        <div className="flex-1">
          {bust.locationName && (
            <p className="text-sm text-gray-400 flex items-center gap-1">
              <span>📍</span> {bust.locationName}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-0.5">
            Method: {METHOD_LABELS[bust.method] ?? bust.method}
          </p>
          {bust.notes && (
            <p className="text-sm text-gray-300 mt-1 line-clamp-2">{bust.notes}</p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 pt-1 border-t border-gray-800">
        <button
          onClick={handleLike}
          disabled={!session}
          className={clsx(
            "flex items-center gap-1.5 text-sm transition-colors",
            liked ? "text-red-400" : "text-gray-500 hover:text-red-400"
          )}
        >
          <span>{liked ? "❤️" : "🤍"}</span>
          <span>{likeCount}</span>
        </button>
        <Link
          href={`/busts/${bust.id}`}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 transition-colors"
        >
          <span>💬</span>
          <span>{bust._count.comments}</span>
        </Link>
        <div className="flex-1" />
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-toad-900/40 text-toad-400 border border-toad-800/30">
          🐸 ×{bust.quantity}
        </span>
      </div>
    </div>
  );
}
