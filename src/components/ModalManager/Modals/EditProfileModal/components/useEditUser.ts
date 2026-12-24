import { startTransition, useActionState, type FormEvent } from "react";
import editUser from "@actions/editUser";
import type { EditUserFormState } from "@utils/schemas";

/** Form state of one edit dialog, so errors do not outlive the dialog. */
const useEditUser = (onSaved: () => void) => {
  const [state, action, isPending] = useActionState(
    async (prev: EditUserFormState, formData: FormData) => {
      const result = await editUser(prev, formData);
      if (result?.success) onSaved();
      return result;
    },
    undefined,
  );

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => {
      action(formData);
    });
  };

  return { state, isPending, handleSubmit };
};

export default useEditUser;
