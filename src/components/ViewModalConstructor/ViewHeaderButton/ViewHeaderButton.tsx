import Button from "@components/Button/Button";
import type { LucideIcon } from "lucide-react";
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
    <Button
      variant={danger ? "softDanger" : "soft"}
      className={styles.headerButton}
      onClick={onClick}
    >
      <Icon size={22} aria-hidden />
      {title}
    </Button>
  );
};

export default ViewHeaderButton;
