import { cardDefinitions, cardGroups, createInitialDeckState } from "../data/cardDefinitions";
import type { DeckState } from "../types";
import { formatPercentage, formatResourceValue } from "../utils/calculateStats";
import type { Evaluation } from "../utils/evaluate";
import { formatDiff, LARGE_DIFF, NOTABLE_DIFF, type Verdict } from "../utils/verdict";
import styles from "./components.module.css";
import { resourceColors, resourceLabels, resourceTypes, thresholds } from "./statsConfig";

type ReasonPanelProps = {
  deck: DeckState;
  current: Evaluation;
  baseline: Evaluation;
  verdict: Verdict;
};

const initialDeck = createInitialDeckState();

const summarizeGroup = (groupId: string, deck: DeckState, { stats }: Evaluation) =>
  cardDefinitions
    .filter((card) => card.groupId === groupId)
    .reduce(
      (sum, card) => ({
        count: sum.count + deck[card.id],
        food: sum.food + stats.foodContributions[card.id],
      }),
      { count: 0, food: 0 },
    );

export const ReasonPanel = ({ deck, current, baseline, verdict }: ReasonPanelProps) => {
  const { stats, itemStats } = current;
  const rows = cardGroups.map((group) => {
    const now = summarizeGroup(group.id, deck, current);
    const base = summarizeGroup(group.id, initialDeck, baseline);
    return { group, now, base, diff: Math.round((now.food - base.food) * 100) / 100 };
  });
  const maxDiff = Math.max(0.1, ...rows.map((row) => Math.abs(row.diff)));

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2>得・損の根拠</h2>
      </div>
      <p className={styles.formula}>
        今 <strong>{stats.foodExpectation.toFixed(2)}</strong> 個 − 最初の山{" "}
        <strong>{baseline.stats.foodExpectation.toFixed(2)}</strong> 個 ={" "}
        <strong data-level={verdict.level}>{formatDiff(verdict.diff)}</strong>
      </p>
      <table className={styles.reasonTable}>
        <caption>どのカードが差を作っているか（個）</caption>
        <thead>
          <tr>
            <th scope="col">カード</th>
            <th scope="col">残り</th>
            <th scope="col">今</th>
            <th scope="col">最初との差</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ group, now, base, diff }) => (
            <tr key={group.id}>
              <th scope="row">{group.title.replace("救済シリーズ: ", "")}</th>
              <td>
                {now.count}/{base.count}
              </td>
              <td>{now.food.toFixed(2)}</td>
              <td>
                <span className={styles.diffCell} data-sign={Math.sign(diff)}>
                  <span className={styles.diffTrack}>
                    <span
                      className={styles.diffBar}
                      style={{ width: `${(Math.abs(diff) / maxDiff) * 100}%` }}
                    />
                  </span>
                  <span>{formatDiff(diff)}</span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>1探検で資源がx枚以上得られる確率</h3>
      <table className={styles.chanceTable}>
        <thead>
          <tr>
            <th scope="col">資源</th>
            {thresholds.map((threshold) => (
              <th key={threshold.key} scope="col">
                {threshold.label}
              </th>
            ))}
            <th scope="col">期待値</th>
          </tr>
        </thead>
        <tbody>
          {resourceTypes.map((resource) => (
            <tr key={resource}>
              <th scope="row" style={{ color: resourceColors[resource] }}>
                {resourceLabels[resource]}
              </th>
              {thresholds.map((threshold) => (
                <td key={threshold.key}>
                  {formatPercentage(stats.resourceAtLeast[resource][threshold.key])}
                </td>
              ))}
              <td>{formatResourceValue(stats.expectationFinal[resource])}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className={styles.facts}>
        <div>
          <dt>アイテムカード</dt>
          <dd>
            {stats.itemCount}枚 / {stats.totalCards}枚（{formatPercentage(stats.itemProbability)}）
          </dd>
        </div>
        <div>
          <dt>不思議な湧き水</dt>
          <dd>
            {stats.extraActionCount}枚 / {stats.totalCards}枚（
            {formatPercentage(stats.extraActionProbability)}）
          </dd>
        </div>
        <div>
          <dt>アイテム使用時の期待食材</dt>
          <dd>{itemStats.expectedFoodGain.toFixed(2)}個</dd>
        </div>
      </dl>

      <details className={styles.notes}>
        <summary>計算のしかたと留意点</summary>
        <ul>
          <li>
            「最初の山」は、同じ卓の状況で、カード48枚とアイテム18個が全部そろっている時の値です。差が
            {NOTABLE_DIFF.toFixed(1)}個以上で「得」「損」、{LARGE_DIFF.toFixed(1)}
            個以上で「かなり」と表示します。
          </li>
          <li>
            期待食材は、カードの獲得量、発見で得たアイテムをすぐ使った時の食材、「もう1枚」で引く1枚ぶんの平均を足した近似です。
          </li>
          <li>
            x枚以上の確率は、カードの獲得量に「もう1枚」（いってきまーす！・不思議な湧き水）の平均を足して計算した近似です。アイテムから得る食材は入っていません。
          </li>
          <li>
            季節の変わり目は「最初の山に戻して1枚引く」ものとして計算します。アイテムは戻りません。
          </li>
          <li>アイテムの効果は記載の通り、同色大量シリーズは固定の3個で計算しています。</li>
        </ul>
      </details>
    </section>
  );
};
