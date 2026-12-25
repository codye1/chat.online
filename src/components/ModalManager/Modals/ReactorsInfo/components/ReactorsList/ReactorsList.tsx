import Avatar from "@components/Avatar/Avatar";
import ui from "@styles/ui.module.scss";
import styles from "./ReactorsList.module.scss";
import formatDate from "@utils/helpers/formatDate";
import type { ReactorListItem } from "@utils/types";
import InfiniteScrolling from "@components/InfiniteScrolling/InfiniteScrolling";
import Skeleton from "react-loading-skeleton";
import getDisplayName from "@utils/helpers/getDisplayName";
import ListItem from "@components/ListItem/ListItem";
import ListItemInfo from "@components/ListItem/ListItemInfo";
import { useAppDispatch } from "@hooks/hooks";
import { pushModal } from "@redux/global";

interface IReactorsList {
  tab: string;
  reactors: ReactorListItem[] | undefined;
  onBottomReached?: () => void;
  hasMore: boolean;
  isLoading: boolean;
}

const SKELETON_COUNT = 3;

const skeletonColors = {
  baseColor: "var(--page-2)",
  highlightColor: "var(--page-3)",
};

const ReactorSkeleton = () => (
  <ListItem>
    <Skeleton circle width={44} height={44} {...skeletonColors} />
    <div className={ui.grow}>
      <Skeleton width="60%" {...skeletonColors} />
      <Skeleton width="40%" {...skeletonColors} />
    </div>
  </ListItem>
);

const ReactorsList = ({
  reactors,
  isLoading,
  onBottomReached,
  tab,
  hasMore,
}: IReactorsList) => {
  const dispatch = useAppDispatch();

  if (isLoading) {
    return (
      <ul className={styles.reactorsList}>
        {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
          <ReactorSkeleton key={i} />
        ))}
      </ul>
    );
  }

  if (!reactors?.length) {
    return <p className={ui.listText}>No reactions yet.</p>;
  }
  return (
    <InfiniteScrolling
      items={reactors}
      className={styles.reactorsList}
      renderItem={(reactor) => (
        <ListItem
          key={reactor.reaction.id}
          onClick={() => {
            dispatch(pushModal({ type: "otherUser", userPreview: reactor }));
          }}
        >
          <Avatar
            avatarUrl={reactor.avatarUrl}
            name={getDisplayName(reactor)}
            size={44}
          />
          <ListItemInfo
            title={getDisplayName(reactor)}
            subtitle={formatDate(reactor.reaction.createdAt)}
          />
          <div className={styles.reactionContent}>
            {reactor.reaction.content}
          </div>
        </ListItem>
      )}
      listId={tab}
      hasMore={hasMore}
      onBottomReached={onBottomReached ?? (() => {})}
    />
  );
};

export default ReactorsList;
