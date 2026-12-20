import { getUserId } from "../lib/actions";
import { serverApi as apiService } from "@/app/lib/actions";
import Conversation from "../components/inbox/Conversation";

export type UserType = {
  id: string;
  name: string;
  avatar_url: string;
};

export type ConversationType = {
  id: string;
  participants: UserType[];
  modified_at: string;
};

const InboxPage = async () => {
  const userId = await getUserId();
  if (!userId) {
    return (
      <main className="workspace max-w-[1500px] mx-auto px-6 py-12">
        <p>You need to be authenticated...</p>
      </main>
    );
  }

  const conversations = await apiService.get("/api/chat/");

  return (
    <main className="workspace max-w-4xl mx-auto px-6 pb-6 space-y-4">
      <h1 className="my-6 mb-6 text-2xl">My Inbox</h1>
      {!conversations.length && <p>No conversations yet. Select Contact host on a listing to start one.</p>}
      {conversations.map((conversation: ConversationType) => {
        return (
          <Conversation
            userId={userId}
            key={conversation.id}
            conversation={conversation}
          />
        );
      })}
    </main>
  );
};
export default InboxPage;
