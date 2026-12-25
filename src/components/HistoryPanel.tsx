import { entryLabel, type LiveEntry } from "../utils/gameLog";
import styles from "./components.module.css";

type HistoryPanelProps = {
  live: LiveEntry[];
  onRemove: (index: number) => void;
};

export const HistoryPanel = ({ live, onRemove }: HistoryPanelProps) => (
  <section className={styles.panel}>
    <div className={styles.panelHeader}>
      <h2>引いた記録</h2>
      <p>押すと、その1枚だけ戻ります</p>
    </div>
    {live.length === 0 ? (
      <p className={styles.historyEmpty}>まだありません。めくられたカードを押してください。</p>
    ) : (
      <ol className={styles.history}>
        {[...live].reverse().map(({ index, entry }) => (
          <li key={index}>
            <button
              type="button"
              onClick={() => onRemove(index)}
              aria-label={`${entryLabel(entry)}を戻す`}
            >
              {entryLabel(entry)}
              <span aria-hidden="true">↶</span>
            </button>
          </li>
        ))}
      </ol>
    )}
  </section>
);
