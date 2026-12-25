import InputWithLabel from "@components/InputWithLabel/InputWithLabel";
import Modal from "@components/Modal/Modal";
import { ModalActions, ModalBody } from "@components/Modal/ModalLayout";
import type { Folder } from "@utils/types";
import Button from "@components/Button/Button";
import { useState, type FormEvent } from "react";
import { useRenameFolderMutation } from "@api/slices/Chat/chatSlice";
import { useAppDispatch } from "@hooks/hooks";
import { closeModal } from "@redux/global";
import { updateConversationsState } from "@api/slices/helpers/ConversationsManage";
import getErorMessage from "@utils/helpers/getErrorMessage";
interface IEditFolder {
  folder: Folder;
}

const EditFolder = ({ folder }: IEditFolder) => {
  const dispatch = useAppDispatch();
  const [title, setTitle] = useState(folder.title);
  const [renameFolder, { isLoading, error }] = useRenameFolderMutation();
  const isUnchanged = title === folder.title || title.trim() === "";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isUnchanged || isLoading) return;

    const result = await renameFolder({ folderId: folder.id, newTitle: title });
    if (result.error) return;

    updateConversationsState((state) => {
      const folderToUpdate = state.folders.find((f) => f.id === folder.id);
      if (folderToUpdate) {
        folderToUpdate.title = title;
      }
    });
    dispatch(closeModal());
  };

  return (
    <Modal
      title="Rename folder"
      onClickOutside={() => {
        dispatch(closeModal());
      }}
      closeButton
    >
      <form onSubmit={handleSubmit}>
        <ModalBody>
          <InputWithLabel
            label="Folder name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            name="title"
            errors={getErorMessage(error)}
          />
          <ModalActions>
            <Button variant="quiet" onClick={() => dispatch(closeModal())}>
              Cancel
            </Button>
            <Button type="submit" disabled={isUnchanged} isLoading={isLoading}>
              Save
            </Button>
          </ModalActions>
        </ModalBody>
      </form>
    </Modal>
  );
};

export default EditFolder;
export type { IEditFolder };
