import ListItem from "@components/ListItem/ListItem";
import { useAppDispatch, useAppSelector } from "@hooks/hooks";
import clsx from "clsx";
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
              className={styles.toast}
            >
              <Avatar
                avatarUrl={null}
                name={toast.newMessage.sender}
                size={36}
              />
              <div className={styles.message}>
                <strong>{toast.newMessage.sender}</strong>
                <span>{toast.newMessage.text}</span>
              </div>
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
            className={clsx(styles.toast, styles[toast.type])}
          >
            <Icon size={22} aria-hidden />
            <div className={styles.message}>{toast.message}</div>
            {closeButton(toast.id)}
          </ListItem>
        );
      })}
    </ul>,
    document.body,
  );
};

export default Toasts;
