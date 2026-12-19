export type CardCategory =
  | "bio"
  | "profession"
  | "health"
  | "hobby"
  | "baggage"
  | "fact"
  | "special";

export interface PlayerCard {
  id: string;
  category: CardCategory;
  title: string;
  detail: string;
  revealed: boolean;
}

export interface Player {
  id: string;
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
  bunkerCapacity: number;
  round: number;
  phase: GamePhase;
  players: Player[];
  votes: Record<string, string>;
  updatedAt: number;
}
