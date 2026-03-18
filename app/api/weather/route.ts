import { NextRequest, NextResponse } from "next/server";
import { fetchWeather } from "@/lib/weather";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get("lat") ?? "-27.5");
  const lon = Number(searchParams.get("lon") ?? "153.0");

  const weather = await fetchWeather(lat, lon);
  return NextResponse.json(weather);
}
