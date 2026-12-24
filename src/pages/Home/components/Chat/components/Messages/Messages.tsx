import { useAppSelector } from "@hooks/hooks";
import { useCallback, useState } from "react";
import { useGetMessagesQuery } from "@api/slices/Chat/chatSlice";
import type { Conversation } from "@utils/types";
import useHandleUnreadMessages from "./hook/useHandleUnreadMessages";
import Button from "@components/Button/Button";
import VList, { type VListSnapshot } from "../VList/VList";
import resetUnreadMessagesCount from "@utils/helpers/resetUnreadMessagesCount";
import styles from "./Messages.module.css";
import MessageSkeleton from "../Message/MessageSkeleton";
import Message from "../Message/Message";

const skeletonItems = Array.from({ length: 20 }, () => ({
  alignRight: Math.random() > 0.5,
  height: Math.random() * 30 + 30,
  width: Math.random() * 150 + 40,
}));

interface MessagesPage {
  cursor?: string;
  direction?: "UP" | "DOWN";
  jumpToLatest?: boolean;
}

const Messages = ({ conversation }: { conversation: Conversation }) => {
  const user = useAppSelector((state) => state.auth.user);
  const [queryParams, setQueryParams] = useState<Record<string, MessagesPage>>(
    {},
  );
  const currentQueryParams = queryParams[conversation.id] || {};
  // currentData, not data: data still holds the previous chat while a new one loads.
  const {
    currentData: data,
    isFetching,
    isError,
    refetch,
  } = useGetMessagesQuery({
    conversationId: conversation.id,
    ...currentQueryParams,
  });

  const loadMessages = (page: MessagesPage) =>
    setQueryParams((prev) => ({ ...prev, [conversation.id]: page }));

  const [snapshots] = useState(() => new Map<string, VListSnapshot>());
  const saveSnapshot = useCallback(
    (listId: string, snapshot: VListSnapshot) => {
      snapshots.set(listId, snapshot);
    },
    [snapshots],
  );

  const { trackUnreadMessageRef } = useHandleUnreadMessages({
    conversation,
  });

  if (isError && !data) {
    return (
      <div className={styles.error}>
        <p>Error loading messages.</p>
        <Button onClick={refetch}>Try again</Button>
      </div>
    );
  }
  return (
    <div className={styles.container}>
      {isError && (
        <div className={styles.pageError} role="alert">
          <p>Some messages did not load.</p>
          <Button onClick={refetch}>Try again</Button>
        </div>
      )}
      {data && (
        <VList
          key={conversation.id}
          items={data.items}
          itemsFetching={isFetching}
          listId={conversation.id}
          snapshot={snapshots.get(conversation.id)}
          onLeave={saveSnapshot}
          hasMoreUp={data.hasMoreUp && !isError}
          hasMoreDown={data.hasMoreDown && !isError}
          attachToBottom={!!data?.fromUser}
          anchor={data?.anchor}
          unseenItemsCount={conversation.unreadMessages}
          listStyles={styles.messages}
          onTopReached={() =>
            loadMessages({ cursor: data.items[0]?.id, direction: "UP" })
          }
          onBottomReached={() =>
            loadMessages({ cursor: data.items.at(-1)?.id, direction: "DOWN" })
          }
          onJumpToLatest={() => {
            resetUnreadMessagesCount(conversation.id);
            // The same arguments would not start a request on their own.
            if (currentQueryParams.jumpToLatest) refetch();
            else loadMessages({ jumpToLatest: true });
          }}
          renderItem={(item, itemsBuffer, virtualizer) => {
            const message = itemsBuffer[item.index];
            const isRead = conversation.lastReadIdByParticipants
              ? message.id <= conversation.lastReadIdByParticipants
              : false;

            return (
              <Message
                key={message.id}
                data-index={item.index}
                message={message}
                isInGroup={conversation.type === "GROUP"}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  transform: `translateY(${item.start}px)`,
                }}
                read={isRead}
                isSentByCurrentUser={message.sender.id === user.id}
                ref={(el) => {
                  if (
                    message.status !== "SENDING" &&
                    message.sender.id !== user.id
                  ) {
                    trackUnreadMessageRef(el, message);
                  }
                  virtualizer.measureElement(el);
                }}
              />
            );
          }}
        />
      )}
      {(!data || (isFetching && !queryParams[conversation.id])) && (
        <div className={styles.overlay}>
          {skeletonItems.map((item, index) => (
            <MessageSkeleton
              key={index}
              alignRight={item.alignRight}
              height={item.height}
              width={item.width}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Messages;
