import vwToPx from "@utils/helpers/vwToPx";
import ui from "@styles/ui.module.scss";
import styles from "./ConversationsList.module.scss";
import Input from "@components/Input/Input";
import { useState } from "react";
import AllConversations from "./components/AllConversations/AllConversations";
import {
  useConversationsQuery,
  useSearchQuery,
} from "@api/slices/Chat/chatSlice";
import SearchMenu from "./components/SearchMenu/SearchMenu";
import ResizableSection from "@components/ResizableSection/ResizableSection";
import ArchivedConversations from "./components/ArchivedConversations/ArchivedConversations";
import ConversationFoldersList from "./components/ConversationFoldersList/ConversationFoldersList";
import Sidebar from "../Sidebar/Sidebar";
import IconButton from "@components/IconButton/IconButton";
import useDebounce from "@hooks/useDebounce";
import { useAppSelector } from "@hooks/hooks";
import { ArrowLeft, Search, X } from "lucide-react";
import clsx from "clsx";
export type views = "CONVERSATIONS" | "SEARCH" | "ARCHIVED";

const ConversationsList = () => {
  const conversationListOpen = useAppSelector(
    (state) => state.global.conversationsListOpen,
  );
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const { currentData: searchResults, isFetching: isSearching } =
    useSearchQuery(
      { query: debouncedSearch },
      {
        skip: debouncedSearch.trim().length === 0,
        refetchOnMountOrArgChange: true,
      },
    );
  const { data: conversationsState } = useConversationsQuery();
  const [view, setView] = useState<views>("CONVERSATIONS");
  const [selectedFolderId, setSelectedFolderId] = useState("ACTIVE");

  // The open folder can be deleted; its tab is gone, so show all chats.
  const activeFolderId = conversationsState.folders.some(
    (folder) => folder.id === selectedFolderId,
  )
    ? selectedFolderId
    : "ACTIVE";

  const onCloseClick = () => {
    setView("CONVERSATIONS");
    setSearch("");
  };

  return (
    <ResizableSection
      defaultWidth={Math.min(Math.max(vwToPx(33), 372), 500)}
      minWidth={Math.max(vwToPx(22), 340)}
      maxWidth={Math.max(vwToPx(42), 400)}
      className={clsx(
        styles.conversationsList,
        !conversationListOpen && ui.wideOnly,
      )}
    >
      <Sidebar>
        <ConversationFoldersList
          onFolderClick={(id: string) => {
            setSelectedFolderId(id);
            setView("CONVERSATIONS");
          }}
          activeFolder={view === "ARCHIVED" ? "ARCHIVED" : activeFolderId}
          folders={conversationsState.folders}
        />
      </Sidebar>
      <div className={clsx(ui.grow, styles.sheet)}>
        {view === "ARCHIVED" ? (
          <div className={ui.bar}>
            <IconButton
              icon={ArrowLeft}
              label="Back to all chats"
              onClick={() => setView("CONVERSATIONS")}
            />
            <h2>Archived chats</h2>
          </div>
        ) : (
          <div className={clsx(ui.bar, styles.searchWrapper)}>
            <Search
              size={20}
              className={clsx(ui.soft, styles.searchIcon)}
              aria-hidden
            />
            <Input
              label="Search chats and people"
              hideLabel
              className={clsx(ui.grow, styles.searchInput)}
              placeholder="Search"
              type="text"
              name="search"
              autoComplete="off"
              onFocusChange={(isFocused) => {
                if (isFocused) {
                  setView("SEARCH");
                } else {
                  setView("CONVERSATIONS");
                }
                setSearch("");
              }}
              trackValue={{
                value: search,
                onChange: (e) => setSearch(e.target.value),
              }}
            />
            {view === "SEARCH" && (
              <IconButton
                icon={X}
                label="Close search"
                className={styles.closeSearch}
                onClick={onCloseClick}
              />
            )}
          </div>
        )}
        {(() => {
          switch (view) {
            case "SEARCH":
              return (
                <SearchMenu
                  searchResults={
                    // Older results stay only while the query is being extended.
                    search.startsWith(debouncedSearch)
                      ? searchResults
                      : undefined
                  }
                  query={search}
                  isSearching={isSearching || search !== debouncedSearch}
                />
              );
            case "CONVERSATIONS":
              return (
                <AllConversations
                  setView={setView}
                  activeFolderId={activeFolderId}
                />
              );
            case "ARCHIVED":
              return <ArchivedConversations />;
            default:
              return null;
          }
        })()}
      </div>
    </ResizableSection>
  );
};

export default ConversationsList;
