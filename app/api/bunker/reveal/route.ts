import { NextResponse } from "next/server";
import { getRoom, saveRoom } from "@/lib/bunker-store";

export async function POST(req: Request) {
  const { code, playerId, cardId } = await req.json();
  const room = await getRoom(code);
  if (!room) {
    return NextResponse.json({ error: "Xona topilmadi" }, { status: 404 });
  }

  const player = room.players.find((p) => p.id === String(playerId));
  if (!player || !player.alive) {
    return NextResponse.json({ error: "O‘yinchi topilmadi yoki chiqarilgan" }, { status: 400 });
  }

  const card = player.cards.find((c) => c.id === cardId);
  if (!card) {
    return NextResponse.json({ error: "Karta topilmadi" }, { status: 404 });
  }

  card.revealed = true;
  if (room.phase === "lobby") {
    room.phase = "reveal";
  }

  await saveRoom(room);
  return NextResponse.json({ ok: true, room });
}
