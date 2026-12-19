import { Redis } from "@upstash/redis";
import { BunkerRoom, CardCategory, Player, PlayerCard } from "@/types/bunker";
import { CARD_POOL } from "@/data/cards";

const redis = Redis.fromEnv();
const ROOM_TTL = 60 * 60 * 6;

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function dealCards(playerIndex: number): PlayerCard[] {
  const categories: CardCategory[] = [
    "bio",
    "profession",
    "health",
    "hobby",
    "baggage",
    "fact",
    "special",
  ];

  return categories.map((category, idx) => {
    const sample = pickRandom(CARD_POOL[category]);
    return {
      id: `p${playerIndex}-${category}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      category,
      title: sample.title,
      detail: sample.detail,
      revealed: false,
    };
  });
}

export async function createRoom(
  hostId: string,
  hostName: string,
  capacity = 3
): Promise<BunkerRoom> {
  const code = Math.random().toString(36).substring(2, 7).toUpperCase();
  const host: Player = {
    id: String(hostId),
    name: hostName,
    alive: true,
    hasVoted: false,
    cards: dealCards(0),
  };

  const room: BunkerRoom = {
    code,
    hostId: String(hostId),
    bunkerTitle: "Bunker №14 — Yerosti sektori",
    bunkerCapacity: capacity,
    round: 1,
    phase: "lobby",
    players: [host],
    votes: {},
    updatedAt: Date.now(),
  };

  await redis.set(`bunker:room:${code}`, room, { ex: ROOM_TTL });
  return room;
}

export async function getRoom(code: string): Promise<BunkerRoom | null> {
  return redis.get<BunkerRoom>(`bunker:room:${code.trim().toUpperCase()}`);
}

export async function saveRoom(room: BunkerRoom): Promise<void> {
  room.updatedAt = Date.now();
  await redis.set(`bunker:room:${room.code}`, room, { ex: ROOM_TTL });
}
