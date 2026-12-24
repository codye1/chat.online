import type { LucideIcon } from "lucide-react";
import clsx from "clsx";
import styles from "./ViewHeaderButton.module.scss";

interface IViewHeaderButton {
  title: string;
  icon: LucideIcon;
  onClick: () => void;
  danger?: boolean;
}
const ViewHeaderButton = ({
  title,
  icon: Icon,
  onClick,
  danger,
}: IViewHeaderButton) => {
  return (
    <button
      type="button"
      className={clsx(styles.headerButton, danger && styles.danger)}
      onClick={onClick}
    >
      <Icon size={22} aria-hidden />
      {title}
    </button>
  );
};

export default ViewHeaderButton;
