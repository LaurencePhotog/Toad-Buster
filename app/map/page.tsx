import { WeatherWidget } from "@/components/ui/WeatherWidget";
import { MapPageClient } from "./MapPageClient";

export default function MapPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Community Map 🗺️</h1>
        <p className="text-gray-500 text-sm mt-1">
          Live toad bust locations from the community
        </p>
      </div>

      <MapPageClient />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <WeatherWidget />
        <div className="card">
          <h3 className="font-semibold text-gray-300 mb-3">About Cane Toads</h3>
          <div className="space-y-2 text-sm text-gray-400">
            <p>🐸 Rhinella marina — introduced to Queensland in 1935</p>
            <p>☠️ Toxic to most native predators</p>
            <p>🌧️ Most active in warm, wet weather (22°C+)</p>
            <p>🌙 Primarily nocturnal — best busted at night</p>
            <p>📍 Concentrated near water sources, gardens, drains</p>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-800">
            <p className="text-xs text-gray-600">
              Always use humane methods approved by RSPCA Australia.
              Freeze or CO₂ are recommended.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
