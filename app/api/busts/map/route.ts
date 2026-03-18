import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const busts = await db.bust.findMany({
    select: {
      id: true,
      latitude: true,
      longitude: true,
      quantity: true,
      locationName: true,
      createdAt: true,
      user: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 500,
  });

  return NextResponse.json(busts);
}
