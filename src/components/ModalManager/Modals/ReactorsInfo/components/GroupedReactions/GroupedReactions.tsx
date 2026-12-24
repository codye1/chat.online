import clsx from "clsx";
import styles from "./GroupedReactions.module.scss";
import type { GroupedReactions as GroupedReactionsType } from "@utils/types";
import { useRef } from "react";
import type { WheelEvent } from "react";

interface IGroupedReactions {
  groupedReactions: GroupedReactionsType;
  selectedTab: string;
  onTabClick: (tab: string) => void;
  allReactionsCount: number;
}

const GroupedReactions = ({
  groupedReactions,
  onTabClick,
  selectedTab,
  allReactionsCount,
}: IGroupedReactions) => {
  const listRef = useRef<HTMLUListElement>(null);

  const handleWheel = (e: WheelEvent<HTMLUListElement>) => {
    if (listRef.current) {
      listRef.current.scrollLeft += e.deltaY;
    }
  };

  return (
    <ul ref={listRef} className={styles.reactionsList} onWheel={handleWheel}>
      {[
        ["all", "All", allReactionsCount] as const,
        ...Object.entries(groupedReactions).map(
          ([key, group]) => [key, key, group.count] as const,
        ),
      ].map(([tab, label, count]) => (
        <li key={tab}>
          <button
            type="button"
            className={clsx(styles.reaction, {
              [styles.selected]: selectedTab === tab,
            })}
            aria-pressed={selectedTab === tab}
            onClick={() => onTabClick(tab)}
          >
            {label} <span>{count}</span>
          </button>
        </li>
      ))}
    </ul>
  );
};

export default GroupedReactions;
