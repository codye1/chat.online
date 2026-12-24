import clsx from "clsx";
import type { Conversation } from "@utils/types";
import ui from "@styles/ui.module.scss";
import styles from "./Header.module.scss";
import DirectHeader from "./components/DirectHeader";
import GroupHeader from "./components/GroupHeader";
import IconButton from "@components/IconButton/IconButton";
import { ArrowLeft } from "lucide-react";
import { useAppDispatch } from "@hooks/hooks";
import { toggleConversationsList } from "@redux/global";

interface IHeader {
  conversation: Conversation;
}

const Header = ({ conversation }: IHeader) => {
  const dispatch = useAppDispatch();

  return (
    <header className={clsx(ui.bar, styles.header)}>
      <IconButton
        icon={ArrowLeft}
        label="Back to chats"
        className={styles.backButton}
        onClick={() => dispatch(toggleConversationsList())}
      />
      {conversation.type === "DIRECT" ? (
        <DirectHeader conversation={conversation} />
      ) : (
        <GroupHeader conversation={conversation} />
      )}
    </header>
  );
};

export default Header;
