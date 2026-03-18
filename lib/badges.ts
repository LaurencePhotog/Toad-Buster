import { db } from "./db";

export const BADGES = [
  // Toad count badges
  {
    slug: "first-toad",
    name: "First Toad",
    description: "Busted your first cane toad",
    icon: "🐸",
    tier: "bronze",
    criteria: JSON.stringify({ type: "bust_count", value: 1 }),
  },
  {
    slug: "toad-hunter",
    name: "Toad Hunter",
    description: "Busted 10 cane toads",
    icon: "🎯",
    tier: "bronze",
    criteria: JSON.stringify({ type: "bust_count", value: 10 }),
  },
  {
    slug: "centurion",
    name: "Centurion",
    description: "Busted 100 cane toads",
    icon: "💯",
    tier: "silver",
    criteria: JSON.stringify({ type: "bust_count", value: 100 }),
  },
  {
    slug: "toad-destroyer",
    name: "Toad Destroyer",
    description: "Busted 500 cane toads",
    icon: "⚡",
    tier: "gold",
    criteria: JSON.stringify({ type: "bust_count", value: 500 }),
  },
  {
    slug: "legendary-buster",
    name: "Legendary Buster",
    description: "Busted 1000 cane toads",
    icon: "👑",
    tier: "platinum",
    criteria: JSON.stringify({ type: "bust_count", value: 1000 }),
  },
  // Session badges
  {
    slug: "night-owl",
    name: "Night Owl",
    description: "Logged a bust after 10pm (toads love the night!)",
    icon: "🦉",
    tier: "bronze",
    criteria: JSON.stringify({ type: "night_bust" }),
  },
  {
    slug: "early-bird",
    name: "Early Bird",
    description: "Logged a bust before 6am",
    icon: "🌅",
    tier: "bronze",
    criteria: JSON.stringify({ type: "early_bust" }),
  },
  {
    slug: "rainy-day-buster",
    name: "Rainy Day Buster",
    description: "Busted toads in rainy weather",
    icon: "🌧️",
    tier: "silver",
    criteria: JSON.stringify({ type: "rainy_bust" }),
  },
  {
    slug: "streak-week",
    name: "Weekly Warrior",
    description: "Logged busts 7 days in a row",
    icon: "🔥",
    tier: "silver",
    criteria: JSON.stringify({ type: "streak", value: 7 }),
  },
  {
    slug: "streak-month",
    name: "Monthly Crusader",
    description: "Logged busts 30 days in a row",
    icon: "📅",
    tier: "gold",
    criteria: JSON.stringify({ type: "streak", value: 30 }),
  },
  // Social badges
  {
    slug: "team-player",
    name: "Team Player",
    description: "Follow 5 other busters",
    icon: "🤝",
    tier: "bronze",
    criteria: JSON.stringify({ type: "following_count", value: 5 }),
  },
  {
    slug: "influencer",
    name: "Toad Influencer",
    description: "Gain 10 followers",
    icon: "⭐",
    tier: "silver",
    criteria: JSON.stringify({ type: "follower_count", value: 10 }),
  },
  // Special badges
  {
    slug: "big-haul",
    name: "Big Haul",
    description: "Bust 20+ toads in a single session",
    icon: "🎣",
    tier: "gold",
    criteria: JSON.stringify({ type: "single_bust_quantity", value: 20 }),
  },
  {
    slug: "globe-trotter",
    name: "Globe Trotter",
    description: "Log busts in 3 different locations",
    icon: "🗺️",
    tier: "silver",
    criteria: JSON.stringify({ type: "location_count", value: 3 }),
  },
];

export async function checkAndAwardBadges(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      busts: { orderBy: { createdAt: "asc" } },
      following: true,
      followers: true,
      badges: { include: { badge: true } },
    },
  });

  if (!user) return [];

  const earnedSlugs = new Set(user.badges.map((ub) => ub.badge.slug));
  const allBadges = await db.badge.findMany();
  const newBadges: string[] = [];

  const totalToads = user.busts.reduce((sum, b) => sum + b.quantity, 0);
  const bustCount = user.busts.length;

  for (const badge of allBadges) {
    if (earnedSlugs.has(badge.slug)) continue;

    const criteria = JSON.parse(badge.criteria);
    let earned = false;

    switch (criteria.type) {
      case "bust_count":
        earned = totalToads >= criteria.value;
        break;

      case "night_bust":
        earned = user.busts.some((b) => {
          const hour = new Date(b.createdAt).getHours();
          return hour >= 22 || hour < 2;
        });
        break;

      case "early_bust":
        earned = user.busts.some((b) => {
          const hour = new Date(b.createdAt).getHours();
          return hour >= 4 && hour < 6;
        });
        break;

      case "rainy_bust":
        earned = user.busts.some(
          (b) =>
            b.weatherDesc?.toLowerCase().includes("rain") ||
            b.weatherDesc?.toLowerCase().includes("drizzle")
        );
        break;

      case "streak": {
        const days = new Set(
          user.busts.map((b) => b.createdAt.toISOString().split("T")[0])
        );
        const sortedDays = [...days].sort();
        let maxStreak = 1;
        let currentStreak = 1;
        for (let i = 1; i < sortedDays.length; i++) {
          const prev = new Date(sortedDays[i - 1]);
          const curr = new Date(sortedDays[i]);
          const diff = (curr.getTime() - prev.getTime()) / 86400000;
          if (diff === 1) {
            currentStreak++;
            maxStreak = Math.max(maxStreak, currentStreak);
          } else {
            currentStreak = 1;
          }
        }
        earned = maxStreak >= criteria.value;
        break;
      }

      case "following_count":
        earned = user.following.length >= criteria.value;
        break;

      case "follower_count":
        earned = user.followers.length >= criteria.value;
        break;

      case "single_bust_quantity":
        earned = user.busts.some((b) => b.quantity >= criteria.value);
        break;

      case "location_count": {
        const locations = new Set(
          user.busts.map(
            (b) => `${Math.round(b.latitude)},${Math.round(b.longitude)}`
          )
        );
        earned = locations.size >= criteria.value;
        break;
      }
    }

    if (earned) {
      await db.userBadge.create({
        data: { userId, badgeId: badge.id },
      });
      await db.notification.create({
        data: {
          userId,
          type: "badge",
          message: `You earned the "${badge.name}" badge! ${badge.icon}`,
          linkUrl: "/profile",
        },
      });
      newBadges.push(badge.name);
    }
  }

  return newBadges;
}
