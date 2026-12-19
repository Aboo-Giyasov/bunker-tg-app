import { NextResponse } from "next/server";
import { createRoom } from "@/lib/bunker-store";

export async function POST(req: Request) {
  const { hostId, hostName, capacity } = await req.json();
  if (!hostId || !hostName) {
    return NextResponse.json({ error: "hostId va hostName kerak" }, { status: 400 });
  }
  const room = await createRoom(String(hostId), String(hostName), Number(capacity) || 3);
  return NextResponse.json({ ok: true, room });
}
