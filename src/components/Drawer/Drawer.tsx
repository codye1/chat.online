import { createPortal } from "react-dom";
import ui from "@styles/ui.module.scss";
import styles from "./Drawer.module.scss";
import { useEffect, type ReactNode } from "react";
import clsx from "clsx";

interface IDrawer {
  onClickOutside?: () => void;
  children?: ReactNode;
}
const Drawer = ({ onClickOutside, children }: IDrawer) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClickOutside?.();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClickOutside]);

  return createPortal(
    <div
      className={clsx(ui.scrim, ui.fade, styles.drawer)}
      onClick={onClickOutside}
    >
      <div
        className={styles.drawerContent}
        onClick={(ev) => ev.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
};

export default Drawer;
