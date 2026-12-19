import Link from "next/link";

export default function HomePage() {
  return (
    <main className="wrap">
      <div className="card">
        <h1>🛡 Bunker Mini App</h1>
        <p>Telegram bot orqali xona yarating yoki kod bilan o‘yinga kiring.</p>
        <Link href="/bunker">
          <button>O‘yin sahifasiga o‘tish</button>
        </Link>
      </div>
    </main>
  );
}
