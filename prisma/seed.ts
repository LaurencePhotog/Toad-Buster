import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { BADGES } from "../lib/badges";

const db = new PrismaClient();

const QUEENSLAND_LOCATIONS = [
  { lat: -27.4698, lon: 153.0251, name: "Brisbane CBD" },
  { lat: -27.3818, lon: 153.0086, name: "Boondall Wetlands" },
  { lat: -27.5574, lon: 153.0992, name: "Wynnum Mangroves" },
  { lat: -27.6677, lon: 153.0654, name: "Logan Reserve" },
  { lat: -26.6554, lon: 153.0677, name: "Sunshine Coast Hinterland" },
  { lat: -19.2590, lon: 146.8169, name: "Townsville Bush" },
  { lat: -16.9186, lon: 145.7781, name: "Cairns Rainforest Edge" },
  { lat: -28.0167, lon: 153.4000, name: "Gold Coast Hinterland" },
];

const METHODS = ["humane-capture", "freeze", "co2", "other"] as const;
const METHOD_NOTES: Record<string, string[]> = {
  "humane-capture": [
    "Found 3 under the back deck, got them all.",
    "Kids helped with the catching — great learning experience!",
    "Set up bucket traps near the pond, very effective tonight.",
  ],
  freeze: [
    "Used the freezer method — quick and humane.",
    "Couple of big ones, froze them over 72 hours.",
  ],
  co2: [
    "Using the CO₂ chamber from the local wildlife group.",
    "Very peaceful method, highly recommended.",
  ],
  other: [
    "Found in the skimmer basket of the pool.",
    "Relocated the tadpoles first, then dealt with adults.",
  ],
};

