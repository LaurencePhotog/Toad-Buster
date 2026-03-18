import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";

  if (q.length < 2) return NextResponse.json([]);

  const users = await db.user.findMany({
    where: {
      OR: [
        { name: { contains: q } },
        { location: { contains: q } },
      ],
    },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
      location: true,
      _count: { select: { busts: true } },
    },
    take: 10,
  });

  return NextResponse.json(users);
}
