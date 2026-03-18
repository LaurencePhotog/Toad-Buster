import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      {/* Hero */}
      <div className="mb-6">
        <span className="text-8xl">🐸</span>
      </div>
      <h1 className="text-5xl font-extrabold mb-4 bg-gradient-to-r from-toad-400 to-toad-300 bg-clip-text text-transparent">
        Toad Buster
      </h1>
      <p className="text-xl text-gray-400 mb-2 max-w-lg">
        Track your cane toad busting, connect with fellow protectors, and help
        reclaim Australia&apos;s ecosystems.
      </p>
      <p className="text-sm text-gray-600 mb-8 max-w-md">
        Cane toads (Rhinella marina) are an invasive species threatening native Australian wildlife.
        Every bust counts!
      </p>

      <div className="flex gap-3 mb-12">
        <Link href="/auth/register" className="btn-primary text-base px-6 py-3">
          Start Busting →
        </Link>
        <Link href="/auth/login" className="btn-secondary text-base px-6 py-3">
          Log In
        </Link>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-2xl">
        {[
          {
            icon: "📍",
            title: "Log & Track",
            desc: "Record every bust with location, quantity, and weather conditions.",
          },
          {
            icon: "🗺️",
            title: "Community Map",
            desc: "See toad hotspots across your region and coordinate efforts.",
          },
          {
            icon: "🏆",
            title: "Earn Badges",
            desc: "Unlock achievements as you bust more toads and grow your network.",
          },
          {
            icon: "🌧️",
            title: "Weather Forecast",
            desc: "Know when conditions are peak for toad activity.",
          },
          {
            icon: "👥",
            title: "Social Network",
            desc: "Follow other busters, like their efforts, and share tips.",
          },
          {
            icon: "📊",
            title: "Stats & Streaks",
            desc: "See your personal impact with charts and daily streaks.",
          },
        ].map((f) => (
          <div key={f.title} className="card text-left">
            <p className="text-2xl mb-2">{f.icon}</p>
            <p className="font-semibold text-gray-100 mb-1">{f.title}</p>
            <p className="text-sm text-gray-500">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
