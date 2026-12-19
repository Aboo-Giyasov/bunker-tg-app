export type CardCategory =
  | "bio"         // Jins, yosh, tana tuzilishi
  | "profession"  // Kasb / tajriba
  | "health"      // Salomatlik
  | "hobby"       // Hobbi / ko‘nikma
  | "baggage"     // Bagaj
  | "fact"        // Qo‘shimcha fakt
  | "special";    // Maxsus karta (veto, almashtirish, +1 joy)

export interface PlayerCard {
  id: string;
  category: CardCategory;
  title: string;
  detail: string;
  revealed: boolean;
}

export interface Player {
  id: string;          // Telegram user id
  name: string;
  alive: boolean;
  hasVoted: boolean;
  voteTargetId?: string;
  cards: PlayerCard[];
}

export type GamePhase = "lobby" | "reveal" | "voting" | "finished";

export interface BunkerRoom {
  code: string;
  hostId: string;
  bunkerTitle: string;
  bunkerCapacity: number; // Oxirida qoladigan joylar soni
  round: number;
  phase: GamePhase;
  players: Player[];
  votes: Record<string, string>; // voterId -> targetId
  updatedAt: number;
}
