import { NextResponse } from "next/server";
import { getRoom, saveRoom } from "@/lib/bunker-store";

export async function POST(req: Request) {
  const { code, voterId, targetId } = await req.json();
  const room = await getRoom(code);
  if (!room) {
    return NextResponse.json({ error: "Xona topilmadi" }, { status: 404 });
  }

  const voter = room.players.find((p) => p.id === String(voterId));
  const target = room.players.find((p) => p.id === String(targetId));

  if (!voter || !voter.alive || !target || !target.alive) {
    return NextResponse.json({ error: "Noto‘g‘ri ovoz berish" }, { status: 400 });
  }

  room.phase = "voting";
  room.votes[voter.id] = target.id;
  voter.hasVoted = true;

  const alivePlayers = room.players.filter((p) => p.alive);
  const allVoted = alivePlayers.every((p) => p.hasVoted);

  let eliminated: string | null = null;
  let draw = false;

  if (allVoted) {
    const counts: Record<string, number> = {};
    Object.values(room.votes).forEach((id) => {
      counts[id] = (counts[id] || 0) + 1;
    });

    const maxVotes = Math.max(...Object.values(counts));
    const leaders = Object.keys(counts).filter((id) => counts[id] === maxVotes);

    if (leaders.length === 1) {
      const kicked = room.players.find((p) => p.id === leaders[0]);
      if (kicked) {
        kicked.alive = false;
        eliminated = kicked.name;
      }
      room.round += 1;
      room.phase = "reveal";
    } else {
      draw = true;
      room.phase = "voting";
    }

    room.votes = {};
    room.players.forEach((p) => (p.hasVoted = false));

    const remaining = room.players.filter((p) => p.alive).length;
    if (remaining <= room.bunkerCapacity) {
      room.phase = "finished";
    }
  }

  await saveRoom(room);
  return NextResponse.json({ ok: true, eliminated, draw, room });
}
