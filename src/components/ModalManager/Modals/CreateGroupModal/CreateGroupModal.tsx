import Modal from "@components/Modal/Modal";
import { ModalActions, ModalBody } from "@components/Modal/ModalLayout";
import { useAppDispatch } from "@hooks/hooks";
import { closeModal } from "@redux/global";
import styles from "./CreateGroupModal.module.scss";
import InputWithLabel from "@components/InputWithLabel/InputWithLabel";
import ErrorsList from "@components/ErrorsList/ErrorsList";
import Button from "@components/Button/Button";
import { useState } from "react";
import { useCreateConversationMutation } from "@api/slices/Chat/chatSlice";
import type { UserSearchPreview } from "@utils/types";
import AvatarWithUploader from "../EditProfileModal/components/AvatarWithUploader/AvatarWithUploader";
import ParticipantsPicker from "@components/ParticipantsPicker/ParticipantsPicker";

const CreateGroupModal = () => {
  const dispatch = useAppDispatch();
  const [selectedUsers, setSelectedUsers] = useState<UserSearchPreview[]>([]);
  const [uploadedImg, setUploadedImg] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [createConversation, { isLoading, error }] =
    useCreateConversationMutation();
  const isIncomplete =
    title.trim().length === 0 ||
    selectedUsers.length === 0 ||
    uploadedImg === null;

  return (
    <Modal
      title="New group"
      onClickOutside={() => {
        dispatch(closeModal());
      }}
      closeButton
    >
      <ModalBody>
        <div className={styles.identity}>
          <AvatarWithUploader
            onUpload={(result) => setUploadedImg(result.secure_url)}
            size={72}
            defaultAvatarUrl={uploadedImg}
            fullSizeUploader
          />
          <InputWithLabel
            label="Group name"
            name="conversationTitle"
            value={title}
            className={styles.titleInput}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <ParticipantsPicker
          selectedUsers={selectedUsers}
          onSelectedUsersChange={setSelectedUsers}
        />
        {isIncomplete && (
          <p className={styles.hint}>
            A group needs a photo, a name and at least one other person.
          </p>
        )}
        {error && <ErrorsList errors="The group was not created. Try again." />}
        <ModalActions>
          <Button variant="quiet" onClick={() => dispatch(closeModal())}>
            Cancel
          </Button>
          <Button
            disabled={isIncomplete}
            onClick={async () => {
              const result = await createConversation({
                title,
                participantIds: selectedUsers.map((u) => u.id),
                avatarUrl: uploadedImg,
                type: "GROUP",
              });
              if (!result.error) dispatch(closeModal());
            }}
            isLoading={isLoading}
          >
            Create group
          </Button>
        </ModalActions>
      </ModalBody>
    </Modal>
  );
};

export default CreateGroupModal;
