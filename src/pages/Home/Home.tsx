import styles from "./Home.module.scss";
import clsx from "clsx";
import Chat from "./components/Chat/Chat";
import ConversationsList from "./components/ConversationsList/ConversationsList";
import SocketConnection from "@components/SocketConnection/SocketConnection";
import { useAppSelector } from "@hooks/hooks";

const Home = () => {
  const isListOpen = useAppSelector(
    (state) => state.global.conversationsListOpen,
  );

  return (
    <main className={clsx(styles.home, isListOpen && styles.listOpen)}>
      <ConversationsList />
      <div className={styles.page}>
        <Chat />
      </div>
      <SocketConnection />
    </main>
  );
};

export default Home;
