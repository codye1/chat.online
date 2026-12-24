import Modal from "@components/Modal/Modal";
import { ModalActions, ModalBody } from "@components/Modal/ModalLayout";
import Button from "@components/Button/Button";
import ErrorsList from "@components/ErrorsList/ErrorsList";
import { useAppDispatch } from "@hooks/hooks";
import { closeModal } from "@redux/global";

interface IErrorModal {
  title: string;
  message: string;
  canGoBack?: boolean;
}

const ErrorModal = ({ title, message, canGoBack }: IErrorModal) => {
  const dispatch = useAppDispatch();

  return (
    <Modal
      title={title}
      onClickOutside={() => dispatch(closeModal())}
      closeButton
      backButton={canGoBack}
    >
      <ModalBody>
        <ErrorsList errors={message} />
        <ModalActions>
          <Button variant="quiet" onClick={() => dispatch(closeModal())}>
            Close
          </Button>
        </ModalActions>
      </ModalBody>
    </Modal>
  );
};

export default ErrorModal;
export type { IErrorModal };
