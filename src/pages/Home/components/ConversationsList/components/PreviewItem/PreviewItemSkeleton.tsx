import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import styles from "./PreviewItem.module.css";

const colors = {
  baseColor: "var(--page-2)",
  highlightColor: "var(--page-3)",
};

const PreviewItemSkeleton = () => {
  return (
    <div className={styles.skeleton}>
      <Skeleton width={48} height={48} borderRadius={15} {...colors} />
      <div>
        <Skeleton width="45%" height={16} {...colors} />
        <Skeleton width="75%" height={13} {...colors} />
      </div>
    </div>
  );
};

export default PreviewItemSkeleton;
