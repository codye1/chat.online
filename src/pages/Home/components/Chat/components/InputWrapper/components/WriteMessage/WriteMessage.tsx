import clsx from "clsx";
import IconButton from "@components/IconButton/IconButton";
import ui from "@styles/ui.module.scss";
import styles from "../../InputWrapper.module.scss";
import { Image, Paperclip, Reply, SendHorizontal } from "lucide-react";
import useWriteMessage from "../../hook/useWriteMessage";
import InputHeader from "../InputHeader/InputHeader";
import getDisplayName from "@utils/helpers/getDisplayName";
import { useAppDispatch } from "@hooks/hooks";
import { openModal, setReplyMessage } from "@redux/global";
import Textarea from "@components/Textarea/Textarea";
import { useRef, useState } from "react";
import Popover from "@components/Popover/Popover";
import MenuContent from "@components/MenuConstructor/MenuContent/MenuContent";
import MenuItem from "@components/MenuConstructor/MenuItem/MenuItem";
import InputFile from "@components/InputFile/InputFile";
let timeoutId: number;

const WriteMessage = () => {
  const {
    message,
    handleWriteMessage,
    onSendMessage,
    handleEnterKey,
    replyMessage,
    setMessage,
  } = useWriteMessage();
  const dispatch = useAppDispatch();
  const clipButtonRef = useRef<HTMLButtonElement>(null);
  const [showPopover, setShowPopover] = useState(false);
  return (
    <div className={clsx(ui.buttons, styles.inputContainer)}>
      <div className={clsx(ui.grow, styles.box)}>
        {replyMessage && (
          <InputHeader
            icon={Reply}
            label={`Reply to ${getDisplayName(replyMessage.sender)}`}
            description={replyMessage.text}
            onCancel={() => {
              dispatch(setReplyMessage(null));
            }}
          />
        )}
        <div className={styles.field}>
          <Textarea
            trackValue={{
              value: message,
              onChange: handleWriteMessage,
            }}
            onKeyDown={handleEnterKey}
            placeholder="Write a message"
            name="message"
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
              ref={clipButtonRef}
              icon={Paperclip}
              label={"Attach photo or video"}
              onClick={() => setShowPopover(true)}
            />
            <Popover
              anchorRef={clipButtonRef}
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
                          initialCaption: message,
                        }),
                      );
                      setShowPopover(false);
                      setMessage("");
                    }}
                  />
                </MenuItem>
              </MenuContent>
            </Popover>
          </span>
        </div>
      </div>
      <IconButton
        icon={SendHorizontal}
        label="Send"
        className={clsx(ui.accent, styles.send)}
        onClick={onSendMessage}
        disabled={!message.trim()}
      />
    </div>
  );
};

export default WriteMessage;
