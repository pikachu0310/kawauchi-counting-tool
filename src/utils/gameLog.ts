import { cardDefinitions, createInitialDeckState } from "../data/cardDefinitions";
import { createInitialItemCounts, itemDefinitions } from "../data/itemDefinitions";
import type { DeckState, ItemCounts, LogEntry } from "../types";

export type LiveEntry = {
  index: number;
  entry: Extract<LogEntry, { kind: "card" | "item" }>;
};

export type TableState = {
  deck: DeckState;
  items: ItemCounts;
  /** 今の残り枚数に効いている記録だけ（混ぜ直す前のものは入らない） */
  live: LiveEntry[];
};

export const replay = (log: LogEntry[]): TableState => {
  let deck = createInitialDeckState();
  let items = createInitialItemCounts();
  let live: LiveEntry[] = [];

  log.forEach((entry, index) => {
    switch (entry.kind) {
      case "card":
        if (deck[entry.id] > 0) {
          deck[entry.id] -= 1;
          live.push({ index, entry });
        }
        break;
      case "item":
        if (items[entry.id] > 0) {
          items[entry.id] -= 1;
          live.push({ index, entry });
        }
        break;
      case "season":
        deck = createInitialDeckState();
        live = live.filter((item) => item.entry.kind !== "card");
        break;
      case "itemShuffle":
        items = createInitialItemCounts();
        live = live.filter((item) => item.entry.kind !== "item");
        break;
      case "newGame":
        deck = createInitialDeckState();
        items = createInitialItemCounts();
        live = [];
        break;
    }
  });

  return { deck, items, live };
};

const cardNames = new Map(cardDefinitions.map((card) => [card.id, card.name]));
const itemNames = new Map(itemDefinitions.map((item) => [item.id, item.name]));

export const entryLabel = (entry: LogEntry): string => {
  switch (entry.kind) {
    case "card":
      return cardNames.get(entry.id) ?? "";
    case "item":
      return itemNames.get(entry.id) ?? "";
    case "season":
      return "季節の変わり目";
    case "itemShuffle":
      return "アイテムの混ぜ直し";
    case "newGame":
      return "新しい対戦";
  }
};

/** 保存データは壊れていたり古かったりするので、知っている形だけを通す。 */
export const parseLog = (value: unknown): LogEntry[] => {
  if (!Array.isArray(value)) return [];
  return value.flatMap((raw): LogEntry[] => {
    if (typeof raw !== "object" || raw === null) return [];
    const { kind, id } = raw as { kind?: unknown; id?: unknown };
    if (kind === "season" || kind === "itemShuffle" || kind === "newGame") return [{ kind }];
    if (kind === "card") {
      const card = cardDefinitions.find((entry) => entry.id === id);
      return card ? [{ kind, id: card.id }] : [];
    }
    if (kind === "item") {
      const item = itemDefinitions.find((entry) => entry.id === id);
      return item ? [{ kind, id: item.id }] : [];
    }
    return [];
  });
};
