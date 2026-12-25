import clsx from "clsx";
import { useAppSelector } from "@hooks/hooks";
import { useCallback, type Dispatch, type SetStateAction } from "react";
import { useGetMessagesQuery } from "@api/slices/Chat/chatSlice";
import type { Conversation, Message as MessageType } from "@utils/types";
import useHandleUnreadMessages from "./hook/useHandleUnreadMessages";
import Button from "@components/Button/Button";
import VList, { type VListSnapshot } from "../VList/VList";
import resetUnreadMessagesCount from "@utils/helpers/resetUnreadMessagesCount";
import ui from "@styles/ui.module.scss";
import styles from "./Messages.module.scss";
import MessageSkeleton from "../Message/MessageSkeleton";
import Message from "../Message/Message";
import formatDay, { isSameDay } from "@utils/helpers/formatDay";

const skeletonItems = Array.from({ length: 20 }, () => ({
  alignRight: Math.random() > 0.5,
  height: Math.random() * 30 + 30,
  width: Math.random() * 150 + 40,
}));

export interface MessagesPage {
  cursor?: string;
  direction?: "UP" | "DOWN";
  jumpToLatest?: boolean;
}

const GROUP_GAP = 5 * 60 * 1000;

// Consecutive messages from one person read as one block.
const isSameBlock = (a?: MessageType, b?: MessageType) => {
  if (!a || !b || a.sender.id !== b.sender.id) return false;
  const first = new Date(a.createdAt);
  const second = new Date(b.createdAt);
  return (
    isSameDay(first, second) &&
    Math.abs(second.getTime() - first.getTime()) < GROUP_GAP
  );
};

interface IMessages {
  conversation: Conversation;
  /** The last page requested in each conversation. */
  pages: Record<string, MessagesPage>;
  setPages: Dispatch<SetStateAction<Record<string, MessagesPage>>>;
  /** Where the reader left each conversation. */
  snapshots: Map<string, VListSnapshot>;
}

const Messages = ({ conversation, pages, setPages, snapshots }: IMessages) => {
  const user = useAppSelector((state) => state.auth.user);
  const currentPage = pages[conversation.id] || {};
  // currentData, not data: data still holds the previous chat while a new one loads.
  const {
    currentData: data,
    isFetching,
    isError,
    refetch,
  } = useGetMessagesQuery({
    conversationId: conversation.id,
    ...currentPage,
  });

  const loadMessages = (page: MessagesPage) =>
    setPages((prev) => ({ ...prev, [conversation.id]: page }));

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
      <div className={clsx(ui.floating, ui.stack, ui.center, styles.error)}>
        <p>Messages did not load.</p>
        <Button variant="quiet" onClick={refetch}>
          Try again
        </Button>
      </div>
    );
  }
  return (
    <div className={styles.container}>
      {isError && (
        <div
          className={clsx(ui.floating, ui.notice, styles.pageError)}
          role="alert"
        >
          <span>Some messages did not load.</span>
          <Button variant="quiet" size="small" onClick={refetch}>
            Try again
          </Button>
        </div>
      )}
      {data?.items.length === 0 && !isFetching && (
        <p className={clsx(ui.note, styles.empty)}>
          No messages yet. Write the first one.
        </p>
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
            if (currentPage.jumpToLatest) refetch();
            else loadMessages({ jumpToLatest: true });
          }}
          renderItem={(item, itemsBuffer, virtualizer) => {
            const message = itemsBuffer[item.index];
            const previous = itemsBuffer[item.index - 1];
            const next = itemsBuffer[item.index + 1];
            const startsDay =
              !previous ||
              !isSameDay(
                new Date(previous.createdAt),
                new Date(message.createdAt),
              );
            const isRead = conversation.lastReadIdByParticipants
              ? message.id <= conversation.lastReadIdByParticipants
              : false;

            return (
              <Message
                key={message.id}
                data-index={item.index}
                message={message}
                startsBlock={!isSameBlock(previous, message)}
                endsBlock={!isSameBlock(message, next)}
                dayLabel={startsDay ? formatDay(message.createdAt) : undefined}
                isInGroup={conversation.type === "GROUP"}
                style={{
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
      {(!data || (isFetching && !pages[conversation.id])) && (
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
