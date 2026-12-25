import type { CSSProperties, ReactNode } from "react";
import ui from "@styles/ui.module.scss";
import styles from "./Avatar.module.scss";
import clsx from "clsx";
import { Check, User, type LucideIcon } from "lucide-react";
import getAvatarColors from "@utils/helpers/getAvatarColors";

interface IAvatar {
  avatarUrl: string | null;
  /** Used for initials when there is no picture. */
  name?: string;
  /** Shown instead of a picture or initials. */
  icon?: LucideIcon;
  size?: number;
  children?: ReactNode;
  className?: string;
  selected?: boolean;
  selectedColor?: string;
}

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? "")
    .join("")
    .toUpperCase();

const Avatar = ({
  avatarUrl,
  name = "",
  icon: Icon,
  size = 48,
  children,
  className,
  selected,
  selectedColor,
}: IAvatar) => {
  const initials = getInitials(name);

  return (
    <div
      className={clsx(ui.center, styles.avatar, className, {
        [styles.selected]: selected,
        [styles.plain]: Icon,
      })}
      style={
        {
          "--size": `${size}px`,
          "--color": getAvatarColors(name)[1],
          "--selected-color": selectedColor,
        } as CSSProperties
      }
    >
      {Icon ? (
        <Icon size={size * 0.45} strokeWidth={2} aria-hidden />
      ) : avatarUrl ? (
        <img src={avatarUrl} alt="" className={styles.image} />
      ) : initials ? (
        <span aria-hidden>{initials}</span>
      ) : (
        <User size={size * 0.5} aria-hidden />
      )}
      {selected && (
        <span className={clsx(ui.center, styles.badge)}>
          <Check size={14} strokeWidth={3} aria-label="Selected" />
        </span>
      )}
      {children}
    </div>
  );
};

export default Avatar;
