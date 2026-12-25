import type { LucideIcon } from "lucide-react";
import ui from "@styles/ui.module.scss";
import styles from "./ViewDetail.module.scss";

interface IViewDetail {
  icon: LucideIcon;
  label: string;
  value: string;
}

const ViewDetail = ({ icon: Icon, label, value }: IViewDetail) => (
  <div className={ui.panelRow}>
    <Icon size={22} strokeWidth={1.75} aria-hidden />
    <dl className={styles.detail}>
      <dt className={ui.caption}>{label}</dt>
      <dd>{value}</dd>
    </dl>
  </div>
);

export default ViewDetail;
