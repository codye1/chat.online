import { useEffect, useState } from "react";
import clsx from "clsx";
import { ArrowDown } from "lucide-react";
import ui from "@styles/ui.module.scss";
import styles from "./ScrollToBottom.module.scss";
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
    <button
      type="button"
      onClick={onClick}
      aria-label="Go to latest message"
      tabIndex={isScrollToBottomVisible ? 0 : -1}
      className={clsx(ui.floating, ui.center, ui.soft, styles.scrollToBottom, {
        [styles.hidden]: !isScrollToBottomVisible,
      })}
    >
      {unreadCount > 0 && (
        <span className={clsx(ui.counter, styles.unreadCount)}>
          {unreadCount}
        </span>
      )}
      <ArrowDown size={22} aria-hidden />
    </button>
  );
};

export default ScrollToBottom;
