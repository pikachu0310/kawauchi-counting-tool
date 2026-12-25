export type VerdictLevel = "great" | "good" | "even" | "bad" | "awful" | "empty";

export type Verdict = {
  level: VerdictLevel;
  label: string;
  mark: string;
  /** 最初の山との差（個） */
  diff: number;
};

/** 差がこの個数以上なら「得」「損」と呼ぶ */
export const NOTABLE_DIFF = 0.1;
/** 差がこの個数以上なら「かなり」を付ける */
export const LARGE_DIFF = 0.3;

export const judge = (current: number, baseline: number, totalCards: number): Verdict => {
  if (totalCards === 0) return { level: "empty", label: "山札なし", mark: "―", diff: 0 };
  // 画面に出す桁にそろえてから判定し、表示と言葉が食い違わないようにする
  const diff = (Math.round(current * 100) - Math.round(baseline * 100)) / 100;
  if (diff >= LARGE_DIFF) return { level: "great", label: "かなり得", mark: "▲▲", diff };
  if (diff >= NOTABLE_DIFF) return { level: "good", label: "得", mark: "▲", diff };
  if (diff <= -LARGE_DIFF) return { level: "awful", label: "かなり損", mark: "▼▼", diff };
  if (diff <= -NOTABLE_DIFF) return { level: "bad", label: "損", mark: "▼", diff };
  return { level: "even", label: "ふつう", mark: "＝", diff };
};

export const formatDiff = (diff: number): string => {
  if (diff === 0) return "±0.00";
  return `${diff > 0 ? "+" : "−"}${Math.abs(diff).toFixed(2)}`;
};
