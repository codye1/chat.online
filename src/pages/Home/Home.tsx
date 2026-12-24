import ui from "@styles/ui.module.scss";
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
    <main className={styles.home}>
      <ConversationsList />
      <div className={clsx(ui.grow, isListOpen && ui.wideOnly)}>
        <Chat />
      </div>
      <SocketConnection />
    </main>
  );
};

export default Home;
