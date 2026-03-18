"use client";

import dynamic from "next/dynamic";

const ToadMap = dynamic(
  () => import("@/components/map/ToadMap").then((m) => m.ToadMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-96 bg-gray-900 rounded-xl flex items-center justify-center border border-gray-800">
        <p className="text-gray-500">Loading map...</p>
      </div>
    ),
  }
);

export function MapPageClient() {
  return <ToadMap />;
}
