import styles from "./InputWithLabel.module.scss";
import clsx from "clsx";
import ErrorsList from "@components/ErrorsList/ErrorsList";

interface InputWithLabelProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  defaultValue?: string;
  errors?: string[] | string;
  className?: string;
}

const InputWithLabel = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  errors,
  className,
}: InputWithLabelProps) => (
  <div className={clsx(styles.field, className)}>
    <label htmlFor={name}>{label}</label>
    <input
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      aria-invalid={errors ? true : undefined}
    />
    {errors && <ErrorsList errors={errors} />}
  </div>
);

export default InputWithLabel;
