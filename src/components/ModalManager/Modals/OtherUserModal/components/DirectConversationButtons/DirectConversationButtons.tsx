import ViewHeaderButton from "@components/ViewModalConstructor/ViewHeaderButton/ViewHeaderButton";
import type { Conversation } from "@utils/types";
import { Bell, BellOff, Trash2 } from "lucide-react";
import useGetConversationActions from "@hooks/useGetConversationActions";

interface IDirectConversationButtons {
  conversation: Conversation;
}

const DirectConversationButtons = ({
  conversation,
}: IDirectConversationButtons) => {
  const { toggleMute, handleDeleteConversation } = useGetConversationActions({
    conversation,
  });

  return (
    <>
      <ViewHeaderButton
        title={conversation.isMuted ? "Unmute" : "Mute"}
        icon={conversation.isMuted ? Bell : BellOff}
        onClick={toggleMute}
      />
      <ViewHeaderButton
        danger
        title="Delete"
        icon={Trash2}
        onClick={handleDeleteConversation}
      />
    </>
  );
};

export default DirectConversationButtons;
