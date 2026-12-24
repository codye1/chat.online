import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
import styles from "./VList.module.css";
import type { Message as MessageType } from "@utils/types";
import { useInView } from "react-intersection-observer";
import {
  useVirtualizer,
  Virtualizer,
  type VirtualItem,
} from "@tanstack/react-virtual";
import ScrollToBottom from "../ScrollToBottom/ScrollToBottom";
import checkIfNearBottom from "@utils/helpers/checkIfNearBottom";
import clsx from "clsx";

/** Where the reader left a list: the topmost message and its measured rows. */
export interface VListSnapshot {
  offset: number;
  topItemId: string;
  offsetInItem: number;
  measurements: VirtualItem[];
}

/** One instance shows one list. Give it a key per list. */
interface IVList {
  items: MessageType[];
  anchor?: string;
  itemsFetching: boolean;
  unseenItemsCount: number;
  hasMoreUp: boolean;
  hasMoreDown: boolean;
  attachToBottom: boolean;
  listId: string;
  snapshot?: VListSnapshot;
  onLeave: (listId: string, snapshot: VListSnapshot) => void;
  listStyles: string;
  topSentinel?: ReactNode;
  bottomSentinel?: ReactNode;
  onBottomReached: () => void;
  onTopReached: () => void;
  onJumpToLatest?: () => void;
  renderItem: (
    item: VirtualItem,
    items: MessageType[],
    virtualizer: Virtualizer<HTMLDivElement, Element>,
  ) => React.ReactNode;
}

