"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import useLoginModal from "@/app/hooks/useLoginModal";
import api from "@/app/services/apiService";

export default function ContactButton({hostId, userId}:{hostId:string;userId:string|null}) {
  const login=useLoginModal();
  const router=useRouter();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  if (hostId===userId) return null;
  async function contact() {
    if (!userId) return login.openModal();
    setBusy(true);
    try {
      const room=await api.post("/api/chat/contact/"+hostId+"/",{});
      router.push("/inbox/"+room.id);
    } catch(reason) {
      setError(reason instanceof Error ? reason.message : "Could not contact the host.");
    } finally {setBusy(false);}
  }
  return <div className="my-4">
    <button onClick={contact} disabled={busy} className="px-5 py-3 rounded-xl border font-semibold hover:bg-gray-100">Contact host</button>
    {error && <p role="alert">{error}</p>}
  </div>;
}
