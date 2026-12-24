import type { ReactNode } from "react";
import clsx from "clsx";
import ui from "@styles/ui.module.scss";
import styles from "./Modal.module.scss";

interface IModalSlot {
  children: ReactNode;
  className?: string;
}

export const ModalBody = ({ children, className }: IModalSlot) => (
  <div className={clsx(ui.stack, styles.body, className)}>{children}</div>
);

export const ModalActions = ({ children, className }: IModalSlot) => (
  <div className={clsx(ui.buttons, styles.actions, className)}>{children}</div>
);
