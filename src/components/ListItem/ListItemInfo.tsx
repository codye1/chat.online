import clsx from "clsx";
import ui from "@styles/ui.module.scss";
import styles from "./ListItem.module.scss";

interface IListItemInfo {
  title: string;
  subtitle: string;
}

const ListItemInfo = ({ title, subtitle }: IListItemInfo) => {
  return (
    <div className={clsx(ui.grow, styles.info)}>
      <h3 className={ui.truncate}>{title}</h3>
      <p className={ui.truncate}>{subtitle}</p>
    </div>
  );
};

export default ListItemInfo;
