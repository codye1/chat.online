import Cropper from "react-easy-crop";
import Button from "@components/Button/Button";
import type { Area } from "react-easy-crop";
import getCroppedImg from "@utils/helpers/getCroppedImg";
import { useState } from "react";
import { ModalActions } from "@components/Modal/ModalLayout";
import Modal from "@components/Modal/Modal";
import ui from "@styles/ui.module.scss";
import styles from "./AvatarWithUploader.module.scss";
import Avatar from "@components/Avatar/Avatar";
import {
  useUploadImageMutation,
  type UploadMediaResponse,
} from "@api/slices/mediaSlice";
import AvatarUploader from "@components/AvatarUploader/AvatarUploader";
import ErrorsList from "@components/ErrorsList/ErrorsList";
import clsx from "clsx";

interface IAvatarWithUploader {
  onUpload: (result: UploadMediaResponse) => void;
  size?: number;
  name?: string;
  defaultAvatarUrl?: string | null;
  fullSizeUploader?: boolean;
}

const AvatarWithUploader = ({
  onUpload,
  size,
  name,
  defaultAvatarUrl = null,
  fullSizeUploader,
}: IAvatarWithUploader) => {
  const [loadedImage, setLoadedImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [uploadImage, { isLoading: isUploading, isError, reset }] =
    useUploadImageMutation();
  const onCropComplete = (_croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const handleSaveCroppedImage = async () => {
    if (!loadedImage || !croppedAreaPixels) return;

    try {
      const croppedImageBase64 = await getCroppedImg(
        loadedImage,
        croppedAreaPixels,
      );

      const result = await uploadImage(croppedImageBase64).unwrap();

      onUpload(result);
      setLoadedImage(null);
    } catch (error) {
      console.error("Error uploading image:", error);
    }
  };
  return (
    <>
      <Avatar avatarUrl={defaultAvatarUrl} name={name} size={size}>
        <AvatarUploader
          className={
            fullSizeUploader && !defaultAvatarUrl
              ? styles.fullSize
              : styles.avatarUploader
          }
          onLoaded={({ src }) => {
            setCrop({ x: 0, y: 0 });
            setZoom(1);
            reset();
            setLoadedImage(src);
          }}
        />
      </Avatar>
      {loadedImage && (
        <Modal wide onClickOutside={() => setLoadedImage(null)}>
          <div className={styles.cropperWrapper}>
            <Cropper
              image={loadedImage}
              crop={crop}
              zoom={zoom}
              aspect={1}
              classes={{ cropAreaClassName: styles.cropArea }}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>

          <div className={clsx(ui.stack, styles.cropperFooter)}>
            {isError && (
              <ErrorsList errors="The photo was not uploaded. Check your connection and try again." />
            )}
            <ModalActions>
              <Button
                variant="quiet"
                onClick={() => setLoadedImage(null)}
                disabled={isUploading}
              >
                Cancel
              </Button>
              <Button onClick={handleSaveCroppedImage} isLoading={isUploading}>
                Save photo
              </Button>
            </ModalActions>
          </div>
        </Modal>
      )}
    </>
  );
};

export default AvatarWithUploader;
