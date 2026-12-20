"use client";

import { useState, type FormEvent } from "react";
import api, { ApiError } from "@/app/services/apiService";
import useLoginModal from "@/app/hooks/useLoginModal";

const sendButton="bg-rose-600 text-white font-semibold px-4 py-2 rounded-xl disabled:opacity-60";

export function WriteReview({tripId,reviewed}:{tripId:string;reviewed:boolean}) {
  const [done,setDone]=useState(reviewed);
  const [open,setOpen]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data=Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    try {
      await api.post("/api/properties/reservations/"+tripId+"/review/",data);
      setDone(true);
    } catch(reason) {
      if(reason instanceof ApiError && reason.status===409) setDone(true);
      else setError(reason instanceof Error ? reason.message : "Please try again.");
    } finally { setBusy(false); }
  }
  if(done) return <p role="status" className="text-sm text-emerald-800">Review submitted</p>;
  if(!open) return <button className="font-semibold underline" onClick={()=>setOpen(true)}>Write a review</button>;
  return <form onSubmit={submit} className="space-y-3">
    <label className="block">Rating
      <select required className="ml-3 p-2 rounded-lg border" name="rating" defaultValue="">
        <option value="" disabled>Select stars</option>
        {[5,4,3,2,1].map(n=><option value={n} key={n}>{n} / 5</option>)}
      </select>
    </label>
    <label className="block">Your review
      <textarea name="body" required maxLength={2000} rows={3} className="w-full block p-3 border rounded-xl" />
    </label>
    <p className="text-xs text-gray-600">Public with your profile name. One review per stay.</p>
    {error && <p role="alert">{error}</p>}
    <button disabled={busy} className={sendButton}>Submit review</button>
    <button type="button" disabled={busy} onClick={()=>setOpen(false)} className="ml-4 underline">Cancel</button>
  </form>;
}

type Review={id:string;rating:number;body:string;author:string;created_at:string};
function Report({id}:{id:string}) {
  const [open,setOpen]=useState(false);
  const [done,setDone]=useState(false);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const login=useLoginModal();
  if(done) return <p role="status">Report received for moderation.</p>;
  if(!open) return <button onClick={()=>setOpen(true)} className="text-sm underline">Report review</button>;
  return <form className="my-3 space-y-2" onSubmit={async e=>{
    e.preventDefault();
    const data=Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    try {
      await api.post("/api/properties/reviews/"+id+"/report/",data);
      setDone(true);
    } catch(reason) {
      if(reason instanceof ApiError && reason.status===401) login.openModal();
      else setError(reason instanceof Error ? reason.message : "Please retry.");
    } finally { setBusy(false); }
  }}>
    <label>Reason for reporting
      <textarea name="reason" required maxLength={500} className="p-2 w-full block border rounded-xl" />
    </label>
    {error && <p role="alert">{error}</p>}
    <button className={sendButton} disabled={busy}>Send report</button>
    <button type="button" className="ml-4 underline" onClick={()=>setOpen(false)}>Cancel</button>
  </form>;
}

export default function Reviews({rating,reviews}:{rating:number|null;reviews:Review[]}) {
  return <section className="mt-7 pt-6 border-t">
    <h2 className="text-xl font-semibold">{rating ? "★ "+rating.toFixed(1)+" · " : ""}
      {reviews.length ? reviews.length+(reviews.length===1?" review":" reviews") : "No reviews yet"}</h2>
    {reviews.map(r=><article className="py-5 border-b space-y-2" key={r.id}>
      <p><strong>{r.author}</strong> · {r.rating}/5 · {r.created_at.slice(0,10)}</p>
      <p className="whitespace-pre-wrap break-words">{r.body}</p>
      <Report id={r.id} />
    </article>)}
  </section>;
}
