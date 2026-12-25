import clsx from "clsx";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import ui from "@styles/ui.module.scss";
import styles from "./PreviewItem.module.scss";

const colors = {
  baseColor: "var(--page-2)",
  highlightColor: "var(--page-3)",
};

const PreviewItemSkeleton = () => {
  return (
    <div className={clsx(ui.row, ui.listText, styles.skeleton)}>
      <Skeleton
        width={48}
        height={48}
        borderRadius="var(--radius-avatar)"
        {...colors}
      />
      <div className={ui.grow}>
        <Skeleton width="45%" height="var(--text-lg)" {...colors} />
        <Skeleton width="75%" height="var(--text-sm)" {...colors} />
      </div>
    </div>
  );
};

export default PreviewItemSkeleton;
