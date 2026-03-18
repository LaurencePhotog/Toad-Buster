import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { checkAndAwardBadges } from "@/lib/badges";
import { z } from "zod";

const bustSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  locationName: z.string().optional(),
  quantity: z.number().min(1).max(1000),
  method: z.enum(["humane-capture", "freeze", "co2", "other"]),
  notes: z.string().max(500).optional(),
  photoUrl: z.string().url().optional(),
  weatherTemp: z.number().optional(),
  weatherDesc: z.string().optional(),
  weatherIcon: z.string().optional(),
  weatherHumidity: z.number().optional(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  const limit = Number(searchParams.get("limit") ?? "20");
  const cursor = searchParams.get("cursor");

  const where = userId ? { userId } : {};

  const busts = await db.bust.findMany({
    where,
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, avatarUrl: true } },
      _count: { select: { likes: true, comments: true } },
    },
  });

  const hasMore = busts.length > limit;
  const items = hasMore ? busts.slice(0, -1) : busts;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  return NextResponse.json({ busts: items, nextCursor });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const data = bustSchema.parse(body);

    const bust = await db.bust.create({
      data: {
        ...data,
        userId: session.user.id,
      },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    // Check for new badges (non-blocking)
    checkAndAwardBadges(session.user.id).catch(console.error);

    return NextResponse.json(bust, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create bust" }, { status: 500 });
  }
}
