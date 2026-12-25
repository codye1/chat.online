import type { ReactNode } from "react";
import clsx from "clsx";
import ui from "@styles/ui.module.scss";
import styles from "./Modal.module.scss";

interface IModalSlot {
  children: ReactNode;
}

export const ModalBody = ({ children }: IModalSlot) => (
  <div className={clsx(ui.stack, styles.body)}>{children}</div>
);

export const ModalActions = ({ children }: IModalSlot) => (
  <div className={clsx(ui.buttons, styles.actions)}>{children}</div>
);
