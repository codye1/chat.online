import MenuContent from "@components/MenuConstructor/MenuContent/MenuContent";
import MenuItem from "@components/MenuConstructor/MenuItem/MenuItem";
import {
  Archive,
  ArchiveRestore,
  Bell,
  BellOff,
  Check,
  Folder as FolderIcon,
  FolderInput,
  FolderPlus,
  LogOut,
  MailCheck,
  Pin,
  PinOff,
  Trash2,
} from "lucide-react";
import type { ConversationPreview, ConversationsState } from "@utils/types";
import styles from "./ConversationContextMenu.module.scss";
import resetUnreadMessagesCount from "@utils/helpers/resetUnreadMessagesCount";
import markMessageAsRead from "@utils/socket/actions/messageActions/marckMessageAsRead";
import { useAppSelector } from "@hooks/hooks";
import useGetConversationActions from "@hooks/useGetConversationActions";

interface IConversationContextMenu {
  conversation: ConversationPreview;
  isPinned: boolean;
  nextPinPosition: number;
  activeFolderId: string;
  conversationsState: ConversationsState;
  foldersWhereConversationIs: ConversationsState["folders"];
}

const ConversationContextMenu = ({
  conversation,
  isPinned,
  nextPinPosition,
  activeFolderId,
  conversationsState,
  foldersWhereConversationIs,
}: IConversationContextMenu) => {
  const {
    togglePin,
    toggleArchive,
    toggleMute,
    toggleFolder,
    handleDeleteConversation,
    handleLeaveConversation,
    createFolder,
  } = useGetConversationActions({
    conversation,
  });

  const user = useAppSelector((state) => state.auth.user);

  return (
    <MenuContent>
      <MenuItem
        label={isPinned ? "Unpin" : "Pin"}
        icon={isPinned ? PinOff : Pin}
        onClick={() => togglePin({ isPinned, nextPinPosition, activeFolderId })}
      />
      <MenuItem
        label={conversation.isArchived ? "Unarchive" : "Archive"}
        icon={conversation.isArchived ? ArchiveRestore : Archive}
        onClick={toggleArchive}
      />
      {conversation.unreadMessages > 0 && (
        <MenuItem
          label="Mark as read"
          icon={MailCheck}
          onClick={() => {
            if (!conversation.lastMessage) return;
            resetUnreadMessagesCount(conversation.id);
            markMessageAsRead(conversation.id, conversation.lastMessage.id);
          }}
        />
      )}
      <MenuItem
        label={conversation.isMuted ? "Unmute" : "Mute"}
        icon={conversation.isMuted ? Bell : BellOff}
        onClick={toggleMute}
      />
      <MenuItem
        label="Add to folder"
        icon={FolderInput}
        subContent={
          <MenuContent className={styles.contextMenu}>
            {conversationsState.folders.map((folder) => {
              const isInFolder = foldersWhereConversationIs.some(
                (f) => f.id === folder.id,
              );
              return (
                <MenuItem
                  key={folder.id}
                  label={folder.title}
                  icon={FolderIcon}
                  onClick={(event) =>
                    toggleFolder({ event, isInFolder, folderId: folder.id })
                  }
                >
                  {isInFolder && (
                    <Check size={17} aria-label="In this folder" />
                  )}
                </MenuItem>
              );
            })}
            <MenuItem
              key="create-folder"
              label="New folder"
              icon={FolderPlus}
              onClick={createFolder}
            />
          </MenuContent>
        }
      />
      {conversation.type === "GROUP" && conversation.ownerId === user.id && (
        <MenuItem
          label="Delete"
          icon={Trash2}
          danger
          onClick={handleDeleteConversation}
        />
      )}
      {conversation.type === "GROUP" && conversation.ownerId !== user.id && (
        <MenuItem
          label="Leave group"
          icon={LogOut}
          danger
          onClick={handleLeaveConversation}
        />
      )}
      {conversation.type === "DIRECT" && (
        <MenuItem
          label="Delete"
          icon={Trash2}
          danger
          onClick={handleDeleteConversation}
        />
      )}
    </MenuContent>
  );
};

export default ConversationContextMenu;
