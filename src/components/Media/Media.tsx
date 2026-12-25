import { useState } from "react";
import clsx from "clsx";
import { ImageOff } from "lucide-react";
import Spinner from "@components/Spinner/Spinner";
import type { MessageMedia } from "@utils/types";
import ui from "@styles/ui.module.scss";
import styles from "./Media.module.scss";

/** A photo or video that shows when it is loading or could not load. */
const Media = ({ media }: { media: MessageMedia }) => {
  const [status, setStatus] = useState<"loading" | "loaded" | "failed">(
    "loading",
  );
  const onLoaded = () => setStatus("loaded");
  const onFailed = () => setStatus("failed");

  if (status === "failed") {
    return (
      <span className={clsx(ui.center, styles.status, styles.failed)}>
        <ImageOff size={32} role="img" aria-label="Could not load" />
      </span>
    );
  }

  return (
    <>
      {media.type === "image" ? (
        <img
          src={media.src}
          alt={media.filename}
          onLoad={onLoaded}
          onError={onFailed}
        />
      ) : (
        <video
          loop
          autoPlay
          muted
          playsInline
          onLoadedData={onLoaded}
          // Data saving modes stop here and wait for a tap.
          onSuspend={onLoaded}
          onError={onFailed}
        >
          <source src={media.src} type="video/mp4" onError={onFailed} />
        </video>
      )}
      {status === "loading" && (
        <span className={clsx(ui.center, ui.fade, styles.status)}>
          <Spinner size={32} />
        </span>
      )}
    </>
  );
};

export default Media;
