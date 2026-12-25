import type { ConditionsState } from "../types";
import styles from "./components.module.css";
import { resourceLabels, resourceTypes } from "./statsConfig";

type ConditionPanelProps = {
  conditions: ConditionsState;
  onChange: (update: Partial<ConditionsState>) => void;
};

export const ConditionPanel = ({ conditions, onChange }: ConditionPanelProps) => (
  <section className={styles.panel}>
    <div className={styles.panelHeader}>
      <h2>卓の状況</h2>
      <p>合わせると期待値が正しくなります</p>
    </div>
    <label className={styles.checkRow}>
      <input
        type="checkbox"
        checked={conditions.hasHigherCharRoomPlayer}
        onChange={(event) => onChange({ hasHigherCharRoomPlayer: event.target.checked })}
      />
      自分よりキャラ+部屋の数が多いプレイヤーが1人以上いる
    </label>
    <label className={styles.checkRow}>
      <input
        type="checkbox"
        checked={conditions.isMinCharPlayer}
        onChange={(event) => onChange({ isMinCharPlayer: event.target.checked })}
      />
      自分はキャラクター数が最も少ないグループにいる
    </label>
    <fieldset className={styles.favorites}>
      <legend>みんなの大好物: チェックした食材ごとに +2</legend>
      {resourceTypes.map((resource) => (
        <label key={resource} className={styles.checkRow}>
          <input
            type="checkbox"
            checked={conditions.favoriteSelection[resource]}
            onChange={(event) =>
              onChange({
                favoriteSelection: {
                  ...conditions.favoriteSelection,
                  [resource]: event.target.checked,
                },
              })
            }
          />
          {resourceLabels[resource]}
        </label>
      ))}
    </fieldset>
  </section>
);
