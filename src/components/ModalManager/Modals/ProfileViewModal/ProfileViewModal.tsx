import Modal from "@components/Modal/Modal";
import { AtSign, Info, Mail } from "lucide-react";
import type { User } from "@utils/types";
import { useAppDispatch, useAppSelector } from "@hooks/hooks";
import { closeModal, pushModal } from "@redux/global";
import getDisplayName from "@utils/helpers/getDisplayName";
import ViewHeader from "@components/ViewModalConstructor/ViewHeader/ViewHeader";
import ViewBody from "@components/ViewModalConstructor/ViewBody/ViewBody";
import ViewDetail from "@components/ViewModalConstructor/ViewDetail/ViewDetail";
import Avatar from "@components/Avatar/Avatar";

interface IProfileViewModal {
  user: User;
}

const ProfileViewModal = ({ user: openedUser }: IProfileViewModal) => {
  const dispatch = useAppDispatch();
  // Coming back from editing, show the saved values.
  const user = useAppSelector((state) => state.auth.user) ?? openedUser;

  return (
    <Modal
      onClickOutside={() => dispatch(closeModal())}
      closeButton
      onEdit={() => dispatch(pushModal({ type: "editProfile" }))}
    >
      <ViewHeader>
        <Avatar
          avatarUrl={user.avatarUrl}
          name={getDisplayName(user)}
          size={104}
        />
        <h2>{getDisplayName(user)}</h2>
      </ViewHeader>
      <ViewBody>
        {user.biography && (
          <ViewDetail icon={Info} label="Bio" value={user.biography} />
        )}
        <ViewDetail icon={Mail} label="Email" value={user.email} />
        <ViewDetail
          icon={AtSign}
          label="Nickname"
          value={`@${user.nickname}`}
        />
      </ViewBody>
    </Modal>
  );
};

export default ProfileViewModal;
export type { IProfileViewModal };
