import { itemDefinitions } from "../data/itemDefinitions";
import type { ItemCounts, ItemId } from "../types";
import { CountTile } from "./CountTile";
import styles from "./components.module.css";

type ItemPanelProps = {
  items: ItemCounts;
  expectedFood: number;
  onUse: (id: ItemId) => void;
  onShuffle: () => void;
};

export const ItemPanel = ({ items, expectedFood, onUse, onShuffle }: ItemPanelProps) => (
  <section className={styles.panel}>
    <div className={styles.panelHeader}>
      <h2>アイテムカウンティング</h2>
      <p>
        アイテム1枚 ≒ 食材 <strong>{expectedFood.toFixed(2)}</strong> 個
      </p>
    </div>
    <div className={styles.itemTiles}>
      {itemDefinitions.map((item) => (
        <CountTile
          key={item.id}
          name={item.name}
          color={item.color}
          remaining={items[item.id]}
          max={item.count}
          emptyLabel="出た"
          onPress={() => onUse(item.id)}
          detail={<span className={styles.itemDescription}>{item.description}</span>}
        >
          {item.name}
        </CountTile>
      ))}
    </div>
    <button type="button" className={styles.subButton} onClick={onShuffle}>
      アイテムを混ぜ直した（18個に戻す）
    </button>
  </section>
);
