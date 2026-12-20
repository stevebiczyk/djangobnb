import Link from "next/link";
import type { ConversationType } from "@/app/inbox/page";

export default function Conversation({conversation,userId}:{conversation:ConversationType;userId:string}) {
  const other = conversation.participants.find(p=>p.id!==userId);
  return <Link className="flex items-center justify-between rounded-xl border border-gray-200 px-6 py-5 hover:bg-rose-50"
    href={"/inbox/"+conversation.id}>
    <strong>{other?.name || "Member"}</strong>
    <span className="text-sm text-gray-600">{conversation.modified_at.slice(0,10)} →</span>
  </Link>;
}
