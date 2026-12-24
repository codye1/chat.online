import ErrorsList from "@components/ErrorsList/ErrorsList";
import styles from "./Input.module.scss";
import type { ChangeEvent } from "react";
import clsx from "clsx";
import { type KeyboardEvent } from "react";

interface IInput {
  label: string;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  placeholder?: string;
  type: "text" | "password" | "email";
  trackValue?: {
    value: string;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  };
  isLoading?: boolean;
  errors?: string[];
  name: string;
  autoComplete?: string;
  className?: string;
  onFocusChange?: (isFocused: boolean) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
}

const Input = ({
  label,
  hideLabel,
  type,
  trackValue,
  name,
  placeholder,
  errors,
  isLoading,
  autoComplete,
  className,
  onFocusChange,
  onKeyDown,
}: IInput) => {
  return (
    <div className={clsx(styles.field, className)}>
      {!hideLabel && <label htmlFor={name}>{label}</label>}
      <input
        className={styles.input}
        type={type}
        value={trackValue?.value}
        onChange={trackValue?.onChange}
        name={name}
        id={name}
        aria-label={hideLabel ? label : undefined}
        aria-invalid={errors ? true : undefined}
        placeholder={placeholder}
        disabled={isLoading}
        autoComplete={autoComplete}
        onFocus={() => onFocusChange?.(true)}
        onBlur={() => onFocusChange?.(false)}
        onKeyDown={onKeyDown}
      />
      {errors && <ErrorsList errors={errors} />}
    </div>
  );
};

export default Input;
