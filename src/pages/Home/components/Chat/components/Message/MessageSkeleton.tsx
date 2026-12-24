import clsx from "clsx";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import styles from "./MessageSkeleton.module.scss";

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
    <div className={clsx(styles.skeleton, { [styles.alignRight]: alignRight })}>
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
