"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import clsx from "clsx";

const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/feed", label: "Feed", icon: "📰" },
  { href: "/map", label: "Map", icon: "🗺️" },
  { href: "/leaderboard", label: "Leaderboard", icon: "🏆" },
  { href: "/badges", label: "Badges", icon: "🎖️" },
];

export function NavBar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [notifCount, setNotifCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!session) return;
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setNotifCount(data.filter((n: { read: boolean }) => !n.read).length);
        }
      })
      .catch(() => {});
  }, [session, pathname]);

  return (
    <header className="sticky top-0 z-50 bg-gray-950/95 backdrop-blur border-b border-gray-800">
      <div className="container mx-auto px-4 max-w-5xl flex items-center justify-between h-14">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-toad-400">
          <span className="text-2xl">🐸</span>
          <span className="hidden sm:inline">Toad Buster</span>
        </Link>

        {/* Desktop nav */}
        {session && (
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={clsx(
                  "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5",
                  pathname.startsWith(link.href)
                    ? "bg-toad-900 text-toad-300"
                    : "text-gray-400 hover:text-gray-100 hover:bg-gray-800"
                )}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            ))}
          </nav>
        )}

        {/* Right side */}
        <div className="flex items-center gap-2">
          {session ? (
            <>
              <Link
                href="/notifications"
                className="relative p-2 text-gray-400 hover:text-gray-100"
              >
                🔔
                {notifCount > 0 && (
                  <span className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center leading-none">
                    {notifCount > 9 ? "9+" : notifCount}
                  </span>
                )}
              </Link>
              <Link
                href="/log-bust"
                className="btn-primary text-sm hidden sm:flex items-center gap-1"
              >
                <span>+</span> Log Bust
              </Link>
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 p-1 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  {session.user?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={session.user.image}
                      alt="avatar"
                      className="w-7 h-7 rounded-full"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-toad-700 flex items-center justify-center text-sm">
                      {session.user?.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-1 w-44 bg-gray-900 border border-gray-800 rounded-xl shadow-xl py-1 z-50">
                    <Link
                      href={`/profile/${session.user?.id}`}
                      className="block px-3 py-2 text-sm text-gray-300 hover:bg-gray-800"
                      onClick={() => setMenuOpen(false)}
                    >
                      👤 My Profile
                    </Link>
                    <Link
                      href="/log-bust"
                      className="block px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 sm:hidden"
                      onClick={() => setMenuOpen(false)}
                    >
                      🎯 Log Bust
                    </Link>
                    <hr className="border-gray-800 my-1" />
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="block w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-gray-800"
                    >
                      🚪 Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/auth/login" className="btn-secondary text-sm">
                Log In
              </Link>
              <Link href="/auth/register" className="btn-primary text-sm">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile nav */}
      {session && (
        <nav className="md:hidden flex border-t border-gray-800 overflow-x-auto">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={clsx(
                "flex-1 flex flex-col items-center py-2 text-xs min-w-fit px-3",
                pathname.startsWith(link.href)
                  ? "text-toad-400"
                  : "text-gray-500"
              )}
            >
              <span className="text-base">{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
