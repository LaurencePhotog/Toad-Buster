export interface WeatherData {
  temp: number;
  description: string;
  icon: string;
  humidity: number;
  toadActivity: "low" | "medium" | "high" | "peak";
  toadActivityMessage: string;
}

export function getToadActivity(
  temp: number,
  humidity: number,
  description: string
): { level: "low" | "medium" | "high" | "peak"; message: string } {
  const isRainy =
    description.toLowerCase().includes("rain") ||
    description.toLowerCase().includes("drizzle") ||
    description.toLowerCase().includes("thunder");

  const isWarm = temp >= 22;
  const isHumid = humidity >= 60;

  if (isRainy && isWarm) {
    return {
      level: "peak",
      message: "Peak conditions! Cane toads LOVE warm rain. Get out there!",
    };
  }
  if (isWarm && isHumid) {
    return {
      level: "high",
      message: "Excellent conditions. Toads are very active tonight.",
    };
  }
  if (isWarm || isHumid) {
    return {
      level: "medium",
      message: "Moderate conditions. Worth checking your local hotspots.",
    };
  }
  return {
    level: "low",
    message: "Cool and dry — toads are less active. Still worth a look!",
  };
}

export async function fetchWeather(
  lat: number,
  lon: number
): Promise<WeatherData | null> {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey || apiKey === "demo") {
    // Return mock data for demo purposes
    return getMockWeather(lat, lon);
  }

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`,
      { next: { revalidate: 600 } }
    );
    if (!res.ok) return getMockWeather(lat, lon);

    const data = await res.json();
    const temp = data.main.temp;
    const humidity = data.main.humidity;
    const description = data.weather[0].description;
    const icon = data.weather[0].icon;
    const activity = getToadActivity(temp, humidity, description);

    return {
      temp,
      description,
      icon,
      humidity,
      toadActivity: activity.level,
      toadActivityMessage: activity.message,
    };
  } catch {
    return getMockWeather(lat, lon);
  }
}

function getMockWeather(lat: number, _lon: number): WeatherData {
  // Simulate Queensland-like weather based on latitude
  const temp = lat > -20 ? 28 : lat > -30 ? 24 : 18;
  const humidity = 72;
  const description = "warm and humid";
  const activity = getToadActivity(temp, humidity, description);

  return {
    temp,
    description,
    icon: "02d",
    humidity,
    toadActivity: activity.level,
    toadActivityMessage: activity.message,
  };
}
