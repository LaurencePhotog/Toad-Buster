"use client";

import { useEffect, useState, use } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

interface Bust {
  id: string;
  quantity: number;
  method: string;
  notes?: string | null;
  locationName?: string | null;
  latitude: number;
  longitude: number;
  weatherTemp?: number | null;
  weatherDesc?: string | null;
  weatherHumidity?: number | null;
  createdAt: string;
  user: { id: string; name: string; avatarUrl?: string | null };
  _count: { likes: number; comments: number };
}

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; name: string; avatarUrl?: string | null };
}

const METHOD_LABELS: Record<string, string> = {
  "humane-capture": "Humane Capture",
  freeze: "Freeze",
  co2: "CO₂",
  other: "Other",
};

export default function BustDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const [bust, setBust] = useState<Bust | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/busts?limit=1`).then(r => r.json()),
      fetch(`/api/busts/${id}/comments`).then(r => r.json()),
    ]).catch(() => {});

    // Load bust details via the feed with userId filter and comments
    fetch(`/api/busts/${id}/comments`)
      .then(r => r.json())
      .then(setComments)
      .finally(() => setLoading(false));
  }, [id]);

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;
    setSubmitting(true);

    const res = await fetch(`/api/busts/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newComment }),
    });

    if (res.ok) {
      const comment = await res.json();
      setComments((prev) => [...prev, comment]);
      setNewComment("");
    }
    setSubmitting(false);
  };

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <Link href="/feed" className="text-sm text-gray-500 hover:text-gray-300">
        ← Back to feed
      </Link>

      {loading ? (
        <div className="card animate-pulse h-48" />
      ) : (
        <div className="card space-y-3">
          <p className="text-gray-500 text-sm">Bust details</p>
          <div className="text-center py-4">
            <p className="text-6xl font-black text-toad-400">🐸×{bust?.quantity ?? "?"}</p>
            {bust?.locationName && (
              <p className="text-gray-400 mt-2">📍 {bust.locationName}</p>
            )}
          </div>
          {bust?.weatherTemp && (
            <div className="bg-gray-800/50 rounded-lg p-3 text-sm text-gray-400">
              🌡️ {Math.round(bust.weatherTemp)}°C · {bust.weatherDesc}
              {bust.weatherHumidity && ` · ${bust.weatherHumidity}% humidity`}
            </div>
          )}
          {bust?.notes && (
            <p className="text-gray-300 text-sm">{bust.notes}</p>
          )}
        </div>
      )}

      {/* Comments */}
      <div className="card space-y-3">
        <h2 className="font-semibold text-gray-300">
          Comments ({comments.length})
        </h2>

        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-3">
            {comment.user.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={comment.user.avatarUrl} alt="" className="w-7 h-7 rounded-full flex-shrink-0" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-toad-800 flex items-center justify-center text-xs font-bold flex-shrink-0">
                {comment.user.name[0].toUpperCase()}
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-baseline gap-2">
                <Link
                  href={`/profile/${comment.user.id}`}
                  className="font-semibold text-sm text-gray-200 hover:text-toad-400"
                >
                  {comment.user.name}
                </Link>
                <span className="text-xs text-gray-600">
                  {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                </span>
              </div>
              <p className="text-sm text-gray-400">{comment.content}</p>
            </div>
          </div>
        ))}

        {session && (
          <form onSubmit={handleComment} className="flex gap-2 mt-2">
            <input
              type="text"
              className="input flex-1 text-sm"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              maxLength={300}
            />
            <button
              type="submit"
              disabled={submitting || !newComment.trim()}
              className="btn-primary text-sm px-3"
            >
              Post
            </button>
          </form>
        )}

        {!session && (
          <p className="text-sm text-gray-600 text-center">
            <Link href="/auth/login" className="text-toad-400">Log in</Link> to comment
          </p>
        )}
      </div>
    </div>
  );
}
