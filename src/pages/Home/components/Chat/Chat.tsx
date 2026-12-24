import styles from "./Chat.module.css";
import InputWrapper from "./components/InputWrapper/InputWrapper";
import { useGetConversationQuery } from "@api/slices/Chat/chatSlice";
import { useAppSelector } from "@hooks/hooks";
import Header from "./components/Header/Header";
import Messages, { type MessagesPage } from "./components/Messages/Messages";
import type { VListSnapshot } from "./components/VList/VList";
import { useState } from "react";

const Chat = () => {
  // Kept here because Messages unmounts whenever no conversation is open.
  const [pages, setPages] = useState<Record<string, MessagesPage>>({});
  const [snapshots] = useState(() => new Map<string, VListSnapshot>());
  const conversationId = useAppSelector((state) => state.global.conversationId);
  const recipientId = useAppSelector((state) => state.global.recipientId);
  const { data, isLoading, error } = useGetConversationQuery(
    { recipientId, conversationId },
    { skip: !conversationId && !recipientId },
  );

  if (!conversationId && !recipientId) {
    return (
      <div className={styles.noConversation}>No conversation selected.</div>
    );
  }

  if (isLoading) {
    return <div className={styles.noConversation}>Loading conversation...</div>;
  }

  if (error || !data) {
    return (
      <div className={styles.noConversation}>
        Error loading conversation. Please try again.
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
