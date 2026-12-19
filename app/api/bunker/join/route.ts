import { NextResponse } from "next/server";
import { getRoom, saveRoom } from "@/lib/bunker-store";
import { CARD_POOL } from "@/data/cards";
import { CardCategory } from "@/types/bunker";

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function POST(req: Request) {
  const { code, playerId, playerName } = await req.json();

  if (!code || !playerId || !playerName) {
    return NextResponse.json({ error: "Ma’lumotlar to‘liq emas" }, { status: 400 });
  }

  const room = await getRoom(code);
  if (!room) {
    return NextResponse.json({ error: "Bunday xona topilmadi" }, { status: 404 });
  }

  // Agar o‘yinchi allaqachon xonada bo‘lsa — qaytadan qo‘shmaymiz
  const exists = room.players.find((p) => p.id === String(playerId));
  if (!exists) {
    if (room.phase !== "lobby") {
      return NextResponse.json({ error: "O‘yin allaqachon boshlangan" }, { status: 400 });
    }

    const categories: CardCategory[] = [
      "bio", "profession", "health", "hobby", "baggage", "fact", "special",
    ];

    const newCards = categories.map((category, idx) => {
      const sample = pickRandom(CARD_POOL[category]);
      return {
        id: `p${room.players.length}-${category}-${idx}`,
        category,
        title: sample.title,
        detail: sample.detail,
        revealed: false,
      };
    });

    room.players.push({
      id: String(playerId),
      name: playerName,
      alive: true,
      hasVoted: false,
      cards: newCards,
    });

    await saveRoom(room);
  }

  return NextResponse.json({ ok: true, room });
}
