import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import { X } from "lucide-react";
import IconButton from "@components/IconButton/IconButton";
import ui from "@styles/ui.module.scss";
import styles from "./InputHeader.module.scss";

interface IInputHeader {
  label: string;
  description: string;
  icon: LucideIcon;
  onCancel: () => void;
}

const InputHeader = ({
  label,
  description,
  icon: Icon,
  onCancel,
}: IInputHeader) => {
  return (
    <div className={clsx(ui.row, styles.header)}>
      {/*TODO: On click scroll to selected message */}
      <Icon size={20} aria-hidden />
      <div className={clsx(ui.quote, ui.grow, styles.preview)}>
        <strong>{label}</strong>
        <span>{description}</span>
      </div>
      <IconButton icon={X} label="Cancel" onClick={onCancel} />
    </div>
  );
};

export default InputHeader;
