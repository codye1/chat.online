import {
  getConversation,
  updateConversation,
  updateConversationsState,
} from "@api/slices/helpers/ConversationsManage";
import { getMessages } from "@api/slices/helpers/MessagesManage";
import store from "@redux/store";
import socket from "@utils/socket/socket";

// i use @id @default(cuid()) so message ids are strings and sortable
const emitMessageReadDebounced = (() => {
  const timeouts: Record<string, number | undefined> = {};
  const maxIds: Record<string, string> = {};

  return (conversationId: string, lastReadMessageId: string) => {
    if (!maxIds[conversationId] || lastReadMessageId > maxIds[conversationId]) {
      maxIds[conversationId] = lastReadMessageId;
    }

    if (timeouts[conversationId]) {
      clearTimeout(timeouts[conversationId]);
    }

    timeouts[conversationId] = window.setTimeout(() => {
      const maxId = maxIds[conversationId];
      socket.emit("message:read", { conversationId, lastReadMessageId: maxId });

      delete maxIds[conversationId];
      delete timeouts[conversationId];
    }, 500);
  };
})();

const markMessageAsRead = (
  conversationId: string,
  lastReadMessageId: string,
) => {
  const previousId = getConversation(conversationId)?.lastReadId;
  if (previousId && lastReadMessageId <= previousId) return;

  emitMessageReadDebounced(conversationId, lastReadMessageId);

  // Everything above is read too, even if it was scrolled past too fast to see.
  const userId = store.getState().auth.user.id;
  const readCount = (getMessages(conversationId) ?? []).filter(
    ({ id, sender }) =>
      sender.id !== userId &&
      id <= lastReadMessageId &&
      (!previousId || id > previousId),
  ).length;

  updateConversationsState((draft) => {
    const convo = draft.byId[conversationId];
    if (convo) {
      convo.unreadMessages = Math.max(0, convo.unreadMessages - readCount);
    }
  });

  updateConversation(conversationId, (conversation) => {
    if (conversation) {
      conversation.unreadMessages = Math.max(
        0,
        conversation.unreadMessages - readCount,
      );
      conversation.lastReadId = lastReadMessageId;
    }
  });
};

export default markMessageAsRead;
