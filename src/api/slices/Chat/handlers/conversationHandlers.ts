import {
  deleteConversationFromState,
  updateConversation,
  updateConversationsState,
  upsertConversation,
} from "@api/slices/helpers/ConversationsManage";
import {
  getMessagesState,
  refetchMessages,
} from "@api/slices/helpers/MessagesManage";
import { setConversation } from "@redux/global";
import type { RootState } from "@redux/store";
import store from "@redux/store";
import connectToConversation from "@utils/socket/actions/conversationActions/connectToConversation";
import type { Conversation, Message } from "@utils/types";
import { upsertMessages } from "./messageHandlers";

interface onLastSeenAtUpdateData {
  userId: string;
  lastSeenAt: string;
}

const onLastSeenAtUpdate = (data: onLastSeenAtUpdateData) => {
  const { userId, lastSeenAt } = data;

  const state = store.getState() as RootState;
  const conversationId = state.global.conversationId;
  if (!conversationId) return;

  updateConversation(conversationId, (conversation) => {
    if (
      conversation.type === "DIRECT" &&
      conversation.otherParticipant.id === userId
    ) {
      conversation.lastSeenAt = lastSeenAt;
      conversation.otherParticipant.lastSeenAt = lastSeenAt;
    }
  });
};

interface CreateOnUpdateConversationData {
  conversation: Conversation;
  recipientId: string;
}

const createOnUpdateConversation = (data: CreateOnUpdateConversationData) => {
  const { conversation, recipientId } = data;

  const { dispatch, getState } = store;
  const state = getState() as RootState;

  const globalRecipientId = state.global.recipientId;

  if (globalRecipientId == recipientId) {
    dispatch(setConversation({ conversationId: conversation.id }));
  }

  updateConversation(conversation.id, () => conversation);

  // Update conversations list cache
  updateConversationsState((draft) => {
    draft.byId[conversation.id] = conversation;
  });
};
interface CreateOnLastSeenAtUpdateData {
  conversation: Conversation;
  initiator: string;
  recipientId?: string;
  firstMessage?: Message;
  firstMessageTempId?: string;
}

const onNewConversation = (data: CreateOnLastSeenAtUpdateData) => {
  const { recipientId, initiator, firstMessage, firstMessageTempId } = data;
  // The server sends lastMessage without an id, so edits would not reach it.
  const conversation = firstMessage
    ? { ...data.conversation, lastMessage: firstMessage }
    : data.conversation;
  const { dispatch, getState } = store;
  const state = getState() as RootState;
  const selectedConversationId = state.global.conversationId;
  const isTempSelected = selectedConversationId?.startsWith("tempId");
  const tempRecipientId = selectedConversationId?.split(":")[1];
  const shouldReplaceTempConversation =
    !!isTempSelected &&
    (tempRecipientId === recipientId || tempRecipientId === initiator);
  const tempMessages =
    shouldReplaceTempConversation && selectedConversationId
      ? getMessagesState(selectedConversationId)
      : null;
  const migratedMessages =
    tempMessages?.items.map((message) => ({
      ...message,
      // The first message is saved: take its real id. The ones sent right
      // after it get theirs from "message:sent".
      ...(message.id === firstMessageTempId && {
        ...firstMessage,
        status: "SENT" as const,
      }),
      conversationId: conversation.id,
      sender: {
        ...message.sender,
        conversationId: conversation.id,
      },
    })) ?? [];

  connectToConversation([conversation.id]);
  updateConversationsState((draft) => {
    draft.byId[conversation.id] = conversation;
    const isListed = [draft.activeIds, draft.archivedIds].some(
      ({ pinned, unpinned }) =>
        pinned.includes(conversation.id) || unpinned.includes(conversation.id),
    );
    if (!isListed) draft.activeIds.unpinned.unshift(conversation.id);
  });
  upsertConversation(conversation);

  if (firstMessage) {
    // Just created, so these are all of its messages.
    upsertMessages(conversation.id, {
      items: migratedMessages.length ? migratedMessages : [firstMessage],
      hasMoreUp: false,
      hasMoreDown: false,
      fromUser: migratedMessages.length > 0,
    });
  } else if (getMessagesState(conversation.id)) {
    // Added again to a group: the messages loaded back then are out of date.
    refetchMessages(conversation.id);
  }
  // Otherwise the messages load when the conversation is opened. A group the
  // user was added to may already have a history.

  if (shouldReplaceTempConversation) {
    dispatch(setConversation({ conversationId: conversation.id }));
  }
};

const onDeleteConversation = (data: {
  conversationId: string;
  initiatorId?: string;
}) => {
  const { conversationId } = data;

  deleteConversationFromState({ conversationId });
};

const onUserRemovedFromConversation = (data: {
  conversationId: string;
  userId: string;
  participantsCount: number;
}) => {
  const { conversationId, userId, participantsCount } = data;
  const state = store.getState() as RootState;
  const user = state.auth.user;
  if (user.id === userId) {
    deleteConversationFromState({ conversationId });
  }
  updateConversation(conversationId, (prev) => {
    if (prev.type === "GROUP") {
      prev.participants = prev.participants.filter((p) => p.id !== userId);
      prev.participantsCount = participantsCount;
    }
  });
};

interface OnParticipantAddedToConversationData {
  conversationId: string;
  participantsCount: number;
}

const onParticipantAddedToConversation = (
  data: OnParticipantAddedToConversationData,
) => {
  const { conversationId, participantsCount } = data;
  updateConversation(conversationId, (prev) => {
    if (prev.type === "GROUP") {
      prev.participantsCount = participantsCount;
    }
  });
};

export {
  onLastSeenAtUpdate,
  createOnUpdateConversation,
  onNewConversation,
  onDeleteConversation,
  onUserRemovedFromConversation,
  onParticipantAddedToConversation,
};
