import { useCallback, type LiHTMLAttributes, type Ref } from "react";
import ui from "@styles/ui.module.scss";
import styles from "./FoldersListItem.module.scss";
import clsx from "clsx";
import { useSortable } from "@dnd-kit/react/sortable";
import ListItem from "@components/ListItem/ListItem";
import { Folder, type LucideIcon } from "lucide-react";

interface IFoldersListItemBase {
  activeFolder: string;
  folder: {
    id: string;
    title: string;
  };
  icon?: LucideIcon;
  onFolderClick: (folderId: string) => void;
  listItemProps?: LiHTMLAttributes<HTMLLIElement>;
  listItemRef?: Ref<HTMLLIElement>;
}

interface IFoldersListItemSortable extends IFoldersListItemBase {
  id: string;
  index: number;
  group: string;
}

const FoldersListItemBase = ({
  activeFolder,
  folder,
  icon: Icon = Folder,
  onFolderClick,
  listItemProps,
  listItemRef,
}: IFoldersListItemBase) => {
  const { className, ...restListItemProps } = listItemProps ?? {};
  return (
    <ListItem
      ref={listItemRef}
      title={folder.title}
      aria-pressed={activeFolder === folder.id}
      className={clsx(
        ui.railItem,
        styles.folder,
        { [styles.active]: activeFolder === folder.id },
        className,
      )}
      onClick={() => onFolderClick(folder.id)}
      {...restListItemProps}
    >
      <span className={clsx(ui.center, ui.wideOnly, styles.icon)}>
        <Icon size={22} strokeWidth={1.9} aria-hidden />
      </span>
      <span className={styles.title}>{folder.title}</span>
    </ListItem>
  );
};

const FoldersListItemSortable = ({
  id,
  index,
  group,
  ...props
}: IFoldersListItemSortable) => {
  const { ref, sourceRef, targetRef } = useSortable({ id, index, group });
  const setRefs = useCallback(
    (element: Element | null) => {
      ref(element);
      sourceRef(element);
      targetRef(element);
    },
    [ref, sourceRef, targetRef],
  );

  return (
    <FoldersListItemBase
      {...props}
      listItemRef={setRefs}
      listItemProps={props.listItemProps}
    />
  );
};

const FoldersListItem = Object.assign(FoldersListItemBase, {
  Sortable: FoldersListItemSortable,
});

export default FoldersListItem;
