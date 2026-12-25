import Modal from "@components/Modal/Modal";
import type { UserPreview } from "@utils/types";
import ui from "@styles/ui.module.scss";
import { useAppDispatch } from "@hooks/hooks";
import { closeModal, setConversation, setRecipient } from "@redux/global";
import getDisplayName from "@utils/helpers/getDisplayName";
import ViewHeader from "@components/ViewModalConstructor/ViewHeader/ViewHeader";
import ViewBody from "@components/ViewModalConstructor/ViewBody/ViewBody";
import ViewDetail from "@components/ViewModalConstructor/ViewDetail/ViewDetail";
import Avatar from "@components/Avatar/Avatar";
import { useGetUserQuery } from "@api/slices/userSlice";
import getOnlineStatus from "@utils/helpers/getOnlineStatus";
import ViewHeaderButton from "@components/ViewModalConstructor/ViewHeaderButton/ViewHeaderButton";
import { AtSign, Info, Mail, MessageCircle } from "lucide-react";
import { useGetConversationQuery } from "@api/slices/Chat/chatSlice";
import DirectConversationButtons from "./components/DirectConversationButtons/DirectConversationButtons";

interface IOtherUserModal {
  userPreview: UserPreview;
  canGoBack?: boolean;
}

const OtherUserModal = ({ userPreview, canGoBack }: IOtherUserModal) => {
  const dispatch = useAppDispatch();
  const { data } = useGetUserQuery(userPreview.id, {
    refetchOnMountOrArgChange: true,
  });

  const { data: conversation } = useGetConversationQuery(
    {
      recipientId: null,
      conversationId: data?.directConversationId || null,
    },
    {
      skip: !data?.directConversationId,
      refetchOnMountOrArgChange: true,
    },
  );

  return (
    <Modal
      onClickOutside={() => dispatch(closeModal())}
      closeButton
      backButton={canGoBack}
    >
      <ViewHeader>
        <Avatar
          avatarUrl={userPreview.avatarUrl}
          name={getDisplayName(userPreview)}
          size={104}
        />
        <div>
          <h2>{getDisplayName(userPreview)}</h2>
          <p className={ui.caption}>
            {getOnlineStatus((data?.user ?? userPreview).lastSeenAt)}
          </p>
        </div>
        <div className={ui.buttons}>
          <ViewHeaderButton
            title="Message"
            icon={MessageCircle}
            onClick={() => {
              dispatch(closeModal());

              if (data?.directConversationId) {
                dispatch(
                  setConversation({
                    conversationId: data?.directConversationId,
                  }),
                );
              }

              if (!data?.directConversationId) {
                dispatch(setRecipient({ recipientId: userPreview.id }));
              }
            }}
          />
          {conversation && (
            <DirectConversationButtons conversation={conversation} />
          )}
        </div>
      </ViewHeader>
      <ViewBody>
        {data && data.user.biography && (
          <ViewDetail icon={Info} label="Bio" value={data.user.biography} />
        )}
        <ViewDetail
          icon={AtSign}
          label="Nickname"
          value={`@${userPreview.nickname}`}
        />
        {data && (
          <ViewDetail icon={Mail} label="Email" value={data.user.email} />
        )}
      </ViewBody>
    </Modal>
  );
};

export default OtherUserModal;
export type { IOtherUserModal };
