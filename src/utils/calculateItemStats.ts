import type { ItemCounts, ItemDefinition } from "../types";

export type ItemStats = {
  remaining: number;
  expectedFoodGain: number;
};

export const calculateItemStats = (
  itemCounts: ItemCounts,
  items: ItemDefinition[],
  expectedFoodPerCard: number,
): ItemStats => {
  let remaining = 0;
  let expectedFoodGain = 0;

  for (const item of items) {
    remaining += itemCounts[item.id];
  }

  if (remaining === 0) {
    return { remaining: 0, expectedFoodGain: 0 };
  }

  for (const item of items) {
    const available = itemCounts[item.id];
    if (available === 0) continue;
    const probability = available / remaining;
    const extraFood = (item.extraDraws ?? 0) * expectedFoodPerCard;
    expectedFoodGain += probability * (item.foodGain + extraFood);
  }

  return { remaining, expectedFoodGain };
};
