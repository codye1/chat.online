import ListItemInfo from "@components/ListItem/ListItemInfo";
import ListItem from "@components/ListItem/ListItem";
import { useAppDispatch, useAppSelector } from "@hooks/hooks";
import clsx from "clsx";
import ui from "@styles/ui.module.scss";
import styles from "./Toasts.module.scss";
import { createPortal } from "react-dom";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { removeToast, setConversation } from "@redux/global";
import Avatar from "@components/Avatar/Avatar";
import IconButton from "@components/IconButton/IconButton";

const icons = {
  success: CircleCheck,
  error: CircleAlert,
  info: Info,
};

const Toasts = () => {
  const toasts = useAppSelector((state) => state.global.toasts);
  const dispatch = useAppDispatch();

  const closeButton = (id: string) => (
    <IconButton
      icon={X}
      label="Dismiss"
      onClick={(e) => {
        e.stopPropagation();
        dispatch(removeToast({ id }));
      }}
    />
  );

  return createPortal(
    <ul className={styles.toasts} aria-live="polite">
      {toasts.map((toast) => {
        if (toast.type === "newMessage") {
          return (
            <ListItem
              key={toast.id}
              onClick={() => {
                dispatch(
                  setConversation({
                    conversationId: toast.newMessage.conversationId,
                  }),
                );
                dispatch(removeToast({ id: toast.id }));
              }}
              className={clsx(ui.floating, ui.notice, ui.fade)}
            >
              <Avatar
                avatarUrl={null}
                name={toast.newMessage.sender}
                size={36}
              />
              <ListItemInfo
                title={toast.newMessage.sender}
                subtitle={toast.newMessage.text}
              />
              {closeButton(toast.id)}
            </ListItem>
          );
        }

        const Icon = icons[toast.type];
        return (
          <ListItem
            key={toast.id}
            onClick={() => {
              dispatch(removeToast({ id: toast.id }));
            }}
            className={clsx(
              ui.floating,
              ui.notice,
              ui.fade,
              styles[toast.type],
            )}
          >
            <Icon size={22} aria-hidden />
            <div className={ui.grow}>{toast.message}</div>
            {closeButton(toast.id)}
          </ListItem>
        );
      })}
    </ul>,
    document.body,
  );
};

export default Toasts;
