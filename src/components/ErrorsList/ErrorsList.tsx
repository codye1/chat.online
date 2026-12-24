import styles from "./ErrorsList.module.scss";
import { CircleAlert } from "lucide-react";

interface IErrorsList {
  errors: string[] | string;
}

const ErrorsList = ({ errors }: IErrorsList) => {
  const errorList = Array.isArray(errors) ? errors : [errors];
  return (
    <ul className={styles.errorsList} role="alert">
      {errorList.map((error, index) => (
        <li key={index + error}>
          <CircleAlert size={16} className={styles.errorIcon} aria-hidden />
          {error}
        </li>
      ))}
    </ul>
  );
};

export default ErrorsList;
