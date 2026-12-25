import { cardDefinitions, createInitialDeckState } from "../data/cardDefinitions";
import { createInitialItemCounts, itemDefinitions } from "../data/itemDefinitions";
import type { ConditionsState, DeckState, ItemCounts } from "../types";
import { calculateItemStats } from "./calculateItemStats";
import { calculateStats } from "./calculateStats";

/** 今の山札とアイテムから、画面に出す数をまとめて計算する。 */
export const evaluate = (deck: DeckState, items: ItemCounts, conditions: ConditionsState) => {
  const seasonBase = calculateStats(createInitialDeckState(), conditions, cardDefinitions, {
    itemFoodValue: 0,
  });
  const withoutItems = calculateStats(deck, conditions, cardDefinitions, {
    itemFoodValue: 0,
    seasonExpectation: {
      vector: seasonBase.expectationFinal,
      food: seasonBase.foodExpectation,
    },
  });
  const itemStats = calculateItemStats(items, itemDefinitions, withoutItems.foodExpectation);
  const seasonWithItems = calculateStats(createInitialDeckState(), conditions, cardDefinitions, {
    itemFoodValue: itemStats.expectedFoodGain,
  });
  const stats = calculateStats(deck, conditions, cardDefinitions, {
    itemFoodValue: itemStats.expectedFoodGain,
    seasonExpectation: {
      vector: seasonWithItems.expectationFinal,
      food: seasonWithItems.foodExpectation,
    },
  });
  return { stats, itemStats };
};

export type Evaluation = ReturnType<typeof evaluate>;

/** くらべる相手。同じ条件で、48枚・アイテム18個がそろっている最初の状態。 */
export const evaluateBaseline = (conditions: ConditionsState): Evaluation =>
  evaluate(createInitialDeckState(), createInitialItemCounts(), conditions);
