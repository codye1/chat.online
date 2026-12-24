import {
  type MouseEvent,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import styles from "./MenuItem.module.css";
import clsx from "clsx";
import { ChevronRight, type LucideIcon } from "lucide-react";

interface IMenuItem {
  onClick?: (el: MouseEvent<HTMLButtonElement>) => void;
  icon?: LucideIcon;
  label: string;
  subContent?: ReactNode;
  danger?: boolean;
  className?: string;
  children?: ReactNode;
}

const SCREEN_MARGIN = 8;

const MenuItem = ({
  onClick,
  icon: Icon,
  label,
  danger,
  subContent,
  className,
  children,
}: IMenuItem) => {
  const [isSubOpen, setIsSubOpen] = useState(false);
  const itemRef = useRef<HTMLLIElement>(null);
  const subRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!isSubOpen || !itemRef.current || !subRef.current) return;

    const itemRect = itemRef.current.getBoundingClientRect();
    const subRect = subRef.current.getBoundingClientRect();

    if (itemRect.right + subRect.width > window.innerWidth) {
      subRef.current.style.right = "100%";
    } else {
      subRef.current.style.left = "100%";
    }

    // Level with the item, moved up only as far as the screen needs.
    const lowestTop = window.innerHeight - subRect.height - SCREEN_MARGIN;
    const top = Math.max(SCREEN_MARGIN, Math.min(itemRect.top, lowestTop));
    subRef.current.style.top = `${top - itemRect.top}px`;
  }, [isSubOpen]);

  return (
    <li
      ref={itemRef}
      onMouseEnter={() => subContent && setIsSubOpen(true)}
      onMouseLeave={() => subContent && setIsSubOpen(false)}
      style={{ position: "relative" }}
      className={clsx(styles.item, danger && styles.danger, className)}
    >
      <button
        type="button"
        onClick={(e) => {
          // A submenu opens on hover; tap and Enter open it too.
          if (subContent && !onClick) {
            e.stopPropagation();
            setIsSubOpen(true);
            return;
          }
          onClick?.(e);
        }}
        aria-haspopup={subContent ? "menu" : undefined}
        aria-expanded={subContent ? isSubOpen : undefined}
      >
        {Icon && <Icon size={19} aria-hidden />}
        <span className={styles.label}>{label}</span>
        {subContent && <ChevronRight size={16} aria-hidden />}
        {children}
      </button>

      {isSubOpen && subContent && (
        <div
          ref={subRef}
          className={styles.sub}
          style={{ top: 0, position: "absolute" }}
        >
          {subContent}
        </div>
      )}
    </li>
  );
};

export default MenuItem;
