import Modal from "@components/Modal/Modal";
import { ModalActions, ModalBody } from "@components/Modal/ModalLayout";
import { useAppDispatch } from "@hooks/hooks";
import { closeModal, popModal } from "@redux/global";
import Button from "@components/Button/Button";

interface IConfirmation {
  title: string;
  message: string;
  onContinue: () => void;
  canGoBack?: boolean;
}

const Confirmation = ({
  title,
  message,
  onContinue,
  canGoBack,
}: IConfirmation) => {
  const dispatch = useAppDispatch();

  return (
    <Modal
      title={title}
      onClickOutside={() => {
        dispatch(closeModal());
      }}
      closeButton
      backButton={canGoBack}
    >
      <ModalBody>
        <p>{message}</p>
        <ModalActions>
          <Button
            variant="quiet"
            onClick={() => {
              dispatch(popModal());
            }}
          >
            Cancel
          </Button>
          <Button variant="danger" onClick={onContinue}>
            Continue
          </Button>
        </ModalActions>
      </ModalBody>
    </Modal>
  );
};

export default Confirmation;
export type { IConfirmation };
