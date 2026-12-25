import clsx from "clsx";
import ui from "@styles/ui.module.scss";
import styles from "./GroupedReactions.module.scss";
import Button from "@components/Button/Button";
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
    <ul
      ref={listRef}
      className={clsx(ui.buttons, styles.reactionsList)}
      onWheel={handleWheel}
    >
      {[
        ["all", "All", allReactionsCount] as const,
        ...Object.entries(groupedReactions).map(
          ([key, group]) => [key, key, group.count] as const,
        ),
      ].map(([tab, label, count]) => (
        <li key={tab}>
          <Button
            size="small"
            variant={selectedTab === tab ? "primary" : "soft"}
            aria-pressed={selectedTab === tab}
            onClick={() => onTabClick(tab)}
          >
            {label} <span>{count}</span>
          </Button>
        </li>
      ))}
    </ul>
  );
};

export default GroupedReactions;
