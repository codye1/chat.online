import Button from "@components/Button/Button";
import Modal from "@components/Modal/Modal";
import { ModalActions, ModalBody } from "@components/Modal/ModalLayout";
import ErrorsList from "@components/ErrorsList/ErrorsList";
import type { FormEvent } from "react";

interface EditModalProps {
  title: string;
  onClose: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  isPending: boolean;
  apiErrors?: string[];
  children: React.ReactNode;
  forbidden?: boolean;
}

export function EditModal({
  title,
  onClose,
  onSubmit,
  isPending,
  apiErrors,
  children,
  forbidden,
}: EditModalProps) {
  return (
    <Modal title={title} onClickOutside={onClose} closeButton>
      <form onSubmit={onSubmit}>
        <ModalBody>
          {children}
          {apiErrors && <ErrorsList errors={apiErrors} />}
          <ModalActions>
            <Button variant="quiet" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={forbidden} isLoading={isPending}>
              Save
            </Button>
          </ModalActions>
        </ModalBody>
      </form>
    </Modal>
  );
}
