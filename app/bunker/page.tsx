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
  const [capacity, setCapacity] = useState(6);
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
    setStatus("Stol tayyorlanmoqda...");
    const res = await fetch("/api/bunker/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hostId: playerId, hostName: playerName, capacity }),
    });
    const data = await res.json();
    if (!res.ok) return setStatus(data.error || "Xatolik");
    setRoom(data.room);
    setCode(data.room.code);
    setStatus(`Xona yaratildi! Kod: ${data.room.code}`);
  }

  async function handleJoin() {
    if (!code.trim()) return setStatus("Xona kodini kiriting");
    if (!playerId) return;
    setStatus("Stolga qo‘shilmoqda...");
    const res = await fetch("/api/bunker/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code.trim().toUpperCase(), playerId, playerName }),
    });
    const data = await res.json();
    if (!res.ok) return setStatus(data.error || "Xatolik");
    setRoom(data.room);
    setStatus("Stolga muvaffaqiyatli qo‘shildingiz");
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

  async function copyCode() {
    if (!room?.code) return;
    try {
      await navigator.clipboard.writeText(room.code);
      setStatus(`Kod nusxalandi: ${room.code}`);
    } catch {
      setStatus(`Xona kodi: ${room.code}`);
    }
  }

  const me = room?.players.find((p) => p.id === playerId);

  return (
    <main className="wrap">
      <header className="topbar">
        <div className="brand">☢️ BUNKER POKER TABLE</div>
        <div className="lobby-controls">
          <input
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Ismingiz"
          />
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Xona kodi"
          />
          <select
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
          >
            <option value={3}>3 joy</option>
            <option value={4}>4 joy</option>
            <option value={6}>6 joy</option>
            <option value={8}>8 joy</option>
          </select>
          <button className="primary" onClick={handleCreate}>
            ➕ Yangi stol
          </button>
          <button className="secondary" onClick={handleJoin}>
            🚪 Kirish
          </button>
        </div>
        {status && <div className="status-bar">{status}</div>}
      </header>

      {room && (
        <>
          <section className="table-stage">
            <div className="table-felt">
              <h2 className="bunker-title">🛡 {room.bunkerTitle}</h2>
              <div className="table-meta">
                <span className="pill code">#{room.code}</span>
                <span className="pill">Bosqich: {room.phase}</span>
                <span className="pill">Raund: {room.round}</span>
                <span className="pill">Joylar: {room.bunkerCapacity}</span>
                <span className="pill">O‘yinchilar: {room.players.length}</span>
              </div>
              <button className="copy-btn" onClick={copyCode}>
                📋 Xona kodini nusxalash
              </button>
            </div>
          </section>

          <h3 className="seats-title">👥 Stol atrofidagi o‘yinchilar ({room.players.length})</h3>
          <section className="seats-grid">
            {room.players.map((p) => (
              <div
                key={p.id}
                className={`seat-card ${p.id === playerId ? "me" : ""} ${p.alive ? "" : "dead"}`}
              >
                <div className="seat-head">
                  <div className="seat-user">
                    <span className="avatar">{p.name.slice(0, 1).toUpperCase()}</span>
                    <span>
                      {p.name}
                      {p.id === playerId ? " (Siz)" : ""}
                    </span>
                  </div>
                  {me?.alive && p.alive && p.id !== playerId && room.phase !== "finished" && (
                    <button className="danger" onClick={() => handleVote(p.id)}>
                      Ovoz
                    </button>
                  )}
                </div>
                <div className="chip-list">
                  {p.cards.filter((c) => c.revealed).length === 0 ? (
                    <span className="chip">{p.alive ? "Kartalar yopiq" : "Chiqarilgan"}</span>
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
          </section>

          {me && (
            <section className="hand-section">
              <h3 className="seats-title">🃏 Sizning kartalaringiz</h3>
              <div className="hand-row">
                {me.cards.map((card) => (
                  <div
                    key={card.id}
                    className={`poker-card ${card.revealed ? "revealed" : ""}`}
                  >
                    <div>
                      <div className="card-cat">
                        <span>
                          {CATEGORY_ICONS[card.category]} {CATEGORY_LABELS[card.category]}
                        </span>
                        <span className={`badge ${card.revealed ? "open" : "closed"}`}>
                          {card.revealed ? "Ochilgan" : "Yopiq"}
                        </span>
                      </div>
                      <p className="card-title">{card.title}</p>
                      <p className="card-detail">{card.detail}</p>
                    </div>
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
            </section>
          )}
        </>
      )}
    </main>
  );
}
