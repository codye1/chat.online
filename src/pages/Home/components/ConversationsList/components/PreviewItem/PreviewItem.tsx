import clsx from "clsx";
import ui from "@styles/ui.module.scss";
import styles from "./PreviewItem.module.scss";
import Avatar from "@components/Avatar/Avatar";
import {
  Children,
  isValidElement,
  useCallback,
  useState,
  type LiHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import ContextMenu, {
  ContextMenuSlot,
} from "@components/ContextMenu/ContextMenu";
import { BellOff, Pin, type LucideIcon } from "lucide-react";
import formatPreviewTime from "@utils/helpers/formatPreviewTime";
import ListItem from "@components/ListItem/ListItem";
import ListItemInfo from "@components/ListItem/ListItemInfo";
import { useSortable } from "@dnd-kit/react/sortable";

interface IPreviewItem extends LiHTMLAttributes<HTMLLIElement> {
  avatarUrl: string | null;
  avatarIcon?: LucideIcon;

  title: string;
  description: string;
  meta?: {
    lastMessageTime: string;
    unreadMessagesCount: number;
  };
  isPinned?: boolean;
  isMuted?: boolean;
  onClick?: () => void;
  onMouseDown?: () => void;
  isActive?: boolean;
  isArchived?: boolean;
  children?: ReactNode;
  listItemProps?: LiHTMLAttributes<HTMLLIElement>;
  listItemRef?: Ref<HTMLLIElement>;
}

const PreviewItemBase = ({
  avatarUrl,
  avatarIcon,
  title,
  description,
  meta,
  onClick,
  onMouseDown,
  isActive,
  isPinned,
  isMuted,
  children,
  listItemProps,
  listItemRef,
}: IPreviewItem) => {
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [contextMenuPosition, setContextMenuPosition] = useState({
    x: 0,
    y: 0,
  });

  return (
    <ListItem
      ref={listItemRef}
      className={clsx(styles.preview, { [styles.active]: isActive })}
      aria-current={isActive || undefined}
      onClick={onClick}
      onContextMenu={(el) => {
        const hasContextMenu = Children.toArray(children).some(
          (child) => isValidElement(child) && child.type === ContextMenuSlot,
        );
        if (!hasContextMenu) return;
        el.preventDefault();
        setShowContextMenu(true);
        setContextMenuPosition({ x: el.clientX, y: el.clientY });
      }}
      onMouseDown={onMouseDown}
      {...listItemProps}
    >
      <Avatar avatarUrl={avatarUrl} name={title} icon={avatarIcon} />
      <ListItemInfo title={title} subtitle={description} />
      {meta && (
        <div className={clsx(ui.caption, styles.meta)}>
          <time>
            {isMuted && <BellOff size={13} aria-label="Muted" />}
            {formatPreviewTime(meta.lastMessageTime)}
          </time>
          <div className={ui.buttons}>
            {isPinned && (
              <Pin
                size={16}
                aria-label="Pinned"
                className={styles.pinnedIcon}
              />
            )}
            {meta.unreadMessagesCount > 0 && (
              <span
                className={clsx(ui.counter, {
                  [styles.muted]: isMuted,
                })}
              >
                {meta.unreadMessagesCount}
              </span>
            )}
          </div>
        </div>
      )}
      {children &&
        Children.map(children, (child) => {
          if (
            isValidElement<{ children: ReactNode }>(child) &&
            child.type === ContextMenuSlot
          ) {
            if (showContextMenu) {
              return (
                <ContextMenu
                  isOpen={showContextMenu}
                  onClose={() => setShowContextMenu(false)}
                  position={contextMenuPosition}
                >
                  {child}
                </ContextMenu>
              );
            }
            return null;
          }
          return child;
        })}
    </ListItem>
  );
};

interface IPreviewItemSortable extends IPreviewItem {
  id: string;
  index: number;
  group?: string;
}

const PreviewItemSortable = ({
  id,
  index,
  group,
  ...props
}: IPreviewItemSortable) => {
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
    <PreviewItemBase
      {...props}
      listItemRef={setRefs}
      listItemProps={props.listItemProps}
    />
  );
};

const PreviewItem = Object.assign(PreviewItemBase, {
  Sortable: PreviewItemSortable,
});

export default PreviewItem;
