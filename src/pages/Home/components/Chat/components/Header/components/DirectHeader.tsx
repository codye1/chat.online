import clsx from "clsx";
import socket from "@utils/socket/socket";
import type { DirectConversation } from "@utils/types";
import { useEffect } from "react";
import styles from "../Header.module.scss";
import getOnlineStatus from "@utils/helpers/getOnlineStatus";
import { useAppDispatch } from "@hooks/hooks";
import { openModal } from "@redux/global";
import HeaderIdentity from "./HeaderIdentity";

interface IDirectHeader {
  conversation: DirectConversation;
}

const DirectHeader = ({ conversation }: IDirectHeader) => {
  useEffect(() => {
    socket.emit("subscribe:lastSeenAt", conversation.otherParticipant.id);
    return () => {
      socket.emit("unsubscribe:lastSeenAt", conversation.otherParticipant.id);
    };
  }, [conversation.otherParticipant.id]);
  const dispatch = useAppDispatch();

  const activity = conversation.activeUsers?.[0];
  const status = getOnlineStatus(conversation.otherParticipant.lastSeenAt);

  return (
    <HeaderIdentity
      title={conversation.title}
      avatarUrl={conversation.avatarUrl}
      onClick={() =>
        dispatch(
          openModal({
            type: "otherUser",
            userPreview: conversation.otherParticipant,
          }),
        )
      }
    >
      {activity ? (
        <span className={styles.activity}>{activity.reason}…</span>
      ) : (
        <span className={clsx(status === "online" && styles.activity)}>
          {status}
        </span>
      )}
    </HeaderIdentity>
  );
};

export default DirectHeader;
