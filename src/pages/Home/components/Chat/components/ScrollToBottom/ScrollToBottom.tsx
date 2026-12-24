import { useEffect, useState } from "react";
import clsx from "clsx";
import chevron from "@assets/chevron.svg";
import styles from "./ScrollToBottom.module.css";
import checkIfNearBottom from "@utils/helpers/checkIfNearBottom";

interface IScrollToBottom {
  component: HTMLDivElement | null;
  unreadCount: number;
  /** Newer messages exist that are not loaded yet. */
  hasMoreDown: boolean;
  onClick: () => void;
}

const ScrollToBottom = ({
  component,
  unreadCount,
  hasMoreDown,
  onClick,
}: IScrollToBottom) => {
  const [isScrollToBottomVisible, setScrollToBottomVisible] = useState(false);

  useEffect(() => {
    if (!component) return;
    const updateVisibility = () => {
      setScrollToBottomVisible(
        hasMoreDown ||
          !checkIfNearBottom(component, 100) ||
          (unreadCount > 0 && !checkIfNearBottom(component, 10)),
      );
    };

    updateVisibility();

    component.addEventListener("scroll", updateVisibility);
    // Messages added below make the list longer without a scroll event.
    const observer = new ResizeObserver(updateVisibility);
    observer.observe(component);
    Array.from(component.children).forEach((child) => observer.observe(child));

    return () => {
      component.removeEventListener("scroll", updateVisibility);
      observer.disconnect();
    };
  }, [component, unreadCount, hasMoreDown]);

  return (
    <div
      onClick={onClick}
      className={clsx(styles.scrollToBottom, {
        [styles.show]: isScrollToBottomVisible,
      })}
    >
      {unreadCount > 0 && (
        <span className={styles.unreadCount}>{unreadCount}</span>
      )}
      <img src={chevron} alt="Scroll to bottom" />
    </div>
  );
};

export default ScrollToBottom;
