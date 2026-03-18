# 🐸 Toad Buster

A full-stack social app for tracking and coordinating cane toad removal efforts across Australia.

## Features

- **🎯 Bust Logging** — Record toad removals with quantity, method, GPS location, notes, and weather snapshot
- **🗺️ Community Map** — Interactive Leaflet map showing all community bust locations with color-coded markers by size
- **🌧️ Toad Activity Forecast** — Live weather data with an activity rating (low/medium/high/peak) based on conditions toads love
- **📰 Social Feed** — Follow other busters, see their activity, like and comment on busts
- **🏆 Leaderboard** — All-time, monthly, and weekly rankings
- **🎖️ Badge System** — 14 achievements to unlock across 4 tiers (bronze/silver/gold/platinum)
- **📊 Dashboard** — Personal stats, 30-day activity chart, method breakdown, and streak tracking
- **🔔 Notifications** — Real-time alerts for follows, likes, comments, and badge unlocks

## Badge Examples

| Badge | Criteria |
|-------|----------|
| 🐸 First Toad | Bust your first toad |
| 💯 Centurion | Bust 100 toads total |
| 👑 Legendary Buster | Bust 1000 toads |
| 🦉 Night Owl | Log a bust after 10pm |
| 🌧️ Rainy Day Buster | Bust in rainy weather |
| 🔥 Weekly Warrior | Log busts 7 days in a row |
| 🎣 Big Haul | Bust 20+ in one session |

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Auth**: NextAuth.js with credentials
- **Database**: SQLite via Prisma
- **Styling**: Tailwind CSS
- **Maps**: Leaflet + react-leaflet
- **Charts**: Chart.js + react-chartjs-2
- **Validation**: Zod

## Getting Started

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Demo Accounts

All use password `password123`:

- `steve@toadbuster.app` — Weekend buster, Brisbane
- `mike@toadbuster.app` — Professional, Cairns (highest count)
- `karen@toadbuster.app` — Conservationist, Gold Coast
- `jen@toadbuster.app` — Eco-warrior, Sunshine Coast

## Weather Integration

Uses OpenWeatherMap API. Add your key to `.env.local`:

```
OPENWEATHER_API_KEY=your_key_here
```

Falls back to mock data based on latitude if no key is set.

## Bust Methods

All methods in the app follow RSPCA-approved humane euthanasia guidelines:
- **Humane Capture** — Catch and refrigerate/freeze
- **Freeze** — Standard approved freeze method
- **CO₂** — Carbon dioxide chamber
