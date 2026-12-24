import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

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
    <div
      style={{
        margin: "4px 0",
        maxWidth: "50%",
        marginLeft: alignRight ? "auto" : 0,
      }}
    >
      <Skeleton
        width={width}
        height={height}
        borderRadius={16}
        baseColor="var(--bubble-in)"
        highlightColor="var(--page-2)"
      />
    </div>
  );
};

export default MessageSkeleton;
