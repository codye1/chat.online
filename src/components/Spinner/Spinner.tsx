import { LoaderCircle } from "lucide-react";
import styles from "./Spinner.module.scss";

const Spinner = ({ size = 20 }: { size?: number }) => (
  <LoaderCircle
    size={size}
    strokeWidth={2.5}
    className={styles.spinner}
    aria-label="Loading"
  />
);

export default Spinner;
