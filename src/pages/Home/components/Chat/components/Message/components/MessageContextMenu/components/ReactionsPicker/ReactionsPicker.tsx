import clsx from "clsx";
import addReaction from "@utils/socket/actions/reactionActions/addReaction";
import ui from "@styles/ui.module.scss";
import styles from "./ReactionsPicker.module.scss";

const reactions = ["👍", "❤️", "😂", "😮"];

interface IReactionsPicker {
  messageId: string;
  setIsContextMenuOpen: (isOpen: boolean) => void;
  conversationId: string;
}

const ReactionsPicker = ({
  messageId,
  setIsContextMenuOpen,
  conversationId,
}: IReactionsPicker) => {
  return (
    <ul className={clsx(ui.floating, styles.list)}>
      {reactions.map((reaction) => (
        <li key={reaction}>
          <button
            type="button"
            aria-label={`React with ${reaction}`}
            className={styles.reactionButton}
            onClick={() => {
              addReaction({
                messageId,
                content: reaction,
                conversationId: conversationId,
              });
              setIsContextMenuOpen(false);
            }}
          >
            {reaction}
          </button>
        </li>
      ))}
    </ul>
  );
};

export default ReactionsPicker;
