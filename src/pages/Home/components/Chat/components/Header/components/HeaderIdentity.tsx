import type { ReactNode } from "react";
import Avatar from "@components/Avatar/Avatar";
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
  <button type="button" className={styles.identity} onClick={onClick}>
    <Avatar avatarUrl={avatarUrl} name={title} size={42} />
    <span className={styles.text}>
      <strong>{title}</strong>
      <span className={styles.status}>{children}</span>
    </span>
  </button>
);

export default HeaderIdentity;
