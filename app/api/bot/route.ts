import { NextResponse } from "next/server";
import { createRoom } from "@/lib/bunker-store";

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://example.vercel.app";

async function sendMessage(chatId: number | string, text: string, replyMarkup?: unknown) {
  if (!TOKEN) return;
  await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      reply_markup: replyMarkup,
    }),
  });
}

export async function POST(req: Request) {
  const update = await req.json();
  const msg = update?.message;
  if (!msg?.text) return NextResponse.json({ ok: true });

  const chatId = msg.chat.id;
  const userId = String(msg.from.id);
  const name = msg.from.first_name || "O‘yinchi";
  const text = String(msg.text).trim();

  if (text.startsWith("/start")) {
    const parts = text.split(" ");
    const roomCode = parts[1]?.toUpperCase();
    const miniAppUrl = roomCode
      ? `${APP_URL}/bunker?code=${roomCode}`
      : `${APP_URL}/bunker`;

    await sendMessage(
      chatId,
      `🛡 <b>BUNKER SHOU</b>\n\nXona kodi: <b>${roomCode || "yangi"}</b>\nMini App’ni ochib kartalaringizni ko‘ring va ovoz bering.`,
      {
        inline_keyboard: [
          [{ text: "🎮 O‘yinni ochish", web_app: { url: miniAppUrl } }],
          [{ text: "➕ Yangi xona yaratish", callback_data: "new_room" }],
        ],
      }
    );
    return NextResponse.json({ ok: true });
  }

  if (text === "/newroom") {
    const room = await createRoom(userId, name, 3);
    await sendMessage(
      chatId,
      `✅ Xona yaratildi!\nKod: <code>${room.code}</code>`,
      {
        inline_keyboard: [
          [{ text: "🚀 Xonaga kirish", web_app: { url: `${APP_URL}/bunker?code=${room.code}` } }],
        ],
      }
    );
  }

  return NextResponse.json({ ok: true });
}
