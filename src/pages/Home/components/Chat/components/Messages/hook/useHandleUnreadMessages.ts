import type { Conversation, Message } from "@utils/types";
import { useCallback, useEffect, useMemo, useRef } from "react";
import useObserver from "@hooks/useObserver";
import markMessageAsRead from "@utils/socket/actions/messageActions/marckMessageAsRead";

const READ_RATIO = 0.8;

const useHandleUnreadMessages = ({
  conversation,
}: {
  conversation: Conversation;
}) => {
  const observedMessages = useRef<Set<string>>(new Set());
  useEffect(() => {
    observedMessages.current.clear();
  }, [conversation.id]);

  const handleRead = useCallback(
    (entry: IntersectionObserverEntry) => {
      // A message taller than the screen never shows 80% of itself.
      const fillsScreen =
        entry.intersectionRect.height >= window.innerHeight / 2;
      if (entry.intersectionRatio < READ_RATIO && !fillsScreen) return;

      const messageId = entry.target.id;
      if (observedMessages.current.has(messageId)) {
        return;
      }
      observedMessages.current.add(messageId);
      markMessageAsRead(conversation.id, messageId);
    },
    [conversation.id],
  );

  const { setRef } = useObserver(
    handleRead,
    useMemo(() => ({ threshold: [0.2, 0.4, 0.6, READ_RATIO] }), []),
  );

  const trackUnreadMessageRef = (
    node: Element | null | undefined,
    message: Message,
  ) => {
    if (
      node &&
      (conversation.lastReadId === null || message.id > conversation.lastReadId)
    ) {
      setRef(node);
    }
  };

  return { trackUnreadMessageRef };
};

export default useHandleUnreadMessages;
