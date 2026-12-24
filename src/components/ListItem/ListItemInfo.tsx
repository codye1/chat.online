import styles from "./ListItem.module.css";

interface IListItemInfo {
  title: string;
  subtitle: string;
}

const ListItemInfo = ({ title, subtitle }: IListItemInfo) => {
  return (
    <div className={styles.info}>
      <h3>{title}</h3>
      <p>{subtitle}</p>
    </div>
  );
};

export default ListItemInfo;
