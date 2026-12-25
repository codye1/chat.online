import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";
import ui from "@styles/ui.module.scss";
import styles from "./Popover.module.scss";
import clsx from "clsx";

export type PopoverPlacement = "top" | "bottom" | "left" | "right";

interface IPopover {
  anchorRef: React.RefObject<HTMLElement | null>;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  placement?: PopoverPlacement;
  className?: string;
}

const OFFSET = 8;

const Popover = ({
  anchorRef,
  isOpen,
  onClose,
  children,
  placement = "bottom",
  className,
}: IPopover) => {
  const popoverRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!isOpen || !anchorRef.current || !popoverRef.current) return;

    const anchor = anchorRef.current.getBoundingClientRect();
    const popover = popoverRef.current.getBoundingClientRect();

    let top = 0;
    let left = 0;

    switch (placement) {
      case "bottom":
        top = anchor.bottom + OFFSET;
        left = anchor.left + anchor.width / 2 - popover.width / 2;
        break;
      case "top":
        top = anchor.top - popover.height - OFFSET;
        left = anchor.left + anchor.width / 2 - popover.width / 2;
        break;
      case "left":
        top = anchor.top + anchor.height / 2 - popover.height / 2;
        left = anchor.left - popover.width - OFFSET;
        break;
      case "right":
        top = anchor.top + anchor.height / 2 - popover.height / 2;
        left = anchor.right + OFFSET;
        break;
    }

    top = Math.max(
      OFFSET,
      Math.min(top, window.innerHeight - popover.height - OFFSET),
    );
    left = Math.max(
      OFFSET,
      Math.min(left, window.innerWidth - popover.width - OFFSET),
    );

    setCoords({ top, left });
  }, [isOpen, placement, anchorRef]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose, anchorRef]);

  // The popover sits at the end of the page, so Tab is led in and out of it.
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const anchor = anchorRef.current;
      const isInside = popoverRef.current?.contains(document.activeElement);
      const isOnAnchor = !!anchor && document.activeElement === anchor;

      if (e.key === "Escape") {
        if (isInside) anchor?.focus();
        onClose();
      }
      if (e.key !== "Tab") return;

      if (isOnAnchor && !e.shiftKey) {
        // A file input lies inside its button and is the one that reacts.
        const popover = popoverRef.current;
        const first =
          popover?.querySelector("input") ?? popover?.querySelector("button");
        if (!first) return;
        e.preventDefault();
        first.focus();
      } else if (isOnAnchor) {
        onClose();
      }
    };

    const handleFocusIn = (e: FocusEvent) => {
      const from = e.relatedTarget as Node | null;
      const to = e.target as Node;
      if (
        from &&
        popoverRef.current?.contains(from) &&
        !popoverRef.current.contains(to) &&
        !anchorRef.current?.contains(to)
      ) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("focusin", handleFocusIn);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", handleFocusIn);
    };
  }, [isOpen, onClose, anchorRef]);

  if (!isOpen) return null;

  return createPortal(
    <div
      ref={popoverRef}
      role="dialog"
      className={clsx(ui.pop, styles.popover, className)}
      style={{ top: coords.top, left: coords.left }}
    >
      {children}
    </div>,
    document.body,
  );
};

export default Popover;
