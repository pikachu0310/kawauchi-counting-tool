import type { ReactNode } from "react";

import styles from "./components.module.css";

/** 濃い色のカードでは文字を白にして読めるようにする */
const inkFor = (hex: string): string => {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.18 ? "#fff" : "#0b1020";
};

type CountTileProps = {
  name: string;
  color: string;
  remaining: number;
  max: number;
  emptyLabel: string;
  onPress: () => void;
  detail: ReactNode;
  hint?: string;
  children: ReactNode;
};

/** 1回押すと1枚減るボタン。同じカードは1つにまとめ、残り枚数を右上に出す。 */
export const CountTile = ({
  name,
  color,
  remaining,
  max,
  emptyLabel,
  onPress,
  detail,
  hint,
  children,
}: CountTileProps) => {
  const isEmpty = remaining === 0;
  return (
    <button
      type="button"
      className={styles.tile}
      style={isEmpty ? undefined : { backgroundColor: color, color: inkFor(color) }}
      data-empty={isEmpty}
      data-stack={max > 1}
      aria-disabled={isEmpty}
      onClick={isEmpty ? undefined : onPress}
      title={hint}
      aria-label={`${name} 残り${remaining}枚`}
    >
      <span className={styles.tileName}>{children}</span>
      {detail}
      {max > 1 && !isEmpty && <span className={styles.count}>{remaining}</span>}
      {isEmpty && <span className={styles.emptyMark}>{emptyLabel}</span>}
    </button>
  );
};
