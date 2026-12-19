"use client";

import { useEffect, useState } from "react";
import { BunkerRoom, CardCategory } from "@/types/bunker";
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

const CATEGORY_ICONS: Record<CardCategory, string> = {
  bio: "🧬",
  profession: "🛠",
  health: "❤️",
  hobby: "🎯",
  baggage: "🎒",
  fact: "📋",
  special: "⚡",
};

export default function BunkerPage() {
  const [code, setCode] = useState("");
  const [playerId, setPlayerId] = useState("");
  const [playerName, setPlayerName] = useState("O‘yinchi");
  const [room, setRoom] = useState<BunkerRoom | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
    window.Telegram?.WebApp?.ready?.();

    if (tgUser?.id) {
      setPlayerId(String(tgUser.id));
      setPlayerName(tgUser.first_name || tgUser.username || "O‘yinchi");
    } else {
      let savedId = localStorage.getItem("bunker_guest_id");
      if (!savedId) {
        savedId = "guest-" + Math.random().toString(36).slice(2, 8);
        localStorage.setItem("bunker_guest_id", savedId);
      }
      setPlayerId(savedId);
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
    if (!playerId) return;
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
    setStatus(`Xona tayyor! Kod: ${data.room.code}`);
  }

  async function handleJoin() {
    if (!code.trim()) return setStatus("Xona kodini kiriting");
    if (!playerId) return;
    setStatus("Xonaga kirilmoqda...");
    const res = await fetch("/api/bunker/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code.trim().toUpperCase(), playerId, playerName }),
    });
    const data = await res.json();
    if (!res.ok) return setStatus(data.error || "Xatolik");
    setRoom(data.room);
    setStatus("Xonaga muvaffaqiyatli kirdingiz");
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
      if (data.eliminated) setStatus(`Bunkerdan chiqarildi: ${data.eliminated}`);
      else if (data.draw) setStatus("Durang! Qayta ovoz bering.");
      else setStatus("Ovozingiz qabul qilindi.");
    }
  }

  const me = room?.players.find((p) => p.id === playerId);

  return (
    <main className="wrap">
      <div className="hero">
        <div className="hero-top">
          <div className="brand">☢️ BUNKER SHOU</div>
          {room && <span className="room-pill">#{room.code}</span>}
        </div>

        <div className="input-stack">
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

        <div className="btn-row">
          <button className="primary" onClick={handleCreate}>
            ➕ Yangi xona
          </button>
          <button className="secondary" onClick={handleJoin}>
            🚪 Kirish
          </button>
        </div>

        {status && <div className="status-bar">{status}</div>}
      </div>

      {room && (
        <>
          <div className="card">
            <h3 className="section-title">🛡 {room.bunkerTitle}</h3>
            <div className="stats-grid">
              <div className="stat-box">
                <span className="stat-label">Bosqich</span>
                <span className="stat-value">{room.phase}</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Raund</span>
                <span className="stat-value">{room.round}</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Joylar</span>
                <span className="stat-value">{room.bunkerCapacity}</span>
              </div>
            </div>
          </div>

          {me && (
            <div className="card">
              <h3 className="section-title">🃏 Sizning kartalaringiz</h3>
              {me.cards.map((card) => (
                <div
                  key={card.id}
                  className={`bunker-card ${card.revealed ? "revealed" : ""}`}
                >
                  <div className="card-head">
                    <span className="cat-name">
                      {CATEGORY_ICONS[card.category]} {CATEGORY_LABELS[card.category]}
                    </span>
                    <span className={`badge ${card.revealed ? "open" : "closed"}`}>
                      {card.revealed ? "Ochilgan" : "Yopiq"}
                    </span>
                  </div>
                  <p className="card-title">{card.title}</p>
                  <p className="card-detail">{card.detail}</p>
                  {!card.revealed && me.alive && (
                    <button
                      className="reveal-btn"
                      onClick={() => handleReveal(card.id)}
                    >
                      👁 Stolga ochish
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="card">
            <h3 className="section-title">👥 O‘yinchilar ({room.players.length})</h3>
            {room.players.map((p) => (
              <div
                key={p.id}
                className={`player-card ${p.alive ? "" : "dead"}`}
              >
                <div className="player-top">
                  <span className="player-name">
                    {p.alive ? "🟢" : "🔴"} {p.name}
                    {p.id === playerId ? " (Siz)" : ""}
                    {!p.alive ? " — chiqarilgan" : ""}
                  </span>
                  {me?.alive && p.alive && p.id !== playerId && room.phase !== "finished" && (
                    <button className="danger" onClick={() => handleVote(p.id)}>
                      Ovoz berish
                    </button>
                  )}
                </div>
                <div className="chip-list">
                  {p.cards.filter((c) => c.revealed).length === 0 ? (
                    <span className="chip">Hali karta ochmagan</span>
                  ) : (
                    p.cards
                      .filter((c) => c.revealed)
                      .map((c) => (
                        <span key={c.id} className="chip">
                          {CATEGORY_ICONS[c.category]} {c.title}
                        </span>
                      ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
