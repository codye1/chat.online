import InputWithLabel from "@components/InputWithLabel/InputWithLabel";
import Modal from "@components/Modal/Modal";
import { ModalActions, ModalBody } from "@components/Modal/ModalLayout";
import ErrorsList from "@components/ErrorsList/ErrorsList";
import { useAppDispatch } from "@hooks/hooks";
import { closeModal } from "@redux/global";
import { useState, type FormEvent } from "react";
import Button from "@components/Button/Button";
import {
  useCreateFolderMutation,
  useConversationsQuery,
} from "@api/slices/Chat/chatSlice";

interface ICreateFolderModal {
  selectedConversation?: string;
}

const CreateFolderModal = ({ selectedConversation }: ICreateFolderModal) => {
  const dispatch = useAppDispatch();
  const [createFolder, { isLoading, error }] = useCreateFolderMutation();
  const [title, setTitle] = useState("");
  const { data: conversationsState } = useConversationsQuery();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (title.trim().length === 0 || isLoading) return;

    const result = await createFolder({
      title: title,
      conversations: selectedConversation ? [selectedConversation] : [],
      position: conversationsState.folders.length,
    });

    if (!result.error) dispatch(closeModal());
  };

  return (
    <Modal
      title="New folder"
      onClickOutside={() => dispatch(closeModal())}
      closeButton
    >
      <form onSubmit={handleSubmit}>
        <ModalBody>
          <InputWithLabel
            label="Folder name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            name="folder.title"
          />
          {error && (
            <ErrorsList errors="The folder was not created. Try again." />
          )}
          <ModalActions>
            <Button variant="quiet" onClick={() => dispatch(closeModal())}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={title.trim().length === 0}
              isLoading={isLoading}
            >
              Create folder
            </Button>
          </ModalActions>
        </ModalBody>
      </form>
    </Modal>
  );
};

export default CreateFolderModal;
export type { ICreateFolderModal };
