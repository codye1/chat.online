import type { LucideIcon } from "lucide-react";
import styles from "./IconButton.module.scss";
import clsx from "clsx";

interface IIconButton extends Omit<
  React.ComponentPropsWithRef<"button">,
  "children"
> {
  icon: LucideIcon;
  label: string;
}

const IconButton = ({ icon: Icon, label, className, ...rest }: IIconButton) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    {...rest}
    className={clsx(styles.iconButton, className)}
  >
    <Icon size={22} strokeWidth={1.9} aria-hidden />
  </button>
);

export default IconButton;
