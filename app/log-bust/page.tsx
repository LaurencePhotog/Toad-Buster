"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { getToadActivity } from "@/lib/weather";

const METHODS = [
  { value: "humane-capture", label: "🪤 Humane Capture", desc: "Catch & euthanise humanely" },
  { value: "freeze", label: "❄️ Freeze", desc: "Cool, then freeze (approved method)" },
  { value: "co2", label: "💨 CO₂ Chamber", desc: "Carbon dioxide euthanasia" },
  { value: "other", label: "🔧 Other", desc: "Other approved method" },
];

export default function LogBustPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [form, setForm] = useState({
    quantity: 1,
    method: "humane-capture",
    notes: "",
    locationName: "",
    latitude: "",
    longitude: "",
  });
  const [weather, setWeather] = useState<{
    temp?: number;
    description?: string;
    icon?: string;
    humidity?: number;
    toadActivity?: string;
    toadActivityMessage?: string;
  } | null>(null);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/login");
  }, [status, router]);

  const getLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setForm((f) => ({
          ...f,
          latitude: latitude.toString(),
          longitude: longitude.toString(),
        }));

        // Fetch weather for the location
        const res = await fetch(`/api/weather?lat=${latitude}&lon=${longitude}`);
        const data = await res.json();
        setWeather(data);
        setLocating(false);
      },
      () => setLocating(false)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.latitude || !form.longitude) {
      setError("Please add your location to log a bust");
      return;
    }
    setSubmitting(true);
    setError("");

    const payload = {
      latitude: parseFloat(form.latitude),
      longitude: parseFloat(form.longitude),
      locationName: form.locationName || undefined,
      quantity: form.quantity,
      method: form.method,
      notes: form.notes || undefined,
      weatherTemp: weather?.temp,
      weatherDesc: weather?.description,
      weatherIcon: weather?.icon,
      weatherHumidity: weather?.humidity,
    };

    const res = await fetch("/api/busts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      router.push("/dashboard");
    } else {
      const data = await res.json();
      setError(data.error ?? "Failed to log bust");
      setSubmitting(false);
    }
  };

  if (status === "loading") return null;

  const activityLevel = weather?.toadActivity as "low" | "medium" | "high" | "peak" | undefined;

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Log a Bust 🎯</h1>
        <p className="text-gray-500 text-sm mt-1">Record your cane toad removal</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="bg-red-950/50 border border-red-800 text-red-300 rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {/* Quantity */}
        <div className="card">
          <label className="block text-sm font-semibold text-gray-300 mb-3">
            How many toads? 🐸
          </label>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, quantity: Math.max(1, f.quantity - 1) }))}
              className="w-10 h-10 rounded-full bg-gray-700 hover:bg-gray-600 text-xl font-bold flex items-center justify-center transition-colors"
            >
              −
            </button>
            <span className="text-4xl font-bold text-toad-400 min-w-[60px] text-center">
              {form.quantity}
            </span>
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, quantity: Math.min(1000, f.quantity + 1) }))}
              className="w-10 h-10 rounded-full bg-gray-700 hover:bg-gray-600 text-xl font-bold flex items-center justify-center transition-colors"
            >
              +
            </button>
            <input
              type="number"
              min={1}
              max={1000}
              value={form.quantity}
              onChange={(e) => setForm((f) => ({ ...f, quantity: Number(e.target.value) }))}
              className="input w-20 text-center"
            />
          </div>
        </div>

        {/* Method */}
        <div className="card">
          <label className="block text-sm font-semibold text-gray-300 mb-3">
            Method used
          </label>
          <div className="grid grid-cols-2 gap-2">
            {METHODS.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setForm((f) => ({ ...f, method: m.value }))}
                className={`p-3 rounded-lg border text-left transition-all text-sm ${
                  form.method === m.value
                    ? "bg-toad-900/50 border-toad-600 text-toad-300"
                    : "bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600"
                }`}
              >
                <p className="font-semibold">{m.label}</p>
                <p className="text-xs opacity-70 mt-0.5">{m.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Location */}
        <div className="card space-y-3">
          <label className="block text-sm font-semibold text-gray-300">
            Location 📍
          </label>

          <button
            type="button"
            onClick={getLocation}
            disabled={locating}
            className="btn-secondary w-full text-sm"
          >
            {locating ? "Getting location..." : "📍 Use My Location"}
          </button>

          {form.latitude && form.longitude && (
            <p className="text-xs text-toad-400">
              ✓ Location captured ({parseFloat(form.latitude).toFixed(4)},{" "}
              {parseFloat(form.longitude).toFixed(4)})
            </p>
          )}

          {weather && (
            <div className="bg-gray-800/50 rounded-lg p-3 text-sm">
              <p className="text-gray-300 font-medium">
                {Math.round(weather.temp ?? 0)}°C — {weather.description}
              </p>
              <p className={`text-xs mt-1 activity-${activityLevel}`}>
                🐸 {weather.toadActivityMessage}
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs text-gray-500 mb-1">Location name (optional)</label>
            <input
              type="text"
              className="input text-sm"
              value={form.locationName}
              onChange={(e) => setForm((f) => ({ ...f, locationName: e.target.value }))}
              placeholder="e.g. Boondall Wetlands"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Latitude</label>
              <input
                type="number"
                step="any"
                className="input text-sm"
                value={form.latitude}
                onChange={(e) => setForm((f) => ({ ...f, latitude: e.target.value }))}
                placeholder="-27.4698"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Longitude</label>
              <input
                type="number"
                step="any"
                className="input text-sm"
                value={form.longitude}
                onChange={(e) => setForm((f) => ({ ...f, longitude: e.target.value }))}
                placeholder="153.0251"
              />
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="card">
          <label className="block text-sm font-semibold text-gray-300 mb-2">
            Notes <span className="text-gray-600 font-normal">(optional)</span>
          </label>
          <textarea
            className="input resize-none"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            placeholder="Any observations, tips for other busters..."
            maxLength={500}
          />
          <p className="text-xs text-gray-600 mt-1">{form.notes.length}/500</p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full py-3 text-base"
        >
          {submitting ? "Logging..." : `🎯 Log ${form.quantity} Toad${form.quantity !== 1 ? "s" : ""}`}
        </button>
      </form>
    </div>
  );
}
