import ui from "@styles/ui.module.scss";
import styles from "./AvatarUploader.module.scss";
import InputFile, { type LoadedFile } from "@components/InputFile/InputFile";
import { Camera } from "lucide-react";
import clsx from "clsx";

interface IAvatarUploader {
  onLoaded: ({ src }: LoadedFile) => void;
  className?: string;
}

const AvatarUploader = ({ onLoaded, className }: IAvatarUploader) => {
  return (
    <span className={clsx(ui.accent, ui.center, styles.uploader, className)}>
      <Camera size={20} aria-hidden />
      <InputFile allow={["image"]} onLoaded={onLoaded} label="Choose a photo" />
    </span>
  );
};

export default AvatarUploader;