async function main() {
  console.log("🌱 Seeding database...");

  // Create badges
  console.log("Creating badges...");
  for (const badge of BADGES) {
    await db.badge.upsert({
      where: { slug: badge.slug },
      update: badge,
      create: badge,
    });
  }

  // Create demo users
  const users = [
    {
      name: "Steve Buster",
      email: "steve@toadbuster.app",
      password: "password123",
      bio: "Weekend warrior against cane toads. Based in Brissy.",
      location: "Brisbane, QLD",
    },
    {
      name: "Karen Greenfield",
      email: "karen@toadbuster.app",
      password: "password123",
      bio: "Wildlife conservationist. Every toad removed helps native frogs.",
      location: "Gold Coast, QLD",
    },
    {
      name: "Mike Toadslayer",
      email: "mike@toadbuster.app",
      password: "password123",
      bio: "Professional pest controller. 1000+ toads and counting!",
      location: "Cairns, QLD",
    },
    {
      name: "Jen Ecosaver",
      email: "jen@toadbuster.app",
      password: "password123",
      bio: "Protecting the Mary River ecosystems one toad at a time.",
      location: "Sunshine Coast, QLD",
    },
  ];

  const createdUsers: { id: string; name: string }[] = [];

  for (const u of users) {
    const existing = await db.user.findUnique({ where: { email: u.email } });
    if (existing) {
      createdUsers.push(existing);
      continue;
    }

    const user = await db.user.create({
      data: {
        name: u.name,
        email: u.email,
        passwordHash: await bcrypt.hash(u.password, 10),
        bio: u.bio,
        location: u.location,
        avatarUrl: `https://api.dicebear.com/9.x/fun-emoji/svg?seed=${encodeURIComponent(u.name)}`,
      },
    });
    createdUsers.push(user);
  }

  // Create some follows
  await db.follow.upsert({
    where: { followerId_followingId: { followerId: createdUsers[0].id, followingId: createdUsers[1].id } },
    update: {},
    create: { followerId: createdUsers[0].id, followingId: createdUsers[1].id },
  });
  await db.follow.upsert({
    where: { followerId_followingId: { followerId: createdUsers[0].id, followingId: createdUsers[2].id } },
    update: {},
    create: { followerId: createdUsers[0].id, followingId: createdUsers[2].id },
  });
  await db.follow.upsert({
    where: { followerId_followingId: { followerId: createdUsers[1].id, followingId: createdUsers[0].id } },
    update: {},
    create: { followerId: createdUsers[1].id, followingId: createdUsers[0].id },
  });

  // Create busts for each user
  const bustData: { userId: string; daysAgo: number; quantity: number; locIdx: number; method: typeof METHODS[number] }[] = [
    // Steve - heavy user
    { userId: createdUsers[0].id, daysAgo: 0, quantity: 5, locIdx: 0, method: "humane-capture" },
    { userId: createdUsers[0].id, daysAgo: 1, quantity: 8, locIdx: 1, method: "freeze" },
    { userId: createdUsers[0].id, daysAgo: 2, quantity: 3, locIdx: 0, method: "humane-capture" },
    { userId: createdUsers[0].id, daysAgo: 3, quantity: 12, locIdx: 2, method: "co2" },
    { userId: createdUsers[0].id, daysAgo: 5, quantity: 7, locIdx: 1, method: "freeze" },
    { userId: createdUsers[0].id, daysAgo: 7, quantity: 25, locIdx: 3, method: "co2" },
    { userId: createdUsers[0].id, daysAgo: 10, quantity: 4, locIdx: 0, method: "humane-capture" },
    { userId: createdUsers[0].id, daysAgo: 14, quantity: 9, locIdx: 2, method: "freeze" },
    { userId: createdUsers[0].id, daysAgo: 20, quantity: 6, locIdx: 1, method: "co2" },
    // Mike - professional
    { userId: createdUsers[2].id, daysAgo: 0, quantity: 45, locIdx: 6, method: "co2" },
    { userId: createdUsers[2].id, daysAgo: 1, quantity: 32, locIdx: 6, method: "freeze" },
    { userId: createdUsers[2].id, daysAgo: 3, quantity: 28, locIdx: 4, method: "co2" },
    { userId: createdUsers[2].id, daysAgo: 5, quantity: 55, locIdx: 6, method: "co2" },
    { userId: createdUsers[2].id, daysAgo: 8, quantity: 20, locIdx: 7, method: "freeze" },
    // Karen
    { userId: createdUsers[1].id, daysAgo: 1, quantity: 4, locIdx: 7, method: "humane-capture" },
    { userId: createdUsers[1].id, daysAgo: 4, quantity: 7, locIdx: 3, method: "freeze" },
    { userId: createdUsers[1].id, daysAgo: 9, quantity: 2, locIdx: 7, method: "humane-capture" },
    // Jen
    { userId: createdUsers[3].id, daysAgo: 2, quantity: 6, locIdx: 4, method: "humane-capture" },
    { userId: createdUsers[3].id, daysAgo: 6, quantity: 11, locIdx: 5, method: "freeze" },
  ];

  for (const b of bustData) {
    const loc = QUEENSLAND_LOCATIONS[b.locIdx];
    const createdAt = new Date(Date.now() - b.daysAgo * 24 * 60 * 60 * 1000);
    // Vary times — some night busts
    createdAt.setHours(b.daysAgo % 3 === 0 ? 21 + (b.daysAgo % 3) : 18 + b.daysAgo % 4);

    const methodNotes = METHOD_NOTES[b.method];
    const notes = methodNotes[Math.floor(Math.random() * methodNotes.length)];

    await db.bust.create({
      data: {
        userId: b.userId,
        latitude: loc.lat + (Math.random() - 0.5) * 0.05,
        longitude: loc.lon + (Math.random() - 0.5) * 0.05,
        locationName: loc.name,
        quantity: b.quantity,
        method: b.method,
        notes,
        weatherTemp: 24 + Math.random() * 8,
        weatherDesc: ["warm and humid", "partly cloudy", "light rain", "clear"][Math.floor(Math.random() * 4)],
        weatherHumidity: 60 + Math.floor(Math.random() * 30),
        createdAt,
        updatedAt: createdAt,
      },
    });
  }

  // Award some badges
  const { checkAndAwardBadges } = await import("../lib/badges");
  for (const user of createdUsers) {
    await checkAndAwardBadges(user.id);
  }

  console.log("✅ Seed complete!");
  console.log("\n📧 Demo accounts:");
  for (const u of users) {
    console.log(`  ${u.email} / ${u.password}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
