"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import clsx from "clsx";

interface Notification {
  id: string;
  type: string;
  message: string;
  read: boolean;
  linkUrl?: string | null;
  createdAt: string;
}

const TYPE_ICONS: Record<string, string> = {
  follow: "👤",
  like: "❤️",
  comment: "💬",
  badge: "🎖️",
};

export default function NotificationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login");
  }, [status, router]);

  useEffect(() => {
    if (!session) return;
    fetch("/api/notifications")
      .then((r) => r.json())
      .then(setNotifications)
      .finally(() => setLoading(false));

    // Mark all as read
    fetch("/api/notifications", { method: "PATCH" }).catch(() => {});
  }, [session]);

  if (loading) return null;

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <h1 className="text-xl font-bold">Notifications 🔔</h1>

      {notifications.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-3">🔔</p>
          <p className="text-gray-400">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => {
            const content = (
              <div
                className={clsx(
                  "card flex items-start gap-3 transition-colors",
                  !n.read && "border-toad-800/40 bg-toad-950/20"
                )}
              >
                <span className="text-xl mt-0.5">{TYPE_ICONS[n.type] ?? "📣"}</span>
                <div className="flex-1">
                  <p className="text-sm text-gray-200">{n.message}</p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                  </p>
                </div>
                {!n.read && (
                  <span className="w-2 h-2 rounded-full bg-toad-500 mt-2 flex-shrink-0" />
                )}
              </div>
            );

            return n.linkUrl ? (
              <Link key={n.id} href={n.linkUrl}>
                {content}
              </Link>
            ) : (
              <div key={n.id}>{content}</div>
            );
          })}
        </div>
      )}
    </div>
  );
}
