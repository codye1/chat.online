import clsx from "clsx";
import styles from "./Message.module.css";
import Check from "@assets/check.svg";
import { useRef, useState, type CSSProperties } from "react";
import Reactions from "./components/Reactions/Reactions";
import type { MessageMedia, Message as MessageType } from "@utils/types";
import MediaContainer from "./components/MediaContainer/MediaContainer";
import getDisplayName from "@utils/helpers/getDisplayName";
import ContextMenu from "@components/ContextMenu/ContextMenu";
import MessageContextMenu from "./components/MessageContextMenu/MessageContextMenu";
import Avatar from "@components/Avatar/Avatar";
import { useAppDispatch } from "@hooks/hooks";
import { openModal } from "@redux/global";
import errorIcon from "@assets/error.svg";

export interface IMessage {
  message: MessageType;
  isSentByCurrentUser: boolean;
  isInGroup: boolean;
  read: boolean;
  ref: (node: Element | null | undefined) => void;
  "data-index": number;
  style?: CSSProperties;
  onDoubleClick?: () => void;
}

const Message = ({
  message,
  isSentByCurrentUser,
  isInGroup,
  read,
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
  return (
    <>
      <div
        id={message.id}
        className={styles.messageWrapper}
        ref={ref}
        data-index={dataIndex}
        style={style}
      >
        {!isSentByCurrentUser && isInGroup && (
          <div
            className={styles.avatarWrapper}
            onClick={() => {
              dispatch(
                openModal({ type: "otherUser", userPreview: message.sender }),
              );
            }}
          >
            <Avatar
              avatarUrl={message.sender.avatarUrl}
              width={30}
              height={30}
              className={styles.avatar}
            />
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
            [styles.sentByCurrentUser]: isSentByCurrentUser,
            [styles.withMedia]: message.media && message.media.length > 0,
          })}
        >
          {isInGroup && !isSentByCurrentUser && (
            <h3
              className={styles.authorName}
              onClick={() => {
                dispatch(
                  openModal({ type: "otherUser", userPreview: message.sender }),
                );
              }}
            >
              {getDisplayName(message.sender)}
            </h3>
          )}
          {/*TODO: make scroll on click (with better messageList)*/}
          {message.replyTo && (
            <div className={styles.rplyContainer}>
              <p className={styles.rplyAuthor}>
                {getDisplayName(message.replyTo.sender)}
              </p>
              <span className={styles.rplyText}>{message.replyTo.text}</span>
            </div>
          )}
          {message.media && (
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
            <div className={styles.metaContainer}>
              <span className={styles.createdAt}>
                {new Date(message.createdAt).toLocaleString(undefined, {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              {isSentByCurrentUser && message.status === "SENT" && (
                <img
                  className={clsx(styles.check, { [styles.read]: read })}
                  src={Check}
                  alt=""
                />
              )}
              {isSentByCurrentUser && message.status === "FAILED" && (
                <img
                  className={styles.errorIcon}
                  src={errorIcon}
                  alt="Failed to send"
                />
              )}
            </div>
          </div>
          <Reactions
            reactions={message.reactions}
            messageId={message.id}
            conversationId={message.conversationId}
          />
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
