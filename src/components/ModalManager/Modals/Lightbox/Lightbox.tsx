import Modal from "@components/Modal/Modal";
import { useAppDispatch } from "@hooks/hooks";
import { closeModal } from "@redux/global";
import type { MessageMedia } from "@utils/types";
import styles from "./Lightbox.module.scss";
import { X } from "lucide-react";
import IconButton from "@components/IconButton/IconButton";

interface ILightbox {
  media: MessageMedia;
}

const Lightbox = ({ media }: ILightbox) => {
  const dispatch = useAppDispatch();

  return (
    <Modal
      bare
      onClickOutside={() => {
        dispatch(closeModal());
      }}
    >
      <div className={styles.header}>
        <IconButton
          icon={X}
          label="Close"
          onClick={() => {
            dispatch(closeModal());
          }}
        />
      </div>
      <div className={styles.lightbox}>
        {media.type === "image" ? (
          <img src={media.src} alt={media.filename} className={styles.image} />
        ) : (
          <video src={media.src} controls className={styles.video} autoPlay />
        )}
      </div>
    </Modal>
  );
};

export default Lightbox;
export type { ILightbox };
