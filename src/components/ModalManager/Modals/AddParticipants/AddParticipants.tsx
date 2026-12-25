import Button from "@components/Button/Button";
import Modal from "@components/Modal/Modal";
import { ModalActions, ModalBody } from "@components/Modal/ModalLayout";
import ParticipantsPicker from "@components/ParticipantsPicker/ParticipantsPicker";
import { useAppDispatch } from "@hooks/hooks";
import { closeModal } from "@redux/global";
import type { Conversation, UserSearchPreview } from "@utils/types";
import { useState } from "react";
import useGetConversationActions from "@hooks/useGetConversationActions";

interface IAddParticipants {
  conversation: Conversation;
  usersInConversation: UserSearchPreview[];
  canGoBack?: boolean;
}

const AddParticipants = ({
  conversation,
  usersInConversation,
  canGoBack,
}: IAddParticipants) => {
  const dispatch = useAppDispatch();
  const [selectedUsers, setSelectedUsers] = useState<UserSearchPreview[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const { handleAddParticipantToConversation } = useGetConversationActions({
    conversation,
  });

  return (
    <Modal
      title="Add people"
      onClickOutside={() => {
        dispatch(closeModal());
      }}
      closeButton
      backButton={canGoBack}
    >
      <ModalBody>
        <ParticipantsPicker
          selectedUsers={selectedUsers}
          usersInConversation={usersInConversation}
          onSelectedUsersChange={setSelectedUsers}
        />
        <ModalActions>
          <Button variant="quiet" onClick={() => dispatch(closeModal())}>
            Cancel
          </Button>
          <Button
            disabled={selectedUsers.length === 0}
            isLoading={isAdding}
            onClick={async () => {
              setIsAdding(true);
              await handleAddParticipantToConversation({
                participantIds: selectedUsers,
              });
              setIsAdding(false);
            }}
          >
            Add to group
          </Button>
        </ModalActions>
      </ModalBody>
    </Modal>
  );
};

export default AddParticipants;
export type { IAddParticipants };
