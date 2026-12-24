import type { ReactNode } from "react";
import ui from "@styles/ui.module.scss";
import styles from "./Button.module.scss";
import Spinner from "@components/Spinner/Spinner";
import clsx from "clsx";

interface IButton extends React.ComponentPropsWithRef<"button"> {
  children: ReactNode;
  isLoading?: boolean;
  variant?: "primary" | "quiet" | "soft" | "danger" | "softDanger";
  size?: "small";
}

const Button = ({
  children,
  type = "button",
  isLoading = false,
  disabled = false,
  variant = "primary",
  size,
  className,
  ...rest
}: IButton) => {
  return (
    <button
      {...rest}
      className={clsx(
        styles.btn,
        variant === "primary" ? ui.accent : styles[variant],
        size && styles[size],
        isLoading && styles.loading,
        className,
      )}
      type={type}
      disabled={isLoading || disabled}
      aria-busy={isLoading || undefined}
    >
      {isLoading ? <Spinner /> : children}
    </button>
  );
};

export default Button;
