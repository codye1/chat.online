import type { LucideIcon } from "lucide-react";
import styles from "./ViewDetail.module.scss";

interface IViewDetail {
  icon: LucideIcon;
  label: string;
  value: string;
}

const ViewDetail = ({ icon: Icon, label, value }: IViewDetail) => (
  <div className={styles.detail}>
    <Icon size={22} strokeWidth={1.75} aria-hidden />
    <dl>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </dl>
  </div>
);

export default ViewDetail;
