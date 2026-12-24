import clsx from "clsx";
import styles from "./Message.module.css";
import { Check, CheckCheck, CircleAlert, Clock3 } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import Reactions from "./components/Reactions/Reactions";
import type { MessageMedia, Message as MessageType } from "@utils/types";
import MediaContainer from "./components/MediaContainer/MediaContainer";
import getDisplayName from "@utils/helpers/getDisplayName";
import getAvatarColors from "@utils/helpers/getAvatarColors";
import ContextMenu from "@components/ContextMenu/ContextMenu";
import MessageContextMenu from "./components/MessageContextMenu/MessageContextMenu";
import Avatar from "@components/Avatar/Avatar";
import { useAppDispatch } from "@hooks/hooks";
import { openModal } from "@redux/global";

export interface IMessage {
  message: MessageType;
  isSentByCurrentUser: boolean;
  isInGroup: boolean;
  read: boolean;
  /** First / last of consecutive messages from the same person. */
  startsBlock: boolean;
  endsBlock: boolean;
  dayLabel?: string;
  ref: (node: Element | null | undefined) => void;
  "data-index": number;
  style?: CSSProperties;
  onDoubleClick?: () => void;
}

// Each person keeps the colour of their avatar in names and quotes.
const personColor = (name: string) => {
  const [onDark, onLight] = getAvatarColors(name);
  return { "--person": `light-dark(${onLight}, ${onDark})` } as CSSProperties;
};

const Message = ({
  message,
  isSentByCurrentUser,
  isInGroup,
  read,
  startsBlock,
  endsBlock,
  dayLabel,
  ref,
  "data-index": dataIndex,
  style,
  onDoubleClick,
}: IMessage) => {
  const popoverAnchorRef = useRef<HTMLDivElement | null>(null);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [mediaForContextMenu, setMediaForContextMenu] =
    useState<MessageMedia>();
  const dispatch = useAppDispatch();
  const openSender = () => {
    dispatch(openModal({ type: "otherUser", userPreview: message.sender }));
  };

  const isFromOtherInGroup = !isSentByCurrentUser && isInGroup;

  return (
    <>
      <div
        id={message.id}
        className={clsx(styles.messageWrapper, {
          [styles.startsBlock]: startsBlock,
        })}
        ref={ref}
        data-index={dataIndex}
        style={style}
      >
        {dayLabel && (
          <p className={styles.day}>
            <span>{dayLabel}</span>
          </p>
        )}
        <div
          className={clsx(styles.row, {
            [styles.sentByCurrentUser]: isSentByCurrentUser,
            [styles.withMedia]: message.media && message.media.length > 0,
          })}
        >
          {isFromOtherInGroup && (
            <div className={styles.avatarSlot}>
              {endsBlock && (
                <button
                  type="button"
                  className={styles.avatarButton}
                  aria-label={`View ${getDisplayName(message.sender)}`}
                  onClick={openSender}
                >
                  <Avatar
                    avatarUrl={message.sender.avatarUrl}
                    name={getDisplayName(message.sender)}
                    size={32}
                  />
                </button>
              )}
            </div>
          )}
          <div
            ref={popoverAnchorRef}
            onDoubleClick={onDoubleClick}
            onContextMenu={(e) => {
              e.preventDefault();
              setMousePosition({ x: e.clientX, y: e.clientY });
              setShowContextMenu(true);
            }}
            className={clsx(styles.message, {
              [styles.endsBlock]: endsBlock,
              [styles.withMedia]: message.media && message.media.length > 0,
            })}
          >
            {isFromOtherInGroup && startsBlock && (
              <button
                type="button"
                className={styles.authorName}
                style={personColor(getDisplayName(message.sender))}
                onClick={openSender}
              >
                {getDisplayName(message.sender)}
              </button>
            )}
            {/*TODO: make scroll on click (with better messageList)*/}
            {message.replyTo && (
              <div
                className={styles.reply}
                style={personColor(getDisplayName(message.replyTo.sender))}
              >
                <strong>{getDisplayName(message.replyTo.sender)}</strong>
                <span>{message.replyTo.text}</span>
              </div>
            )}
            {message.media && message.media.length > 0 && (
              <MediaContainer
                mediaItems={message.media}
                onMediaItemContextMenu={(e, media) => {
                  e.preventDefault();
                  setMousePosition({ x: e.clientX, y: e.clientY });
                  setShowContextMenu(true);
                  setMediaForContextMenu(media);
                }}
              />
            )}

            <div className={styles.textContainer}>
              {message.text}
              <span className={styles.metaContainer}>
                <time>
                  {new Date(message.createdAt).toLocaleString(undefined, {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </time>
                {isSentByCurrentUser && message.status === "SENDING" && (
                  <Clock3 size={14} aria-label="Sending" />
                )}
                {isSentByCurrentUser &&
                  message.status === "SENT" &&
                  (read ? (
                    <CheckCheck size={16} aria-label="Read" />
                  ) : (
                    <Check size={16} aria-label="Sent" />
                  ))}
                {isSentByCurrentUser && message.status === "FAILED" && (
                  <span className={styles.failed}>
                    <CircleAlert size={15} aria-hidden />
                    Not sent
                  </span>
                )}
              </span>
            </div>
            <Reactions
              reactions={message.reactions}
              messageId={message.id}
              conversationId={message.conversationId}
            />
          </div>
        </div>
      </div>
      {showContextMenu && message.status === "SENT" && (
        <ContextMenu
          isOpen={showContextMenu}
          onClose={() => {
            setShowContextMenu(false);
            setMediaForContextMenu(undefined);
          }}
          position={mousePosition}
        >
          <MessageContextMenu
            message={{ ...message, sentByCurrentUser: isSentByCurrentUser }}
            mediaForContextMenu={mediaForContextMenu}
            setMediaForContextMenu={setMediaForContextMenu}
          />
        </ContextMenu>
      )}
    </>
  );
};

export default Message;
