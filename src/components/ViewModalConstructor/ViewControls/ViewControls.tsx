import { ArrowLeft, Pencil, X } from "lucide-react";
import clsx from "clsx";
import IconButton from "@components/IconButton/IconButton";
import ui from "@styles/ui.module.scss";
import styles from "./ViewControls.module.scss";

interface IViewControls {
  title?: string;
  onClose?: () => void;
  onEdit?: () => void;
  onBack?: () => void;
}

const ViewControls = ({ title, onClose, onEdit, onBack }: IViewControls) => (
  <div className={clsx(styles.controls, !title && styles.floating)}>
    {onBack && <IconButton icon={ArrowLeft} label="Back" onClick={onBack} />}
    {title && <h2 className={clsx(ui.grow, styles.title)}>{title}</h2>}
    <span className={styles.end}>
      {onEdit && (
        <IconButton icon={Pencil} label="Edit profile" onClick={onEdit} />
      )}
      {onClose && <IconButton icon={X} label="Close" onClick={onClose} />}
    </span>
  </div>
);

export default ViewControls;
