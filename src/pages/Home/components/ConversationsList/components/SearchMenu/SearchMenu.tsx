import ListItem from "@components/ListItem/ListItem";
import { useAppDispatch } from "@hooks/hooks";
import { setConversation, setRecipient } from "@redux/global";
import PreviewItem from "../PreviewItem/PreviewItem";
import type { SearchResponse } from "@utils/types";
import ui from "@styles/ui.module.scss";
import { useConversationsQuery } from "@api/slices/Chat/chatSlice";
import connectToConversation from "@utils/socket/actions/conversationActions/connectToConversation";

interface ISearchMenu {
  searchResults?: SearchResponse;
  query: string;
  isSearching: boolean;
}

const SearchMenu = ({ searchResults, query, isSearching }: ISearchMenu) => {
  const dispatch = useAppDispatch();
  const { data: conversationsState } = useConversationsQuery();

  if (query.trim().length === 0) {
    return (
      <p className={ui.listText}>
        Type a chat name, or a nickname to find someone new.
      </p>
    );
  }

  if (
    !searchResults ||
    (searchResults.conversations.length === 0 &&
      searchResults.global.length === 0)
  ) {
    return (
      <p className={ui.listText}>
        {!searchResults || isSearching
          ? "Searching…"
          : `Nothing found for “${query}”.`}
      </p>
    );
  }

  const onMouseDown = (newConversationId: string) => {
    connectToConversation([newConversationId]);
    dispatch(setConversation({ conversationId: newConversationId }));
  };

  const onUserClick = (recipientId: string) => {
    const existingConversation = Object.values(
      conversationsState?.byId || {},
    ).find(
      (conv) =>
        conv.type === "DIRECT" && conv.otherParticipant.id === recipientId,
    );

    if (existingConversation) {
      connectToConversation([existingConversation.id]);
      dispatch(setConversation({ conversationId: existingConversation.id }));
    } else {
      dispatch(setRecipient({ recipientId }));
    }
  };

  return (
    <ul className={ui.list}>
      {searchResults.conversations.map((item) => (
        <PreviewItem
          key={item.id}
          avatarUrl={item.avatarUrl}
          title={item.title}
          description={item.lastMessage?.text ?? ""}
          meta={{
            lastMessageTime: item.lastMessage?.createdAt.toString() || "",
            unreadMessagesCount: item.unreadMessages,
          }}
          onMouseDown={() => onMouseDown(item.id)}
        />
      ))}

      {searchResults.global.length > 0 && (
        <>
          <ListItem className={ui.caption}>People</ListItem>
          {searchResults.global.map((global) => {
            if (global.type === "user") {
              return (
                <PreviewItem
                  key={global.id}
                  avatarUrl={global.avatarUrl}
                  title={global.nickname}
                  description={"@" + global.nickname}
                  onMouseDown={() => onUserClick(global.id)}
                />
              );
            }
          })}
        </>
      )}
    </ul>
  );
};

export default SearchMenu;
