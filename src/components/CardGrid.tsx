import { cardDefinitions, cardGroups } from "../data/cardDefinitions";
import type { CardDefinition, CardId, DeckState, ResourceType } from "../types";
import type { DeckComputationResult } from "../utils/calculateStats";
import { CountTile } from "./CountTile";
import styles from "./components.module.css";
import { resourceTypes } from "./statsConfig";

type CardGridProps = {
  deck: DeckState;
  gains: DeckComputationResult["immediateGains"];
  onDraw: (id: CardId) => void;
  onSeason: () => void;
};

const gainInk: Record<ResourceType, { letter: string; className: string }> = {
  fruit: { letter: "果", className: styles.inkFruit },
  meat: { letter: "肉", className: styles.inkMeat },
  fish: { letter: "魚", className: styles.inkFish },
};

const GainPill = ({ card, gains }: { card: CardDefinition; gains: CardGridProps["gains"] }) => {
  const { vector } = gains[card.id];
  return (
    <span className={styles.pill}>
      {card.isItemCard && "アイテム"}
      {resourceTypes
        .filter((type) => vector[type] > 0)
        .map((type) => (
          <span key={type} className={gainInk[type].className}>
            {gainInk[type].letter}
            {vector[type]}
          </span>
        ))}
      {card.isGoAgain && "＋1枚"}
      {card.extraActionCard && "もう1回"}
      {card.id === "everyone_favorite" && gains[card.id].food === 0 && "0個"}
    </span>
  );
};

export const CardGrid = ({ deck, gains, onDraw, onSeason }: CardGridProps) => (
  <div className={styles.groups}>
    {cardGroups.map((group) => (
      <section key={group.id} className={styles.group} data-group={group.id}>
        <h3 className={styles.groupTitle}>
          <span className={styles.longTitle}>{group.title}</span>
          <span className={styles.shortTitle} aria-hidden="true">
            {group.shortTitle}
          </span>
        </h3>
        <div className={styles.tiles}>
          {cardDefinitions
            .filter((card) => card.groupId === group.id)
            .map((card) =>
              card.id === "season_change" ? (
                <button
                  key={card.id}
                  type="button"
                  className={styles.seasonTile}
                  onClick={onSeason}
                >
                  <strong>{card.name}</strong>
                  <span>山札を48枚に戻す</span>
                </button>
              ) : (
                <CountTile
                  key={card.id}
                  name={card.name}
                  color={card.color}
                  remaining={deck[card.id]}
                  max={card.count}
                  emptyLabel="引いた"
                  onPress={() => onDraw(card.id)}
                  detail={<GainPill card={card} gains={gains} />}
                  hint={card.shortDescription.replace(/\s+/g, " ")}
                >
                  {card.tileName ?? card.name}
                </CountTile>
              ),
            )}
        </div>
      </section>
    ))}
  </div>
);
