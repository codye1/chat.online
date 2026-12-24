import { Copy, Pencil, Reply, SmilePlus, Trash2 } from "lucide-react";
import { useAppDispatch } from "@hooks/hooks";
import { openModal, setMessageToEdit, setReplyMessage } from "@redux/global";
import Separator from "@components/Separator/Separator";
import ReactionsPicker from "./components/ReactionsPicker/ReactionsPicker";
import type { Message, MessageMedia } from "@utils/types";
import MenuContent from "@components/MenuConstructor/MenuContent/MenuContent";
import MenuItem from "@components/MenuConstructor/MenuItem/MenuItem";
import deleteMessage from "@utils/socket/actions/messageActions/deleteMessage";

interface IMessageContextMenu {
  mediaForContextMenu?: MessageMedia;
  setMediaForContextMenu: (media?: MessageMedia) => void;
  message: Message & { sentByCurrentUser: boolean };
}

const MessageContextMenu = ({
  message,
  mediaForContextMenu,
  setMediaForContextMenu,
}: IMessageContextMenu) => {
  const dispatch = useAppDispatch();
  const onDeleteMessage = () => {
    deleteMessage(message.id, message.conversationId);
  };

  const onEditMessage = () => {
    dispatch(
      setMessageToEdit({ ...message, mediaToEdit: mediaForContextMenu }),
    );
    setMediaForContextMenu(undefined);
  };

  const onCopyMessage = () => {
    navigator.clipboard.writeText(message.text);
  };

  const onReply = () => {
    dispatch(
      setReplyMessage({
        id: message.id,
        text: message.text,
        sender: message.sender,
      }),
    );
  };

  return (
    <>
      <ReactionsPicker
        messageId={message.id}
        setIsContextMenuOpen={() => {}}
        conversationId={message.conversationId}
      />
      <MenuContent>
        <MenuItem onClick={onReply} icon={Reply} label="Reply" />
        <MenuItem onClick={onCopyMessage} icon={Copy} label="Copy text" />
        {message.sentByCurrentUser && (
          <>
            <MenuItem onClick={onEditMessage} icon={Pencil} label="Edit" />
            <MenuItem
              onClick={onDeleteMessage}
              icon={Trash2}
              danger
              label="Delete"
            />
            {Object.keys(message.reactions).length > 0 && (
              <>
                <Separator />
                <MenuItem
                  onClick={() => {
                    dispatch(
                      openModal({
                        type: "reactorsInfo",
                        props: {
                          messageId: message.id,
                          conversationId: message.conversationId,
                          groupedReactions: message.reactions,
                        },
                      }),
                    );
                  }}
                  icon={SmilePlus}
                  label="See reactions"
                />
              </>
            )}
          </>
        )}
      </MenuContent>
    </>
  );
};

export default MessageContextMenu;
