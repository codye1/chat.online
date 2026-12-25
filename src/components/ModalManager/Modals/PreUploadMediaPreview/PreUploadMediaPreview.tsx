import clsx from "clsx";
import type { LoadedFile } from "@components/InputFile/InputFile";
import MenuContent from "@components/MenuConstructor/MenuContent/MenuContent";
import Modal from "@components/Modal/Modal";
import ui from "@styles/ui.module.scss";
import styles from "./PreUploadMediaPreview.module.scss";
import { useAppDispatch, useAppSelector } from "@hooks/hooks";
import { closeModal, setReplyMessage } from "@redux/global";
import { EllipsisVertical, Plus } from "lucide-react";
import IconButton from "@components/IconButton/IconButton";
import ErrorsList from "@components/ErrorsList/ErrorsList";
import { ModalBody } from "@components/Modal/ModalLayout";
import { useRef, useState } from "react";
import Textarea from "@components/Textarea/Textarea";
import Button from "@components/Button/Button";
import Popover from "@components/Popover/Popover";
import MenuItem from "@components/MenuConstructor/MenuItem/MenuItem";
import InputFile from "@components/InputFile/InputFile";
import { useUploadMediaMutation } from "@api/slices/mediaSlice";
import sendMessage from "@utils/socket/actions/messageActions/sendMessage";
import editMessage from "@utils/socket/actions/messageActions/editMessage";

interface IPreUploadMediaPreview {
  files: LoadedFile[];
  initialCaption: string;
}

const PreUploadMediaPreview = ({
  files,
  initialCaption,
}: IPreUploadMediaPreview) => {
  const { replyMessage, messageToEdit } = useAppSelector(
    (state) => state.global,
  );
  const dispatch = useAppDispatch();
  const [caption, setCaption] = useState(initialCaption || "");
  const [showOptions, setShowOptions] = useState(false);
  const optionsAnchorRef = useRef<HTMLButtonElement>(null);
  const [loadedFiles, setLoadedFiles] = useState<LoadedFile[]>(files);
  const [uploadMedia, { isLoading: isUploading, error }] =
    useUploadMediaMutation();
  const { conversationId } = useAppSelector((state) => state.global);

  const onReplaceMedia = () => {
    if (messageToEdit === null) return;

    uploadMedia(loadedFiles.map((f) => f.file))
      .unwrap()
      .then((results) => {
        editMessage({
          conversationId: conversationId!,
          newText: caption,
          messageId: messageToEdit!.id,
          replaceMedia: {
            oldMediaId: messageToEdit.mediaToEdit?.id,
            newMedia: results[0],
          },
        });
        dispatch(closeModal());
        dispatch(setReplyMessage(null));
      })
      // The failure is already on screen through `error`.
      .catch(() => {});
  };

  const onSendMessage = () => {
    uploadMedia(loadedFiles.map((f) => f.file))
      .unwrap()
      .then((results) => {
        sendMessage({
          conversationId: conversationId!,
          text: caption,
          media: results,
          replyToMessageId: replyMessage ? replyMessage.id : undefined,
        });
        dispatch(closeModal());
        dispatch(setReplyMessage(null));
      })
      // The failure is already on screen through `error`.
      .catch(() => {});
  };

  const isReplacing = Boolean(messageToEdit?.mediaToEdit);

  return (
    <Modal
      title={
        isReplacing
          ? "Replace media"
          : messageToEdit
            ? "Add media"
            : "Send media"
      }
      closeButton
      wide
      onClickOutside={() => {
        // Escape or a click outside first dismisses the open menu.
        if (showOptions) setShowOptions(false);
        else dispatch(closeModal());
      }}
    >
      <ModalBody>
        <div className={clsx(ui.photos, styles.mediaPreview)}>
          {loadedFiles.map((file, index) => (
            <div key={`${index}-${file.src}`}>
              {file.type === "image" ? (
                <img src={file.src} alt={file.file.name} />
              ) : (
                <video src={file.src} controls />
              )}
            </div>
          ))}
        </div>
        <div className={clsx(ui.textBox, styles.caption)}>
          <Textarea
            trackValue={{
              value: caption,
              onChange: (e) => setCaption(e.target.value),
            }}
            name="caption"
            placeholder="Add a caption to send"
          />
          <IconButton
            ref={optionsAnchorRef}
            icon={EllipsisVertical}
            label="Options"
            className={ui.soft}
            onClick={() => setShowOptions((prev) => !prev)}
          />
          <Popover
            anchorRef={optionsAnchorRef}
            isOpen={showOptions}
            onClose={() => setShowOptions(false)}
            placement="top"
          >
            <MenuContent>
              <MenuItem label="Add more" icon={Plus}>
                <InputFile
                  allow={["image", "video"]}
                  multiple
                  onLoaded={(files) => {
                    setLoadedFiles((prev) => [...prev, ...files]);
                    setShowOptions(false);
                  }}
                />
              </MenuItem>
            </MenuContent>
          </Popover>
        </div>
        {error && (
          <ErrorsList errors="The upload did not finish. Check your connection and try again." />
        )}
        <Button
          isLoading={isUploading}
          disabled={loadedFiles.length === 0 || caption.trim() === ""}
          onClick={messageToEdit ? onReplaceMedia : onSendMessage}
        >
          {messageToEdit ? "Save" : "Send"}
        </Button>
      </ModalBody>
    </Modal>
  );
};

export default PreUploadMediaPreview;
export type { IPreUploadMediaPreview };
