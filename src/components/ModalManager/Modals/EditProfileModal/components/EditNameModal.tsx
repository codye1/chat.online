import InputWithLabel from "@components/InputWithLabel/InputWithLabel";
import { EditModal } from "./EditFormModal/EditFormModal";
import type { User } from "@utils/types";
import { useState } from "react";
import useEditUser from "./useEditUser";

interface IEditNameModal {
  user: User;
  onClose: () => void;
}

const EditNameModal = ({ user, onClose }: IEditNameModal) => {
  const { state, isPending, handleSubmit } = useEditUser(onClose);
  const [firstName, setFirstName] = useState(user.firstName || "");
  const [lastName, setLastName] = useState(user.lastName || "");

  return (
    <EditModal
      title="Edit name"
      onClose={onClose}
      onSubmit={handleSubmit}
      isPending={isPending}
      forbidden={user.firstName === firstName && user.lastName === lastName}
      apiErrors={state?.properties?.api?.errors}
    >
      <InputWithLabel
        label="First name"
        name="firstName"
        onChange={(e) => setFirstName(e.target.value)}
        value={firstName}
        defaultValue={user.firstName || ""}
        errors={state?.properties?.firstName?.errors}
      />
      <InputWithLabel
        label="Last name"
        name="lastName"
        onChange={(e) => setLastName(e.target.value)}
        value={lastName}
        defaultValue={user.lastName || ""}
        errors={state?.properties?.lastName?.errors}
      />
    </EditModal>
  );
};

export default EditNameModal;
