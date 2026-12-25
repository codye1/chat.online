import type { KeyboardEvent, LiHTMLAttributes } from "react";
import { forwardRef } from "react";
import styles from "./ListItem.module.scss";
import clsx from "clsx";

const ListItem = forwardRef<HTMLLIElement, LiHTMLAttributes<HTMLLIElement>>(
  ({ children, className, onClick, ...props }, ref) => {
    const handleKeyDown = (e: KeyboardEvent<HTMLLIElement>) => {
      if (e.key === "Enter" && e.target === e.currentTarget) {
        e.currentTarget.click();
      }
    };

    return (
      <li
        ref={ref}
        role={onClick ? "button" : undefined}
        tabIndex={onClick ? 0 : undefined}
        onKeyDown={onClick ? handleKeyDown : undefined}
        onClick={onClick}
        {...props}
        className={clsx(styles.item, className)}
      >
        {children}
      </li>
    );
  },
);

export default ListItem;
