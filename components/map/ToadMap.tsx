"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

interface MapBust {
  id: string;
  latitude: number;
  longitude: number;
  quantity: number;
  locationName?: string | null;
  createdAt: string;
  user: { id: string; name: string };
}

function getMarkerColor(quantity: number) {
  if (quantity >= 20) return "#ef4444"; // red
  if (quantity >= 10) return "#f97316"; // orange
  if (quantity >= 5) return "#eab308";  // yellow
  return "#22c55e"; // green
}

function getMarkerRadius(quantity: number) {
  return Math.min(6 + Math.sqrt(quantity) * 2, 20);
}

export function ToadMap() {
  const [busts, setBusts] = useState<MapBust[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/busts/map")
      .then((r) => r.json())
      .then(setBusts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="w-full h-96 bg-gray-900 rounded-xl flex items-center justify-center">
        <p className="text-gray-500">Loading map...</p>
      </div>
    );
  }

  // Center on Australia if no busts, otherwise center on average
  const center: [number, number] =
    busts.length > 0
      ? [
          busts.reduce((s, b) => s + b.latitude, 0) / busts.length,
          busts.reduce((s, b) => s + b.longitude, 0) / busts.length,
        ]
      : [-25.0, 133.0];

  return (
    <div className="rounded-xl overflow-hidden border border-gray-800">
      <MapContainer
        center={center}
        zoom={busts.length > 0 ? 7 : 4}
        style={{ height: "480px", width: "100%" }}
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        {busts.map((bust) => (
          <CircleMarker
            key={bust.id}
            center={[bust.latitude, bust.longitude]}
            radius={getMarkerRadius(bust.quantity)}
            pathOptions={{
              color: getMarkerColor(bust.quantity),
              fillColor: getMarkerColor(bust.quantity),
              fillOpacity: 0.7,
              weight: 1,
            }}
          >
            <Popup>
              <div className="text-gray-900 min-w-[140px]">
                <p className="font-bold text-lg">🐸 ×{bust.quantity}</p>
                {bust.locationName && (
                  <p className="text-sm text-gray-600">📍 {bust.locationName}</p>
                )}
                <p className="text-sm">
                  by{" "}
                  <a href={`/profile/${bust.user.id}`} className="text-green-700 font-semibold">
                    {bust.user.name}
                  </a>
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {formatDistanceToNow(new Date(bust.createdAt), { addSuffix: true })}
                </p>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      {/* Legend */}
      <div className="bg-gray-900 px-4 py-2 flex items-center gap-4 text-xs text-gray-400">
        <span className="font-medium">Bust size:</span>
        {[
          { color: "#22c55e", label: "1-4" },
          { color: "#eab308", label: "5-9" },
          { color: "#f97316", label: "10-19" },
          { color: "#ef4444", label: "20+" },
        ].map((item) => (
          <span key={item.label} className="flex items-center gap-1">
            <span
              className="w-3 h-3 rounded-full inline-block"
              style={{ backgroundColor: item.color }}
            />
            {item.label}
          </span>
        ))}
        <span className="ml-auto text-gray-600">{busts.length} busts shown</span>
      </div>
    </div>
  );
}
