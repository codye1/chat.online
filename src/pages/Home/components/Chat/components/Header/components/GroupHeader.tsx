import type { GroupConversation } from "@utils/types";
import styles from "../Header.module.scss";
import { useAppDispatch } from "@hooks/hooks";
import { openModal } from "@redux/global";
import HeaderIdentity from "./HeaderIdentity";

interface IGroupHeader {
  conversation: GroupConversation;
}

const GroupHeader = ({ conversation }: IGroupHeader) => {
  const dispatch = useAppDispatch();
  const activity = conversation.activeUsers?.[0];

  return (
    <HeaderIdentity
      title={conversation.title}
      avatarUrl={conversation.avatarUrl}
      onClick={() => {
        dispatch(
          openModal({ type: "groupInfo", initialConversation: conversation }),
        );
      }}
    >
      {activity ? (
        <span className={styles.activity}>
          {activity.nickname} is {activity.reason}…
        </span>
      ) : (
        `${conversation.participantsCount} participants`
      )}
    </HeaderIdentity>
  );
};

export default GroupHeader;
export type { IGroupHeader };
