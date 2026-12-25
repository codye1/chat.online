import clsx from "clsx";
import type { ReactNode } from "react";
import Avatar from "@components/Avatar/Avatar";
import ui from "@styles/ui.module.scss";
import styles from "../Header.module.scss";

interface IHeaderIdentity {
  title: string;
  avatarUrl: string | null;
  onClick: () => void;
  children: ReactNode;
}

const HeaderIdentity = ({
  title,
  avatarUrl,
  onClick,
  children,
}: IHeaderIdentity) => (
  <button
    type="button"
    className={clsx(ui.row, ui.grow, styles.identity)}
    onClick={onClick}
  >
    <Avatar avatarUrl={avatarUrl} name={title} size={42} />
    <span className={styles.text}>
      <strong className={ui.truncate}>{title}</strong>
      <span className={ui.caption}>{children}</span>
    </span>
  </button>
);

export default HeaderIdentity;
