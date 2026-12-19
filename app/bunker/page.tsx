"use client";

import { useEffect, useState } from "react";
import { BunkerRoom } from "@/types/bunker";
import { CATEGORY_LABELS } from "@/data/cards";

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initDataUnsafe?: {
          user?: { id?: number; first_name?: string; username?: string };
        };
        ready?: () => void;
      };
    };
  }
}

export default function BunkerPage() {
  const [code, setCode] = useState("");
  const [playerId, setPlayerId] = useState("guest-1");
  const [playerName, setPlayerName] = useState("O‘yinchi");
  const [room, setRoom] = useState<BunkerRoom | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
    window.Telegram?.WebApp?.ready?.();

    if (tgUser?.id) {
      setPlayerId(String(tgUser.id));
      setPlayerName(tgUser.first_name || tgUser.username || "O‘yinchi");
    }

    const params = new URLSearchParams(window.location.search);
    const urlCode = params.get("code");
    if (urlCode) {
      setCode(urlCode.toUpperCase());
    }
  }, []);

  async function refreshRoom(targetCode = code) {
    if (!targetCode) return;
    const res = await fetch(`/api/bunker/room?code=${encodeURIComponent(targetCode)}`);
    const data = await res.json();
    if (res.ok && data.room) setRoom(data.room);
  }

  useEffect(() => {
    if (!room?.code) return;
    const timer = setInterval(() => refreshRoom(room.code), 3000);
    return () => clearInterval(timer);
  }, [room?.code]);

  async function handleCreate() {
    setStatus("Xona yaratilmoqda...");
    const res = await fetch("/api/bunker/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hostId: playerId, hostName: playerName, capacity: 3 }),
    });
    const data = await res.json();
    if (!res.ok) return setStatus(data.error || "Xatolik");
    setRoom(data.room);
    setCode(data.room.code);
    setStatus(`Xona kodi: ${data.room.code}`);
  }

  async function handleJoin() {
    if (!code.trim()) return setStatus("Xona kodini kiriting");
    setStatus("Kirilmoqda...");
    const res = await fetch("/api/bunker/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code.trim().toUpperCase(), playerId, playerName }),
    });
    const data = await res.json();
    if (!res.ok) return setStatus(data.error || "Xatolik");
    setRoom(data.room);
    setStatus("Xonaga kirdingiz");
  }

  async function handleReveal(cardId: string) {
    if (!room) return;
    const res = await fetch("/api/bunker/reveal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: room.code, playerId, cardId }),
    });
    const data = await res.json();
    if (res.ok) setRoom(data.room);
  }

  async function handleVote(targetId: string) {
    if (!room) return;
    const res = await fetch("/api/bunker/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: room.code, voterId: playerId, targetId }),
    });
    const data = await res.json();
    if (res.ok) {
      setRoom(data.room);
      if (data.eliminated) setStatus(`Chiqarildi: ${data.eliminated}`);
      else if (data.draw) setStatus("Durang! Qayta ovoz bering.");
      else setStatus("Ovozingiz qabul qilindi.");
    }
  }

  const me = room?.players.find((p) => p.id === playerId);

  return (
    <main className="wrap">
      <div className="card">
        <h2>🛡 Bunker O‘yini</h2>
        <div className="row" style={{ marginBottom: 8 }}>
          <input
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Ismingiz"
          />
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Xona kodi (masalan: A7K2Q)"
          />
        </div>
        <div className="row">
          <button onClick={handleCreate}>Yangi xona</button>
          <button className="secondary" onClick={handleJoin}>
            Kod bilan kirish
          </button>
        </div>
        {status && <p style={{ marginTop: 8 }}>{status}</p>}
      </div>

      {room && (
        <>
          <div className="card">
            <h3>
              {room.bunkerTitle} — <span className="badge">{room.code}</span>
            </h3>
            <p>
              Bosqich: <b>{room.phase}</b> | Raund: <b>{room.round}</b> | Joylar:{" "}
              <b>{room.bunkerCapacity}</b>
            </p>
          </div>

          {me && (
            <div className="card">
              <h3>Sizning kartalaringiz</h3>
              {me.cards.map((card) => (
                <div key={card.id} className="card">
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <b>{CATEGORY_LABELS[card.category]}</b>
                    <span className="badge">{card.revealed ? "Ochilgan" : "Yopiq"}</span>
                  </div>
                  <p style={{ margin: "6px 0" }}>
                    <b>{card.title}</b> — {card.detail}
                  </p>
                  {!card.revealed && me.alive && (
                    <button onClick={() => handleReveal(card.id)}>Stolga ochish</button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="card">
            <h3>O‘yinchilar va ochilgan kartalar</h3>
            {room.players.map((p) => (
              <div key={p.id} className="card">
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <b>
                    {p.name} {p.alive ? "" : "(Chiqarilgan)"}
                  </b>
                  {me?.alive && p.alive && p.id !== playerId && room.phase !== "finished" && (
                    <button className="secondary" onClick={() => handleVote(p.id)}>
                      Chiqarishga ovoz
                    </button>
                  )}
                </div>
                <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
                  {p.cards
                    .filter((c) => c.revealed)
                    .map((c) => (
                      <li key={c.id}>
                        <b>{CATEGORY_LABELS[c.category]}:</b> {c.title}
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
