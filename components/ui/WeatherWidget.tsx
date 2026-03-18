"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";

interface WeatherData {
  temp: number;
  description: string;
  humidity: number;
  toadActivity: "low" | "medium" | "high" | "peak";
  toadActivityMessage: string;
}

const ACTIVITY_COLORS = {
  low: "text-blue-400 bg-blue-950/30 border-blue-800/30",
  medium: "text-yellow-400 bg-yellow-950/30 border-yellow-800/30",
  high: "text-orange-400 bg-orange-950/30 border-orange-800/30",
  peak: "text-red-400 bg-red-950/30 border-red-800/30",
};

const ACTIVITY_LABELS = {
  low: "Low",
  medium: "Moderate",
  high: "High",
  peak: "🔥 PEAK",
};

export function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = (lat: number, lon: number) => {
      fetch(`/api/weather?lat=${lat}&lon=${lon}`)
        .then((r) => r.json())
        .then(setWeather)
        .catch(() => {})
        .finally(() => setLoading(false));
    };

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => load(pos.coords.latitude, pos.coords.longitude),
        () => load(-27.5, 153.0) // Brisbane fallback
      );
    } else {
      load(-27.5, 153.0);
    }
  }, []);

  if (loading) {
    return (
      <div className="card animate-pulse">
        <div className="h-4 bg-gray-800 rounded w-1/3 mb-3" />
        <div className="h-8 bg-gray-800 rounded w-1/2 mb-2" />
        <div className="h-4 bg-gray-800 rounded" />
      </div>
    );
  }

  if (!weather) return null;

  return (
    <div className="card space-y-3">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
        Toad Activity Forecast
      </h3>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-3xl font-bold">{Math.round(weather.temp)}°C</p>
          <p className="text-sm text-gray-400 capitalize">{weather.description}</p>
          <p className="text-xs text-gray-500">Humidity: {weather.humidity}%</p>
        </div>
        <div
          className={clsx(
            "px-3 py-2 rounded-xl border text-center font-bold",
            ACTIVITY_COLORS[weather.toadActivity]
          )}
        >
          <p className="text-xs uppercase tracking-wide opacity-70">Activity</p>
          <p className="text-lg">{ACTIVITY_LABELS[weather.toadActivity]}</p>
        </div>
      </div>
      <p className="text-sm text-gray-300 bg-gray-800/50 rounded-lg px-3 py-2">
        🐸 {weather.toadActivityMessage}
      </p>
    </div>
  );
}
