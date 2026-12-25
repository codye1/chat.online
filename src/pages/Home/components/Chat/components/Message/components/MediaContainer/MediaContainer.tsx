import clsx from "clsx";
import Media from "@components/Media/Media";
import type { MessageMedia } from "@utils/types";
import ui from "@styles/ui.module.scss";
import styles from "./MediaContainer.module.scss";
import { useAppDispatch } from "@hooks/hooks";
import { openModal } from "@redux/global";

interface IMediaContainer {
  mediaItems: MessageMedia[];
  onMediaItemContextMenu: (
    e: React.MouseEvent<HTMLDivElement>,
    media: MessageMedia,
  ) => void;
}

const MediaContainer = ({
  mediaItems,
  onMediaItemContextMenu,
}: IMediaContainer) => {
  const dispatch = useAppDispatch();
  const onMediaClick = (media: MessageMedia) => {
    dispatch(openModal({ type: "lightbox", media }));
  };

  return (
    <div className={clsx(ui.photos, styles.mediaContainer)}>
      {mediaItems.map((media) => (
        <div
          key={media.id}
          onClick={() => onMediaClick(media)}
          onContextMenu={(e) => {
            e.preventDefault();
            onMediaItemContextMenu(e, media);
          }}
          data-media-id={media.id}
        >
          <Media media={media} />
        </div>
      ))}
    </div>
  );
};

export default MediaContainer;
