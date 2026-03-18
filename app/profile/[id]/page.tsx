"use client";

import { useEffect, useState, use } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { BustCard } from "@/components/ui/BustCard";
import { BadgeDisplay } from "@/components/ui/BadgeDisplay";
import { formatDistanceToNow } from "date-fns";
import clsx from "clsx";

interface ProfileData {
  id: string;
  name: string;
  bio?: string | null;
  avatarUrl?: string | null;
  location?: string | null;
  createdAt: string;
  totalToads: number;
  bustCount: number;
  followerCount: number;
  followingCount: number;
  isFollowing: boolean;
  recentBusts: {
    id: string;
    quantity: number;
    method: string;
    notes?: string | null;
    locationName?: string | null;
    weatherDesc?: string | null;
    weatherTemp?: number | null;
    weatherIcon?: string | null;
    createdAt: string;
    _count: { likes: number; comments: number };
  }[];
  badges: {
    id: string;
    slug: string;
    name: string;
    description: string;
    icon: string;
    tier: string;
  }[];
}

export default function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", bio: "", location: "" });
  const [saving, setSaving] = useState(false);

  const isOwnProfile = session?.user?.id === id;

  useEffect(() => {
    fetch(`/api/users/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setProfile(data);
        setFollowing(data.isFollowing);
        setEditForm({ name: data.name, bio: data.bio ?? "", location: data.location ?? "" });
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleFollow = async () => {
    if (!session) return;
    const res = await fetch("/api/social/follow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: id }),
    });
    if (res.ok) {
      const data = await res.json();
      setFollowing(data.following);
      setProfile((p) => p ? {
        ...p,
        followerCount: p.followerCount + (data.following ? 1 : -1),
      } : p);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    if (res.ok) {
      const data = await res.json();
      setProfile((p) => p ? { ...p, ...data } : p);
      setIsEditing(false);
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="card flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gray-800" />
          <div className="flex-1 space-y-2">
            <div className="h-5 bg-gray-800 rounded w-1/3" />
            <div className="h-4 bg-gray-800 rounded w-1/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-400">User not found</p>
      </div>
    );
  }

  const busts = profile.recentBusts.map((b) => ({
    ...b,
    user: { id: profile.id, name: profile.name, avatarUrl: profile.avatarUrl },
    likes: [],
  }));

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {/* Profile card */}
      <div className="card">
        {isEditing ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 mb-4">
              {profile.avatarUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.avatarUrl} alt="" className="w-16 h-16 rounded-full" />
              )}
              <div className="flex-1">
                <input
                  className="input text-lg font-bold"
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Your name"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Bio</label>
              <textarea
                className="input resize-none"
                rows={3}
                value={editForm.bio}
                onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))}
                placeholder="Tell other busters about yourself..."
                maxLength={200}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Location</label>
              <input
                className="input"
                value={editForm.location}
                onChange={(e) => setEditForm((f) => ({ ...f, location: e.target.value }))}
                placeholder="e.g. Brisbane, QLD"
              />
            </div>
            <div className="flex gap-2">
              <button onClick={handleSave} disabled={saving} className="btn-primary text-sm">
                {saving ? "Saving..." : "Save"}
              </button>
              <button onClick={() => setIsEditing(false)} className="btn-secondary text-sm">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-4">
            {profile.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatarUrl} alt="" className="w-16 h-16 rounded-full" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-toad-800 flex items-center justify-center text-2xl font-bold">
                {profile.name[0].toUpperCase()}
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold">{profile.name}</h1>
                {isOwnProfile ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="btn-secondary text-xs"
                  >
                    Edit Profile
                  </button>
                ) : session ? (
                  <button
                    onClick={handleFollow}
                    className={clsx(
                      "text-sm px-4 py-1.5 rounded-lg border transition-colors",
                      following
                        ? "border-gray-600 text-gray-400 hover:border-red-700 hover:text-red-400"
                        : "border-toad-600 text-toad-400 hover:bg-toad-900/50"
                    )}
                  >
                    {following ? "Unfollow" : "Follow"}
                  </button>
                ) : null}
              </div>
              {profile.location && (
                <p className="text-sm text-gray-500 mt-0.5">📍 {profile.location}</p>
              )}
              {profile.bio && (
                <p className="text-sm text-gray-400 mt-1">{profile.bio}</p>
              )}
              <p className="text-xs text-gray-600 mt-1">
                Buster since{" "}
                {formatDistanceToNow(new Date(profile.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-2 mt-4 pt-4 border-t border-gray-800 text-center">
          <div>
            <p className="text-xl font-bold text-toad-400">{profile.totalToads.toLocaleString()}</p>
            <p className="text-xs text-gray-600">Toads</p>
          </div>
          <div>
            <p className="text-xl font-bold">{profile.bustCount}</p>
            <p className="text-xs text-gray-600">Sessions</p>
          </div>
          <div>
            <p className="text-xl font-bold">{profile.followerCount}</p>
            <p className="text-xs text-gray-600">Followers</p>
          </div>
          <div>
            <p className="text-xl font-bold">{profile.followingCount}</p>
            <p className="text-xs text-gray-600">Following</p>
          </div>
        </div>
      </div>

      {/* Badges */}
      {profile.badges.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-300">Badges ({profile.badges.length})</h2>
            {isOwnProfile && (
              <Link href="/badges" className="text-xs text-toad-400 hover:text-toad-300">
                View all →
              </Link>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.badges.map((badge) => (
              <BadgeDisplay key={badge.id} badge={{ ...badge, earned: true }} size="sm" />
            ))}
          </div>
        </div>
      )}

      {/* Recent busts */}
      <div>
        <h2 className="font-semibold text-gray-300 mb-3">Recent Busts</h2>
        {busts.length === 0 ? (
          <div className="card text-center py-8">
            <p className="text-gray-500">No busts logged yet</p>
            {isOwnProfile && (
              <Link href="/log-bust" className="btn-primary text-sm mt-3 inline-block">
                Log your first bust!
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {busts.map((bust) => (
              <BustCard key={bust.id} bust={bust} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
