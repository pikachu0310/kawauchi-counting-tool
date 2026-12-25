import { useEffect, useMemo, useState } from "react";

import styles from "./App.module.css";
import { CardGrid } from "./components/CardGrid";
import { ConditionPanel } from "./components/ConditionPanel";
import { HistoryPanel } from "./components/HistoryPanel";
import { ItemPanel } from "./components/ItemPanel";
import { ReasonPanel } from "./components/ReasonPanel";
import { SummaryBar } from "./components/SummaryBar";
import type { ConditionsState, LogEntry } from "./types";
import { evaluate, evaluateBaseline } from "./utils/evaluate";
import { entryLabel, replay } from "./utils/gameLog";
import { loadSaved, save } from "./utils/storage";
import { judge } from "./utils/verdict";

type Tab = "cards" | "items" | "conditions" | "reason";

const tabs: { id: Tab; label: string }[] = [
  { id: "cards", label: "カード" },
  { id: "items", label: "アイテム" },
  { id: "conditions", label: "卓の状況" },
  { id: "reason", label: "根拠" },
];

export const App = () => {
  const [saved] = useState(loadSaved);
  const [log, setLog] = useState<LogEntry[]>(saved.log);
  const [conditions, setConditions] = useState<ConditionsState>(saved.conditions);
  const [theme, setTheme] = useState(saved.theme);
  const [tab, setTab] = useState<Tab>("cards");
  const [showResume, setShowResume] = useState(() => replay(saved.log).live.length > 0);

  useEffect(() => save({ log, conditions, theme }), [log, conditions, theme]);

  const { deck, items, live } = useMemo(() => replay(log), [log]);
  const current = useMemo(() => evaluate(deck, items, conditions), [deck, items, conditions]);
  const baseline = useMemo(() => evaluateBaseline(conditions), [conditions]);
  const verdict = judge(
    current.stats.foodExpectation,
    baseline.stats.foodExpectation,
    current.stats.totalCards,
  );

  const last = log.at(-1);

  const push = (entry: LogEntry) => {
    setShowResume(false);
    setLog((prev) => [...prev, entry]);
  };
  const undo = () => {
    setShowResume(false);
    setLog((prev) => prev.slice(0, -1));
  };
  const removeAt = (index: number) => {
    setShowResume(false);
    setLog((prev) => prev.filter((_, i) => i !== index));
  };
  const openTab = (next: Tab) => {
    setTab(next);
    window.scrollTo({ top: 0 });
  };
  const startNewGame = () => {
    setShowResume(false);
    // 1つ前の対戦までは戻せるように残し、それより古い記録は捨てる
    setLog((prev) => [
      ...prev.slice(prev.map((entry) => entry.kind).lastIndexOf("newGame") + 1),
      { kind: "newGame" },
    ]);
    openTab("cards");
  };

  return (
    <div className={styles.app} data-theme={theme}>
      <header className={styles.header}>
        {showResume ? (
          <p className={styles.resume} role="status">
            前回の続きです<span>新しく始めるなら →</span>
          </p>
        ) : (
          <h1 className={styles.title}>
            <span>かわうち</span> カウンティングツール
          </h1>
        )}
        <button
          type="button"
          className={styles.newGame}
          data-notice={showResume}
          onClick={startNewGame}
        >
          新しい対戦
        </button>
      </header>

      <main className={styles.main} data-tab={tab}>
        <div className={styles.side}>
          <div className={styles.summaryArea}>
            <SummaryBar
              current={current}
              verdict={verdict}
              onOpenReason={() => openTab(tab === "reason" ? "cards" : "reason")}
            />
            <div className={styles.dock}>
              <nav className={styles.tabs} aria-label="表示の切り替え">
                {tabs.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    aria-current={tab === id ? "page" : undefined}
                    onClick={() => openTab(id)}
                  >
                    {label}
                  </button>
                ))}
              </nav>
              <button type="button" className={styles.undo} onClick={undo} disabled={!last}>
                <strong>↶ 1つ戻す</strong>
                <span>{last ? entryLabel(last) : "まだ記録なし"}</span>
              </button>
            </div>
          </div>
          <div className={styles.conditionsArea}>
            <ConditionPanel
              conditions={conditions}
              onChange={(update) => setConditions((prev) => ({ ...prev, ...update }))}
            />
          </div>
          <div className={styles.reasonArea}>
            <ReasonPanel deck={deck} current={current} baseline={baseline} verdict={verdict} />
          </div>
        </div>
        <div className={styles.board}>
          <div className={styles.cardsArea}>
            <CardGrid
              deck={deck}
              gains={current.stats.immediateGains}
              onDraw={(id) => push({ kind: "card", id })}
              onSeason={() => push({ kind: "season" })}
            />
          </div>
          <div className={styles.itemsArea}>
            <ItemPanel
              items={items}
              expectedFood={current.itemStats.expectedFoodGain}
              onUse={(id) => push({ kind: "item", id })}
              onShuffle={() => push({ kind: "itemShuffle" })}
            />
          </div>
          <div className={styles.historyArea}>
            <HistoryPanel live={live} onRemove={removeAt} />
          </div>
        </div>
        <footer className={styles.about}>
          <p>
            <a href="https://leftonbo.github.io/kawauchi/" target="_blank" rel="noreferrer">
              「かわいい子たちとおうちを建てるゲーム」
            </a>
            のカウンティングと期待値の直感的な把握のための、ファンメイドのツールです。記録はこの端末の中だけに残ります。
          </p>
          <p>
            作者 pikachu0310
            <a href="https://x.com/pikachu0310VRC" target="_blank" rel="noreferrer">
              Twitter
            </a>
            <a
              href="https://github.com/pikachu0310/kawauchi-counting-tool"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
            <button
              type="button"
              onClick={() => setTheme(theme === "simple" ? "modern" : "simple")}
            >
              テーマ: {theme === "simple" ? "シンプル" : "リッチ"}
            </button>
          </p>
        </footer>
      </main>
    </div>
  );
};

export default App;
