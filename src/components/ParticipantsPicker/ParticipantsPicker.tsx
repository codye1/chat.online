import ui from "@styles/ui.module.scss";
import styles from "./ParticipantsPicker.module.scss";
import { useState } from "react";
import useDebounce from "@hooks/useDebounce";
import { useSearchQuery } from "@api/slices/Chat/chatSlice";
import type { UserSearchPreview } from "@utils/types";
import Button from "@components/Button/Button";
import Avatar from "@components/Avatar/Avatar";
import InputWithLabel from "@components/InputWithLabel/InputWithLabel";
import ListItem from "@components/ListItem/ListItem";
import ListItemInfo from "@components/ListItem/ListItemInfo";
import getDisplayName from "@utils/helpers/getDisplayName";
import { X } from "lucide-react";

interface IParticipantsPicker {
  selectedUsers: UserSearchPreview[];
  usersInConversation?: UserSearchPreview[];
  onSelectedUsersChange: (users: UserSearchPreview[]) => void;
}

const ParticipantsPicker = ({
  selectedUsers,
  usersInConversation,
  onSelectedUsersChange,
}: IParticipantsPicker) => {
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearchValue = useDebounce(searchValue, 500);
  const { data: searchResults, isFetching } = useSearchQuery(
    { query: debouncedSearchValue, type: "users" },
    {
      skip: debouncedSearchValue.trim().length === 0,
      refetchOnMountOrArgChange: true,
    },
  );
  const isSearching = searchValue.trim().length > 0;
  const isPending = isFetching || searchValue !== debouncedSearchValue;

  return (
    <div className={styles.participantsPicker}>
      <InputWithLabel
        label="People"
        name="participants"
        placeholder="Search by nickname"
        value={searchValue}
        onChange={(e) => setSearchValue(e.target.value)}
      />
      {selectedUsers.length > 0 && (
        <ul className={styles.selectedUsers}>
          {selectedUsers.map((user) => (
            <li key={user.id}>
              <Button
                variant="soft"
                size="small"
                aria-label={`Remove ${user.nickname}`}
                onClick={() =>
                  onSelectedUsersChange(
                    selectedUsers.filter((u) => u.id !== user.id),
                  )
                }
              >
                <Avatar
                  avatarUrl={user.avatarUrl}
                  name={getDisplayName(user)}
                  size={26}
                />
                <span className={ui.truncate}>{user.nickname}</span>
                <X size={15} aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <ul className={styles.searchResults}>
        {isSearching && searchResults?.global.length ? (
          searchResults.global.map((user) => {
            if (user.type !== "user") return null;
            const isSelected = selectedUsers.some((u) => u.id === user.id);
            const isMember = !!usersInConversation?.some(
              (u) => u.id === user.id,
            );
            return (
              <ListItem
                key={user.id}
                onClick={() => {
                  if (!isSelected && !isMember) {
                    onSelectedUsersChange([...selectedUsers, user]);
                  }
                }}
              >
                <Avatar
                  avatarUrl={user.avatarUrl}
                  name={getDisplayName(user)}
                  size={40}
                  selected={isSelected || isMember}
                  selectedColor={isMember ? "var(--neutral-fill)" : undefined}
                />
                <ListItemInfo
                  title={getDisplayName(user)}
                  subtitle={
                    isMember ? "Already in the group" : `@${user.nickname}`
                  }
                />
              </ListItem>
            );
          })
        ) : (
          <ListItem className={ui.caption}>
            {!isSearching
              ? "People you find will show up here."
              : isPending
                ? "Searching…"
                : "Nobody found with that nickname."}
          </ListItem>
        )}
      </ul>
    </div>
  );
};

export default ParticipantsPicker;
