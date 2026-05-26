import { useSyncExternalStore } from "react";
import type { GoodieKey } from "./components/goodie-icon";

export type Route = "landing" | "register" | "play" | "results" | "leaderboard";

export interface Spin {
  result: [GoodieKey, GoodieKey, GoodieKey];
  win: boolean;
  goodie?: GoodieKey;
  timestamp: number;
}

export interface Player {
  id: string;
  number: number;
  name: string;
  email: string;
  spins: Spin[];
  goodies: Partial<Record<GoodieKey, number>>;
}

interface State {
  route: Route;
  currentPlayerId: string | null;
  players: Player[];
}

const listeners = new Set<() => void>();
let state: State = {
  route: "landing",
  currentPlayerId: null,
  players: [],
};

function set(updater: (s: State) => State) {
  state = updater(state);
  listeners.forEach((l) => l());
}

export const store = {
  getState: () => state,
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  navigate: (route: Route) => set((s) => ({ ...s, route })),
  registerPlayer: (name: string, email: string): Player => {
    const player: Player = {
      id: crypto.randomUUID(),
      number: state.players.length + 1,
      name,
      email,
      spins: [],
      goodies: {},
    };
    set((s) => ({ ...s, players: [...s.players, player], currentPlayerId: player.id, route: "play" }));
    return player;
  },
  addSpin: (spin: Spin) => {
    set((s) => ({
      ...s,
      players: s.players.map((p) => {
        if (p.id !== s.currentPlayerId) return p;
        const goodies = { ...p.goodies };
        if (spin.win && spin.goodie) {
          goodies[spin.goodie] = (goodies[spin.goodie] ?? 0) + 1;
        }
        return { ...p, spins: [...p.spins, spin], goodies };
      }),
    }));
  },
  clearCurrentPlayer: () => set((s) => ({ ...s, currentPlayerId: null })),
};

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(store.subscribe, () => selector(store.getState()));
}

export function getCurrentPlayer(s: State): Player | null {
  return s.players.find((p) => p.id === s.currentPlayerId) ?? null;
}
