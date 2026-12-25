import type { ConditionsState, LogEntry } from "../types";
import { parseLog } from "./gameLog";

const STORAGE_KEY = "kawauchi-counting-tool:v1";

export type ThemeMode = "modern" | "simple";

export type SavedState = {
  log: LogEntry[];
  conditions: ConditionsState;
  theme: ThemeMode;
};

export const createInitialConditions = (): ConditionsState => ({
  hasHigherCharRoomPlayer: false,
  isMinCharPlayer: false,
  favoriteSelection: { fruit: true, meat: false, fish: false },
});

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};

const asBoolean = (value: unknown, fallback: boolean): boolean =>
  typeof value === "boolean" ? value : fallback;

export const parseSaved = (text: string | null): SavedState => {
  let raw: Record<string, unknown> = {};
  try {
    raw = asRecord(JSON.parse(text ?? "null"));
  } catch {
    // 壊れた保存データは捨てて最初から始める
  }
  const base = createInitialConditions();
  const conditions = asRecord(raw.conditions);
  const favorite = asRecord(conditions.favoriteSelection);
  return {
    log: parseLog(raw.log),
    conditions: {
      hasHigherCharRoomPlayer: asBoolean(
        conditions.hasHigherCharRoomPlayer,
        base.hasHigherCharRoomPlayer,
      ),
      isMinCharPlayer: asBoolean(conditions.isMinCharPlayer, base.isMinCharPlayer),
      favoriteSelection: {
        fruit: asBoolean(favorite.fruit, base.favoriteSelection.fruit),
        meat: asBoolean(favorite.meat, base.favoriteSelection.meat),
        fish: asBoolean(favorite.fish, base.favoriteSelection.fish),
      },
    },
    theme: raw.theme === "simple" ? "simple" : "modern",
  };
};

export const loadSaved = (): SavedState => {
  try {
    return parseSaved(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return parseSaved(null);
  }
};

export const save = (state: SavedState): void => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 保存できない環境（プライベートモードなど）でも、数えるのは続けられる
  }
};