const VList = ({
  items,
  itemsFetching,
  listId,
  snapshot,
  onLeave,
  hasMoreUp,
  hasMoreDown,
  attachToBottom,
  anchor,
  unseenItemsCount,
  bottomSentinel,
  topSentinel,
  renderItem,
  onBottomReached,
  onTopReached,
  onJumpToLatest,
  listStyles,
}: IVList) => {
  // Set once the reader scrolls, sends or comes back: the anchor no longer applies.
  const hasOwnPositionRef = useRef(false);
  const isJumpingToLatestRef = useRef(false);
  const vlistRef = useRef<HTMLDivElement | null>(null);
  const prevIdRef = useRef("");
  const joinedItemIdRef = useRef("");
  const prependScrollRef = useRef<number | null>(null);
  const prevLastIdRef = useRef(items.at(-1)?.id);
  const isAtBottomRef = useRef(false);
  const lastScrollTopRef = useRef(0);

  const beforeInView = useInView({
    root: vlistRef.current,
    rootMargin: "300px 0px 0px 0px",
  });
  const afterInView = useInView({
    root: vlistRef.current,
    rootMargin: "0px 0px 300px 0px",
  });

  const virtualizer = useVirtualizer({
    count: items?.length || 0,
    getScrollElement: () => vlistRef.current,
    estimateSize: () => 60,
    overscan: 10,
    initialMeasurementsCache: snapshot?.measurements,
    initialOffset: snapshot?.offset,
    getItemKey: useCallback(
      (index: number) => items?.[index]?.id || index,
      [items],
    ),
  });

  // Rows above the view must not push it. The former first row counts as one:
  // it gives its day label to the page loaded above it.
  virtualizer.shouldAdjustScrollPositionOnItemSizeChange = (item, delta) => {
    const isJoined = item.key === joinedItemIdRef.current && delta < 0;
    if (isJoined) joinedItemIdRef.current = "";

    const scrollTop = prependScrollRef.current ?? vlistRef.current?.scrollTop;
    const shouldAdjust = isJoined || item.start < (scrollTop ?? 0);
    if (shouldAdjust && prependScrollRef.current !== null) {
      prependScrollRef.current += delta;
    }
    return shouldAdjust;
  };

  // Keep the last message in view when the input below grows or shrinks.
  useEffect(() => {
    const list = vlistRef.current;
    if (!list) return;
    const observer = new ResizeObserver(() => {
      if (isAtBottomRef.current) list.scrollTop = list.scrollHeight;
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  // Return to the place the reader left, and remember it on the way out.
  useLayoutEffect(() => {
    if (snapshot) {
      const index = items.findIndex((item) => item.id === snapshot.topItemId);
      const start = virtualizer.getOffsetForIndex(index, "start")?.[0];
      if (index !== -1 && start !== undefined) {
        virtualizer.scrollToOffset(start + snapshot.offsetInItem);
        hasOwnPositionRef.current = true;
      }
    }

    return () => {
      const offset = virtualizer.scrollOffset ?? 0;
      const topItem = virtualizer.getVirtualItemForOffset(offset);
      if (!topItem) return;
      onLeave(listId, {
        offset,
        topItemId: String(topItem.key),
        offsetInItem: offset - topItem.start,
        measurements: virtualizer.measurementsCache,
      });
    };
    // Only on mount and unmount: the list has a key per conversation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrollToBottom = useCallback(() => {
    if (!vlistRef.current || !items.length) return;

    if (hasMoreDown && onJumpToLatest) {
      // Trigger callback to load latest messages
      isJumpingToLatestRef.current = true;
      onJumpToLatest();
    } else {
      // Scroll to the last item in the current buffer
      virtualizer.scrollToIndex(items.length - 1, {
        align: "end",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    }
  }, [items, virtualizer, hasMoreDown, onJumpToLatest]);

  useEffect(() => {
    if (beforeInView.inView && hasMoreUp && !itemsFetching) {
      onTopReached();
    }
  }, [beforeInView.inView, hasMoreUp, itemsFetching, onTopReached]);
  useEffect(() => {
    if (afterInView.inView && hasMoreDown && !itemsFetching) {
      onBottomReached();
    }
  }, [afterInView.inView, hasMoreDown, items, itemsFetching, onBottomReached]);

  // Adjust scroll position when new messages are loaded
  // it's important to have it out of effect
  if (items.length > 0) {
    const firstId = items[0].id;
    const prevFirstId = prevIdRef.current;
    if (firstId < prevFirstId) {
      const prevFirstIndex = items.findIndex((item) => item.id === prevFirstId);
      virtualizer.getTotalSize(); // brings measurementsCache up to date
      const addedSize = virtualizer.measurementsCache[prevFirstIndex]?.start;
      if (addedSize && virtualizer.scrollOffset !== null) {
        const newOffset = virtualizer.scrollOffset + addedSize;
        virtualizer.scrollOffset = newOffset;
        virtualizer.calculateRange();
        prependScrollRef.current = newOffset;
        joinedItemIdRef.current = prevFirstId;
      }
    }
    prevIdRef.current = firstId;
  }

  // The list is tall enough for the new offset only after the commit.
  useLayoutEffect(() => {
    if (prependScrollRef.current === null) return;
    vlistRef.current?.scrollTo({ top: prependScrollRef.current });
    prependScrollRef.current = null;
  }, [items]);

  useEffect(() => {
    const lastId = items.at(-1)?.id;
    const hasNewLastMessage =
      lastId !== prevLastIdRef.current &&
      items.at(-2)?.id === prevLastIdRef.current;
    const hasSameLastMessage = lastId === prevLastIdRef.current;
    prevLastIdRef.current = lastId;

    if (isJumpingToLatestRef.current && !hasMoreDown) {
      isJumpingToLatestRef.current = false;
      hasOwnPositionRef.current = true;
      virtualizer.scrollToIndex(items.length - 1, { align: "end" });
      return;
    }

    // Stay at the bottom when a message is sent, arrives or changes height,
    // but not when a page of unread messages is added below.
    if (
      isAtBottomRef.current &&
      (attachToBottom || hasNewLastMessage || hasSameLastMessage)
    ) {
      hasOwnPositionRef.current = true;
      virtualizer.scrollToIndex(items.length - 1, {
        align: "end",
      });
      return;
    }

    // A list that fits has no scroll events, and its end is always in view.
    const list = vlistRef.current;
    if (list && list.scrollHeight <= list.clientHeight) {
      isAtBottomRef.current = true;
    }

    if (anchor && !hasOwnPositionRef.current) {
      requestAnimationFrame(() => {
        const anchorIndex = items.findIndex((msg) => msg.id === anchor);
        if (anchorIndex !== -1) {
          virtualizer.scrollToIndex(anchorIndex, {
            align: "start",
            behavior: "auto",
          });
        }
      });
    }
  }, [items]);

  // Detect user scroll to prevent attaching to anchor
  const handleUserInteraction = () => {
    hasOwnPositionRef.current = true;
  };

  // Growing content does not move the reader, so only scrolling up unpins.
  const handleScroll = () => {
    const list = vlistRef.current;
    if (!list) return;
    if (checkIfNearBottom(list)) isAtBottomRef.current = true;
    else if (list.scrollTop < lastScrollTopRef.current)
      isAtBottomRef.current = false;
    lastScrollTopRef.current = list.scrollTop;
  };

  return (
    <>
      <div
        ref={vlistRef}
        className={clsx(styles.vlist, listStyles)}
        onScroll={handleScroll}
        onKeyDown={handleUserInteraction}
        onWheel={handleUserInteraction}
        onTouchMove={handleUserInteraction}
        onPointerDown={handleUserInteraction}
      >
        {hasMoreUp && (
          <div
            ref={beforeInView.ref}
            style={{
              width: "100%",
            }}
          >
            {topSentinel}
          </div>
        )}

        <div>
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            {virtualizer
              .getVirtualItems()
              .map((virtualRow) => renderItem(virtualRow, items, virtualizer))}
          </div>
        </div>

        {hasMoreDown && (
          <div
            ref={afterInView.ref}
            style={{
              width: "100%",
            }}
          >
            {bottomSentinel}
          </div>
        )}
      </div>
      <ScrollToBottom
        component={vlistRef.current}
        unreadCount={unseenItemsCount}
        hasMoreDown={hasMoreDown}
        onClick={scrollToBottom}
      />
    </>
  );
};

export default VList;
