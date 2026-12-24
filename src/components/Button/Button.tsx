import type { ReactNode } from "react";
import styles from "./Button.module.scss";
import Spinner from "@components/Spinner/Spinner";
import clsx from "clsx";

interface IButton extends React.ComponentPropsWithRef<"button"> {
  children: ReactNode;
  isLoading?: boolean;
  variant?: "primary" | "quiet" | "danger";
}

const Button = ({
  children,
  type = "button",
  isLoading = false,
  disabled = false,
  variant = "primary",
  className,
  ...rest
}: IButton) => {
  return (
    <button
      {...rest}
      className={clsx(styles.btn, styles[variant], className, {
        [styles.loading]: isLoading,
      })}
      type={type}
      disabled={isLoading || disabled}
      aria-busy={isLoading || undefined}
    >
      {isLoading ? <Spinner /> : children}
    </button>
  );
};

export default Button;
