import clsx from "clsx";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import ui from "@styles/ui.module.scss";
import styles from "./Message.module.scss";

const MessageSkeleton = ({
  alignRight,
  height,
  width,
}: {
  alignRight: boolean;
  height: number;
  width: number;
}) => {
  return (
    <div className={clsx(ui.buttons, alignRight && styles.sentByCurrentUser)}>
      <Skeleton
        width={width}
        height={height}
        borderRadius="var(--radius-lg)"
        baseColor="var(--bubble-in)"
        highlightColor="var(--page-2)"
      />
    </div>
  );
};

export default MessageSkeleton;
