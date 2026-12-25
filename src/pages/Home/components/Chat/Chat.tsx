import clsx from "clsx";
import ui from "@styles/ui.module.scss";
import styles from "./Chat.module.scss";
import InputWrapper from "./components/InputWrapper/InputWrapper";
import { useGetConversationQuery } from "@api/slices/Chat/chatSlice";
import { useAppDispatch, useAppSelector } from "@hooks/hooks";
import Header from "./components/Header/Header";
import Messages, { type MessagesPage } from "./components/Messages/Messages";
import type { VListSnapshot } from "./components/VList/VList";
import { useEffect, useState } from "react";
import socket from "@utils/socket/socket";
import type { Conversation } from "@utils/types";
import Spinner from "@components/Spinner/Spinner";
import Button from "@components/Button/Button";
import { setConversation } from "@redux/global";

const Chat = () => {
  // Kept here because Messages unmounts whenever no conversation is open.
  const [pages, setPages] = useState<Record<string, MessagesPage>>({});
  const [snapshots] = useState(() => new Map<string, VListSnapshot>());
  const conversationId = useAppSelector((state) => state.global.conversationId);
  const recipientId = useAppSelector((state) => state.global.recipientId);
  const dispatch = useAppDispatch();
  const { data, isLoading, error } = useGetConversationQuery(
    { recipientId, conversationId },
    { skip: !conversationId && !recipientId },
  );

  // A conversation the user is added to again starts from its first page.
  useEffect(() => {
    const forgetPlace = ({ conversation }: { conversation: Conversation }) => {
      snapshots.delete(conversation.id);
      setPages(({ [conversation.id]: _, ...others }) => others);
    };
    socket.on("conversation:new", forgetPlace);
    return () => {
      socket.off("conversation:new", forgetPlace);
    };
  }, [snapshots]);

  if (!conversationId && !recipientId) {
    return (
      <div className={clsx(ui.center, styles.chat, styles.noConversation)}>
        <p className={ui.note}>Select a chat to start messaging</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={clsx(ui.center, styles.chat, styles.noConversation)}>
        <Spinner size={32} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={clsx(ui.center, styles.chat, styles.noConversation)}>
        <p className={ui.note}>
          This chat did not load. Check your connection, then open it from the
          list again.
        </p>
        <Button
          onClick={() => dispatch(setConversation({ conversationId: null }))}
        >
          Back to chats
        </Button>
      </div>
    );
  }

  return (
    <section className={styles.chat}>
      <Header conversation={data} />
      {conversationId && (
        <Messages
          conversation={data}
          pages={pages}
          setPages={setPages}
          snapshots={snapshots}
        />
      )}
      <InputWrapper />
    </section>
  );
};

export default Chat;
