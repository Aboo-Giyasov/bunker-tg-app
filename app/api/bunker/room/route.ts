import { NextResponse } from "next/server";
import { getRoom } from "@/lib/bunker-store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code") || "";
  const room = await getRoom(code);
  if (!room) {
    return NextResponse.json({ error: "Xona topilmadi" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, room });
}
