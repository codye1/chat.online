import clsx from "clsx";
import { AtSign, ChevronRight, CircleUser } from "lucide-react";
import Modal from "@components/Modal/Modal";

import { useRef, useState } from "react";
import { useUpdateUserMutation } from "@api/slices/userSlice";
import ui from "@styles/ui.module.scss";
import styles from "./EditProfileModal.module.scss";
import EditNicknameModal from "./components/EditNickname";
import EditNameModal from "./components/EditNameModal";
import AvatarWithUploader from "./components/AvatarWithUploader/AvatarWithUploader";
import { useAppDispatch, useAppSelector } from "@hooks/hooks";
import { closeModal } from "@redux/global";
import Textarea from "@components/Textarea/Textarea";
import getDisplayName from "@utils/helpers/getDisplayName";
import ViewBody from "@components/ViewModalConstructor/ViewBody/ViewBody";
import ViewHeader from "@components/ViewModalConstructor/ViewHeader/ViewHeader";
interface IEditProfileModal {
  canGoBack?: boolean;
}

const EditProfileModal = ({ canGoBack }: IEditProfileModal) => {
  const { user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const [updateUser] = useUpdateUserMutation();
  const [bioValue, setBioValue] = useState(user.biography || "");
  const [viewEditModle, setViewEditModle] = useState<
    "name" | "nickname" | null
  >(null);

  const bioTimeoutRef = useRef<number | null>(null);
  const handleBioChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newBio = e.target.value;
    setBioValue(newBio);

    clearTimeout(bioTimeoutRef.current!);
    bioTimeoutRef.current = window.setTimeout(() => {
      updateUser({ biography: newBio });
    }, 1000);
  };
  return (
    <>
      <Modal
        onClickOutside={() => dispatch(closeModal())}
        closeButton
        backButton={canGoBack}
      >
        <ViewHeader>
          <AvatarWithUploader
            onUpload={(result) => {
              updateUser({ avatarUrl: result.secure_url });
            }}
            defaultAvatarUrl={user.avatarUrl}
            name={getDisplayName(user)}
            size={104}
          />

          <h2>{getDisplayName(user)}</h2>

          <div className={clsx(ui.textBox, styles.bio)}>
            <Textarea
              placeholder="Write a short bio"
              maxLength={70}
              name="bioValue"
              trackValue={{ value: bioValue, onChange: handleBioChange }}
            />
            <span className={ui.caption} aria-label="Characters left">
              {70 - bioValue.length}
            </span>
          </div>
        </ViewHeader>
        <ViewBody>
          <button
            className={ui.panelRow}
            onClick={() => {
              setViewEditModle("name");
            }}
          >
            <CircleUser size={22} aria-hidden />
            Name
            <span className={clsx(ui.grow, ui.truncate, ui.soft, styles.value)}>
              {getDisplayName(user)}
            </span>
            <ChevronRight size={18} aria-hidden />
          </button>
          <button
            className={ui.panelRow}
            onClick={() => {
              setViewEditModle("nickname");
            }}
          >
            <AtSign size={22} aria-hidden />
            Nickname
            <span className={clsx(ui.grow, ui.truncate, ui.soft, styles.value)}>
              @{user.nickname}
            </span>
            <ChevronRight size={18} aria-hidden />
          </button>
        </ViewBody>
      </Modal>

      {viewEditModle === "name" && (
        <EditNameModal user={user} onClose={() => setViewEditModle(null)} />
      )}
      {viewEditModle === "nickname" && (
        <EditNicknameModal user={user} onClose={() => setViewEditModle(null)} />
      )}
    </>
  );
};

export default EditProfileModal;
