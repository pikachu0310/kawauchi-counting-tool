import type { Evaluation } from "../utils/evaluate";
import { formatDiff, type Verdict } from "../utils/verdict";
import styles from "./components.module.css";
import { resourceColors, resourceLabels, resourceTypes } from "./statsConfig";

type SummaryBarProps = {
  current: Evaluation;
  verdict: Verdict;
  onOpenReason: () => void;
};

const percent = (value: number) => `${Math.round(value * 100)}%`;

export const SummaryBar = ({ current, verdict, onOpenReason }: SummaryBarProps) => {
  const { stats } = current;
  const isEmpty = stats.totalCards === 0;

  return (
    <button
      type="button"
      className={styles.summary}
      data-level={verdict.level}
      onClick={onOpenReason}
    >
      <span className={styles.verdict} aria-live="polite">
        <span className={styles.verdictLead}>次に引くと</span>
        <strong>{verdict.label}</strong>
        <span className={styles.verdictMark} aria-hidden="true">
          {verdict.mark}
        </span>
      </span>
      <span className={styles.expected}>
        <span className={styles.expectedLead}>1回の探検で食材</span>
        <span className={styles.expectedValue}>
          <strong>{isEmpty ? "―" : stats.foodExpectation.toFixed(2)}</strong>個
        </span>
        <span className={styles.expectedDiff}>
          {isEmpty ? "季節の変わり目で戻す" : `最初の山より ${formatDiff(verdict.diff)}`}
        </span>
      </span>
      <span className={styles.remaining}>
        <span>残り</span>
        <strong>{stats.totalCards}</strong>
        <span>枚</span>
      </span>
      <span className={styles.chances}>
        <span className={styles.chancesLead}>出る率</span>
        {resourceTypes.map((resource) => (
          <span key={resource} style={{ color: resourceColors[resource] }}>
            {resourceLabels[resource]}{" "}
            <strong>{percent(stats.resourceAtLeast[resource][1])}</strong>
          </span>
        ))}
        <span className={styles.itemChance}>
          アイテム <strong>{percent(stats.itemProbability)}</strong>
        </span>
      </span>
    </button>
  );
};
