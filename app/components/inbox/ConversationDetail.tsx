"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import api, { ApiError } from "@/app/services/apiService";
import type { ConversationType } from "@/app/inbox/page";

type Message = {id:string; created_by:string; body:string; created_at:string};
type Thread = ConversationType & {messages:Message[]};

export default function ConversationDetail({conversation,userId}:{conversation:Thread;userId:string}) {
  const path = "/api/chat/" + conversation.id + "/";
  const other = conversation.participants.find(p=>p.id!==userId)?.name || "Member";
  const [messages,setMessages]=useState(conversation.messages);
  const [status,setStatus]=useState("Connecting…");
  const [draft,setDraft]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const request = useRef("");
  const log = useRef<HTMLDivElement>(null);

  useEffect(()=>{
    if (log.current) log.current.scrollTop=log.current.scrollHeight;
  },[messages.length]);

  useEffect(()=>{
    let disposed=false;
    let socket: WebSocket | undefined;
    let timer: ReturnType<typeof setTimeout>;
    let delay=1000;
    let generation=0;
    function merge(incoming:Message[]) {
      setMessages(current=>{
        const map=new Map(current.map(m=>[m.id,m]));
        for (const m of incoming) map.set(m.id,m);
        return [...map.values()].sort((a,b)=>a.created_at.localeCompare(b.created_at)||a.id.localeCompare(b.id));
      });
    }
    async function reload() {
      const seq=++generation;
      try {
        const room:Thread=await api.get(path);
        if (!disposed && seq===generation) {
          merge(room.messages);
          setStatus(socket?.readyState===WebSocket.OPEN ? "Live" : "Reconnecting…");
        }
        return true;
      } catch (reason) {
        if (disposed) return false;
        if (reason instanceof ApiError && [401,403,404].includes(reason.status)) {
          setMessages([]);
          setStatus("Conversation unavailable");
          disposed=true;
          socket?.close();
          return false;
        }
        setStatus("Offline · retrying");
        return false;
      }
    }
    function connect() {
      if (disposed) return;
      const host=(process.env.NEXT_PUBLIC_API_HOST || location.origin).replace(/^http/,"ws");
      socket=new WebSocket(host+"/ws/chat/"+conversation.id+"/");
      socket.onopen=()=>{ delay=1000; void reload(); };
      socket.onmessage=()=>{ void reload(); };
      socket.onclose=()=>{
        if (disposed) return;
        setStatus("Reconnecting…");
        timer=setTimeout(async()=>{
          await reload();
          connect();
        },delay);
        delay=Math.min(30000, delay*2);
      };
    }
    connect();
    // Covers missed notifications and refreshes the access cookie via the Next proxy.
    const sync=()=>{ if (!disposed) void reload(); };
    const poll=setInterval(sync,30000);
    window.addEventListener("online",sync);
    window.addEventListener("focus",sync);
    return ()=>{
      disposed=true;
      clearTimeout(timer);
      clearInterval(poll);
      window.removeEventListener("online",sync);
      window.removeEventListener("focus",sync);
      socket?.close();
    };
  },[conversation.id,path]);

  async function send() {
    if (busy || !draft.trim()) return;
    setBusy(true);
    setError("");
    request.current ||= crypto.randomUUID();
    try {
      const sent:Message=await api.post(path,{body:draft.trim(),request_id:request.current});
      setMessages(old=>old.some(m=>m.id===sent.id) ? old : [...old,sent]);
      setDraft("");
      request.current="";
    } catch(reason) {
      setError(reason instanceof Error ? reason.message : "Send failed. Please retry.");
    } finally { setBusy(false); }
  }

  return <section className="mx-auto max-w-3xl">
    <Link href="/inbox" className="text-sm underline">All messages</Link>
    <header className="flex items-center justify-between py-4">
      <h1 className="text-xl font-bold">{other}</h1>
      <span role="status" className="text-sm text-gray-600">{status}</span>
    </header>
    <div ref={log} role="log" aria-label="Message history" tabIndex={0}
      className="h-[48dvh] overflow-y-auto p-4 border rounded-2xl border-gray-200 space-y-4">
      {!messages.length && <p className="text-gray-500 text-center py-10">No messages yet.</p>}
      {messages.map(m=><div key={m.id} className={"max-w-[85%] w-fit px-4 py-3 rounded-2xl "+
        (m.created_by===userId ? "ml-auto bg-rose-50" : "bg-gray-100")}>
        <p className="font-semibold text-xs">{m.created_by===userId?"You":other}</p>
        <p className="whitespace-pre-wrap break-words">{m.body}</p>
        <time suppressHydrationWarning className="text-xs text-gray-600" dateTime={m.created_at}>
          {new Date(m.created_at).toLocaleString()}
        </time>
      </div>)}
    </div>
    {error && <p role="alert">{error}</p>}
    <form className="flex gap-2 mt-4" onSubmit={e=>{e.preventDefault();void send();}}>
      <input aria-label="Message" className="min-w-0 grow p-3 rounded-xl border border-gray-300"
        autoComplete="off" value={draft} maxLength={2000} placeholder="Write a message"
        disabled={busy || status==="Conversation unavailable"}
        onChange={e=>{setDraft(e.target.value);request.current="";}} />
      <button disabled={busy || !draft.trim() || status==="Conversation unavailable"}
        className="rounded-xl px-5 bg-rose-600 disabled:bg-gray-400 text-white font-semibold">Send</button>
    </form>
  </section>;
}
