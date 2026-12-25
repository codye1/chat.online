import clsx from "clsx";
import useEditMessage from "../../hook/useEditMessage";
import IconButton from "@components/IconButton/IconButton";
import ui from "@styles/ui.module.scss";
import styles from "../../InputWrapper.module.scss";
import { Check, Image, ImageUp, Paperclip, Pencil } from "lucide-react";
import { useAppDispatch } from "@hooks/hooks";
import InputHeader from "../InputHeader/InputHeader";
import Textarea from "@components/Textarea/Textarea";
import { openModal, setMessageToEdit, type MessageToEdit } from "@redux/global";
import Popover from "@components/Popover/Popover";
import { useRef, useState } from "react";
import MenuContent from "@components/MenuConstructor/MenuContent/MenuContent";
import MenuItem from "@components/MenuConstructor/MenuItem/MenuItem";
import InputFile from "@components/InputFile/InputFile";

let timeoutId: number;
const EditMessage = ({
  messageToEdit,
  nickname,
  conversationId,
}: {
  messageToEdit: MessageToEdit;
  nickname: string;
  conversationId: string;
}) => {
  const {
    editingValue,
    handleEditingValue,
    onConfirmEdit,
    handleEnterKey,
    setEditingValue,
  } = useEditMessage({ messageToEdit, nickname, conversationId });
  const dispatch = useAppDispatch();

  const [showPopover, setShowPopover] = useState(false);
  const editMediaButtonRef = useRef<HTMLButtonElement>(null);

  const onCancelEdit = () => {
    dispatch(setMessageToEdit(null));
  };

  return (
    <div className={clsx(ui.buttons, styles.inputContainer)}>
      <div className={clsx(ui.grow, styles.box)}>
        <InputHeader
          icon={Pencil}
          label="Editing message"
          description={messageToEdit.text}
          onCancel={onCancelEdit}
        />
        <div className={styles.field}>
          <Textarea
            trackValue={{
              value: editingValue,
              onChange: handleEditingValue,
            }}
            onKeyDown={handleEnterKey}
            placeholder="Edit your message"
            name="editedMessage"
            className={styles.textarea}
          />

          <span
            className={styles.attach}
            onMouseEnter={() => {
              clearTimeout(timeoutId);
              setShowPopover(true);
            }}
            onMouseLeave={() => {
              timeoutId = window.setTimeout(() => setShowPopover(false), 200);
            }}
          >
            <IconButton
              ref={editMediaButtonRef}
              icon={messageToEdit.mediaToEdit ? ImageUp : Paperclip}
              label={
                messageToEdit.mediaToEdit
                  ? "Replace media"
                  : "Attach photo or video"
              }
              onClick={() => setShowPopover(true)}
            />
            <Popover
              anchorRef={editMediaButtonRef}
              isOpen={showPopover}
              onClose={() => setShowPopover(false)}
              placement="top"
            >
              <MenuContent>
                <MenuItem label="Photo or video" icon={Image}>
                  <InputFile
                    allow={["image", "video"]}
                    multiple
                    onLoaded={(files) => {
                      dispatch(
                        openModal({
                          type: "preUploadMediaPreview",
                          files,
                          initialCaption: editingValue,
                        }),
                      );
                      setShowPopover(false);
                      setEditingValue("");
                    }}
                  />
                </MenuItem>
              </MenuContent>
            </Popover>
          </span>
        </div>
      </div>
      <IconButton
        icon={Check}
        label="Save changes"
        className={clsx(ui.accent, styles.send)}
        onClick={onConfirmEdit}
        disabled={!editingValue.trim() || editingValue === messageToEdit.text}
      />
    </div>
  );
};

export default EditMessage;
