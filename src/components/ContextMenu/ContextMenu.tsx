import { createPortal } from "react-dom";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import ui from "@styles/ui.module.scss";
import styles from "./ContextMenu.module.scss";
import clsx from "clsx";

interface IContextMenu {
  isOpen: boolean;
  onClose: () => void;
  position: { x: number; y: number };
  className?: string;
  children?: ReactNode;
}

const OFFSET = 4;

const ContextMenu = ({
  isOpen,
  onClose,
  position,
  className,
  children,
}: IContextMenu) => {
  const menuRef = useRef<HTMLUListElement>(null);
  const previousFocusRef = useRef<Element | null>(null);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!isOpen || !menuRef.current) return;
    const documentRect = document.documentElement.getBoundingClientRect();

    // Not getBoundingClientRect: the opening animation scales the menu.
    const menu = {
      width: menuRef.current.offsetWidth,
      height: menuRef.current.offsetHeight,
    };

    let top = position.y + OFFSET;
    let left = position.x + OFFSET;
    const lostPlaceRight =
      documentRect.width - position.x > menu.width + OFFSET;
    const lostPlaceBottom =
      documentRect.height - position.y > menu.height + OFFSET;

    if (!lostPlaceBottom) {
      top = position.y - menu.height - OFFSET;
    }

    if (!lostPlaceRight) {
      left = position.x - menu.width - OFFSET;
    }

    top = Math.max(
      OFFSET,
      Math.min(top, window.innerHeight - menu.height - OFFSET),
    );

    left = Math.max(
      OFFSET,
      Math.min(left, window.innerWidth - menu.width - OFFSET),
    );

    setCoords({ top, left });
  }, [isOpen, position]);

  // The menu takes focus, so Escape closes it and Tab goes to its items.
  useEffect(() => {
    if (!isOpen) return;
    if (!menuRef.current?.contains(document.activeElement)) {
      previousFocusRef.current = document.activeElement;
    }
    menuRef.current?.focus({ preventScroll: true });

    return () => {
      const previous = previousFocusRef.current;
      if (
        document.activeElement === document.body &&
        previous instanceof HTMLElement
      ) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleMouseDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [isOpen, onClose]);

  const handleKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === "Escape") {
      onClose();
      return;
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <menu
      ref={menuRef}
      role="menu"
      tabIndex={-1}
      className={clsx(ui.pop, styles.contextMenu, className)}
      style={{ top: coords.top, left: coords.left }}
      onKeyDown={handleKeyDown}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      {children}
    </menu>,
    document.body,
  );
};

const Slot = ({ children }: { children: ReactNode }) => {
  return <>{children}</>;
};

ContextMenu.Slot = Slot;

export default ContextMenu;
export { Slot as ContextMenuSlot };
export type { IContextMenu };
