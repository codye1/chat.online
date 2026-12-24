import InputWithLabel from "@components/InputWithLabel/InputWithLabel";
import { EditModal } from "./EditFormModal/EditFormModal";
import type { User } from "@utils/types";
import { useState } from "react";
import useEditUser from "./useEditUser";

interface IEditNameModal {
  user: User;
  onClose: () => void;
}

const EditNicknameModal = ({ user, onClose }: IEditNameModal) => {
  const { state, isPending, handleSubmit } = useEditUser(onClose);
  const [nickname, setNickname] = useState(user.nickname || "");

  return (
    <EditModal
      title="Edit nickname"
      onClose={onClose}
      onSubmit={handleSubmit}
      isPending={isPending}
      apiErrors={state?.properties?.api?.errors}
      forbidden={user.nickname === nickname}
    >
      <InputWithLabel
        label="@nickname"
        name="nickname"
        onChange={(e) => setNickname(e.target.value)}
        value={nickname}
        errors={state?.properties?.nickname?.errors}
      />
    </EditModal>
  );
};

export default EditNicknameModal;
