import { NextResponse } from "next/server";
import { dealCards, getRoom, saveRoom } from "@/lib/bunker-store";

export async function POST(req: Request) {
  const { code, playerId, playerName } = await req.json();
  if (!code || !playerId || !playerName) {
    return NextResponse.json({ error: "Ma’lumotlar to‘liq emas" }, { status: 400 });
  }

  const room = await getRoom(code);
  if (!room) {
    return NextResponse.json({ error: "Bunday xona topilmadi" }, { status: 404 });
  }

  const exists = room.players.find((p) => p.id === String(playerId));
  if (!exists) {
    if (room.phase !== "lobby") {
      return NextResponse.json({ error: "O‘yin allaqachon boshlangan" }, { status: 400 });
    }
    room.players.push({
      id: String(playerId),
      name: String(playerName),
      alive: true,
      hasVoted: false,
      cards: dealCards(room.players.length),
    });
    await saveRoom(room);
  }

  return NextResponse.json({ ok: true, room });
}
