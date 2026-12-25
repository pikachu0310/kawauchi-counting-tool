import { describe, expect, it } from "vitest";

import type { LogEntry } from "../types";
import { evaluate, evaluateBaseline } from "./evaluate";
import { parseLog, replay } from "./gameLog";
import { createInitialConditions, parseSaved } from "./storage";
import { judge } from "./verdict";

const total = (counts: Record<string, number>) =>
  Object.values(counts).reduce((sum, count) => sum + count, 0);

describe("replay", () => {
  it("1枚引くと1枚減り、記録を1つ消すと元に戻る", () => {
    const log: LogEntry[] = [
      { kind: "card", id: "find_item" },
      { kind: "card", id: "find_item" },
      { kind: "item", id: "blueprint" },
    ];
    const { deck, items } = replay(log);
    expect(deck.find_item).toBe(6);
    expect(total(deck)).toBe(46);
    expect(items.blueprint).toBe(1);
    expect(replay(log.slice(0, 1)).deck.find_item).toBe(7);
  });

  it("残り枚数より多くは引けない", () => {
    const card: LogEntry = { kind: "card", id: "mercy" };
    const { deck, live } = replay([card, card]);
    expect(deck.mercy).toBe(0);
    expect(live).toHaveLength(1);
  });

  it("季節の変わり目はカードだけ、新しい対戦は全部を最初に戻す", () => {
    const log: LogEntry[] = [
      { kind: "card", id: "mercy" },
      { kind: "item", id: "blueprint" },
      { kind: "season" },
    ];
    const season = replay(log);
    expect(total(season.deck)).toBe(48);
    expect(total(season.items)).toBe(17);
    const fresh = replay([...log, { kind: "newGame" }]);
    expect(total(fresh.items)).toBe(18);
    expect(fresh.live).toHaveLength(0);
  });
});

describe("evaluate", () => {
  it("最初の状態は、くらべる相手とちょうど同じ", () => {
    const conditions = createInitialConditions();
    const { deck, items } = replay([]);
    const now = evaluate(deck, items, conditions).stats;
    const base = evaluateBaseline(conditions).stats;
    expect(now.foodExpectation).toBe(base.foodExpectation);
    expect(judge(now.foodExpectation, base.foodExpectation, 48).level).toBe("even");
  });

  it("根拠の内訳を足すと期待食材になる", () => {
    const { deck, items } = replay([{ kind: "card", id: "find_item" }]);
    const { stats } = evaluate(deck, items, createInitialConditions());
    expect(total(stats.foodContributions)).toBeCloseTo(stats.foodExpectation, 10);
  });
});

describe("judge", () => {
  it("差の大きさで言葉が変わる", () => {
    expect(judge(3.0, 2.7, 20).level).toBe("great");
    expect(judge(2.8, 2.7, 20).level).toBe("good");
    expect(judge(2.75, 2.7, 20).level).toBe("even");
    expect(judge(2.6, 2.7, 20).level).toBe("bad");
    expect(judge(2.4, 2.7, 20).level).toBe("awful");
    expect(judge(0, 2.7, 0).level).toBe("empty");
  });
});

describe("保存データ", () => {
  it("壊れていても最初の状態で始まる", () => {
    expect(parseSaved("{").log).toEqual([]);
    expect(parseSaved(null).conditions).toEqual(createInitialConditions());
    expect(parseLog([{ kind: "card", id: "unknown" }, null, 3, { kind: "season" }])).toEqual([
      { kind: "season" },
    ]);
  });
});
