import clsx from "clsx";
import Avatar from "@components/Avatar/Avatar";
import Modal from "@components/Modal/Modal";
import ViewHeader from "@components/ViewModalConstructor/ViewHeader/ViewHeader";
import { useAppDispatch, useAppSelector } from "@hooks/hooks";
import { closeModal, pushModal, setConversation } from "@redux/global";
import type { GroupConversation } from "@utils/types";
import ui from "@styles/ui.module.scss";
import styles from "./GroupInfo.module.scss";
import ViewBody from "@components/ViewModalConstructor/ViewBody/ViewBody";
import ListItem from "@components/ListItem/ListItem";
import ListItemInfo from "@components/ListItem/ListItemInfo";
import getOnlineStatus from "@utils/helpers/getOnlineStatus";
import {
  useGetConversationParticipantsMutation,
  useGetConversationQuery,
} from "@api/slices/Chat/chatSlice";
import { updateConversation } from "@api/slices/helpers/ConversationsManage";
import InfiniteScrolling from "@components/InfiniteScrolling/InfiniteScrolling";
import { useState } from "react";
import useGetConversationActions from "@hooks/useGetConversationActions";
import ViewHeaderButton from "@components/ViewModalConstructor/ViewHeaderButton/ViewHeaderButton";
import {
  Bell,
  BellOff,
  LogOut,
  MessageCircle,
  Trash2,
  UserPlus,
} from "lucide-react";
import Button from "@components/Button/Button";
import getDisplayName from "@utils/helpers/getDisplayName";

interface IGroupInfo {
  initialConversation: GroupConversation;
}

const GroupInfo = ({ initialConversation }: IGroupInfo) => {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user.id);
  const [canLoadMoreParticipants, setCanLoadMoreParticipants] = useState(true);
  const [getConversationParticipants] =
    useGetConversationParticipantsMutation();
  const { data } = useGetConversationQuery({
    recipientId: null,
    conversationId: initialConversation.id,
  });

  const conversation = data?.type === "GROUP" ? data : initialConversation;

  const isUserOwner = conversation.ownerId === userId;

  const {
    toggleMute,
    handleDeleteConversation,
    handleLeaveConversation,
    handleRemoveParticipant,
  } = useGetConversationActions({
    conversation,
  });

  return (
    <Modal onClickOutside={() => dispatch(closeModal())} closeButton>
      <ViewHeader>
        <Avatar
          avatarUrl={conversation.avatarUrl}
          name={conversation.title}
          size={104}
        />
        <div>
          <h2>{conversation.title}</h2>
          <p className={ui.caption}>
            {conversation.participantsCount} participants
          </p>
        </div>
        <div className={ui.buttons}>
          <ViewHeaderButton
            title="Message"
            icon={MessageCircle}
            onClick={() => {
              dispatch(closeModal());
              dispatch(setConversation({ conversationId: conversation.id }));
            }}
          />
          <ViewHeaderButton
            title={conversation.isMuted ? "Unmute" : "Mute"}
            icon={conversation.isMuted ? Bell : BellOff}
            onClick={toggleMute}
          />

          {isUserOwner ? (
            <ViewHeaderButton
              danger
              title="Delete"
              icon={Trash2}
              onClick={handleDeleteConversation}
            />
          ) : (
            <ViewHeaderButton
              danger
              title="Leave"
              icon={LogOut}
              onClick={handleLeaveConversation}
            />
          )}
        </div>
      </ViewHeader>
      <ViewBody className={styles.body}>
        <section>
          <span className={clsx(ui.row, styles.participantsHeader)}>
            <h3 className={ui.grow}>Participants</h3>

            <Button
              variant="quiet"
              onClick={() =>
                dispatch(
                  pushModal({
                    type: "addParticipants",
                    conversation: conversation,
                    usersInConversation: conversation.participants.map((p) => ({
                      ...p,
                      type: "user",
                    })),
                  }),
                )
              }
            >
              <UserPlus size={19} aria-hidden />
              Add people
            </Button>
          </span>
          <InfiniteScrolling
            listId={`groupInfo-${conversation.id}-participants`}
            onBottomReached={async () => {
              setCanLoadMoreParticipants(false);

              const { data } = await getConversationParticipants({
                conversationId: conversation.id,
                cursor:
                  conversation.participants[
                    conversation.participants.length - 1
                  ].id,
                take: 10,
              });

              if (data) {
                updateConversation(conversation.id, (prev) => {
                  if (prev.type === "GROUP") {
                    prev.participants = [
                      ...prev.participants,
                      ...data.participants,
                    ];
                  }
                });
                setCanLoadMoreParticipants(data.hasMore);
                return;
              }
              setCanLoadMoreParticipants(false);
            }}
            hasMore={canLoadMoreParticipants}
            className={styles.participantsList}
            items={conversation.participants}
            renderItem={(participant) => (
              <ListItem
                key={participant.id}
                className={styles.participantItem}
                onClick={() => {
                  dispatch(
                    pushModal({ type: "otherUser", userPreview: participant }),
                  );
                }}
              >
                <Avatar
                  avatarUrl={participant.avatarUrl}
                  name={getDisplayName(participant)}
                  size={40}
                />
                <ListItemInfo
                  title={participant.nickname}
                  subtitle={getOnlineStatus(participant.lastSeenAt)}
                />

                {participant.role === "OWNER" && (
                  <span className={ui.caption}>Owner</span>
                )}

                {isUserOwner && participant.id !== userId && (
                  <Button
                    variant="softDanger"
                    size="small"
                    className={styles.removeButton}
                    onClick={async (e) => {
                      e.stopPropagation();

                      if (conversation.participantsCount == 2) {
                        dispatch(
                          pushModal({
                            type: "warning",
                            title: "Remove the last person",
                            message:
                              "Removing the last person also deletes the group.",
                            canGoBack: true,
                            onContinue: async () => {
                              // Close first: a failure opens its own dialog.
                              dispatch(closeModal());
                              await handleRemoveParticipant(participant);
                            },
                          }),
                        );
                        return;
                      }
                      handleRemoveParticipant(participant);
                    }}
                  >
                    Remove
                  </Button>
                )}
              </ListItem>
            )}
          />
        </section>
      </ViewBody>
    </Modal>
  );
};

export default GroupInfo;
export type { IGroupInfo };
