import { getUserId, serverApi } from "@/app/lib/actions";
import ConversationDetail from "@/app/components/inbox/ConversationDetail";

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getUserId();
  if (!userId) return <p>Please log in to read messages.</p>;
  const conversation = await serverApi.get(`/api/chat/${id}/`);
  return <main className="mx-auto max-w-5xl px-6 pb-6">
    <ConversationDetail conversation={conversation} userId={userId} />
  </main>;
}
