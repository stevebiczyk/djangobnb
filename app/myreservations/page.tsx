"use client";

import { WriteReview } from "@/app/components/properties/Reviews";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import api from "@/app/services/apiService";
import { money, type Trip } from "@/app/lib/booking";

const groups = ["upcoming", "current", "past", "cancelled", "review"] as const;

export default function Trips() {
  const [trips, setTrips] = useState<Trip[] | null>(null);
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/api/properties/reservations/mine/")
      .then(data => { if (active) setTrips(data); })
      .catch(reason => { if (active) setError(reason.message); });
    return () => { active = false; };
  }, []);

  async function cancel(id: string) {
    setPending(true);
    setError("");
    setNotice("");
    try {
      const data = await api.post("/api/properties/reservations/" + id + "/cancel/", {});
      setTrips(rows => rows && rows.map(row => row.id === id ? data.reservation : row));
      setConfirm("");
      setNotice("Booking cancelled. You can find it in your cancelled trips.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Please try again.");
    } finally {
      setPending(false);
    }
  }

  return <main className="workspace mx-auto max-w-4xl px-6 pb-12">
    <h1 className="text-3xl font-bold mb-3">My trips</h1>
    <p role="status">{notice}</p>
    {error && <p role="alert" className="text-rose-800">{error}</p>}
    {!trips && !error && <p>Loading trips…</p>}
    {trips?.length === 0 && <Link className="underline" href="/">Find your first stay</Link>}
    {groups.map(group => {
      const rows = trips?.filter(t => t.status === group).sort((a, b) =>
        (group === "upcoming" ? 1 : -1) * a.start_date.localeCompare(b.start_date));
      if (!rows?.length) return null;
      return <section key={group} aria-label={group} className="mt-8 space-y-4">
        <h2 className="font-semibold text-xl capitalize">{group === "review" ? "Under review" : group}</h2>
        {rows.map(t => <article key={t.id} className="rounded-2xl border border-gray-200 overflow-hidden sm:flex">
          {t.property.image_url && <Image alt="" width={240} height={200} src={t.property.image_url}
            className="object-cover w-full h-48 sm:h-auto sm:w-60" />}
          <div className="p-5 space-y-2">
            <h3 className="text-lg font-bold">{t.property.published ?
              <Link href={"/properties/" + t.property.id}>{t.property.title}</Link> : t.property.title}</h3>
            <p>{t.start_date} – {t.end_date} · Guests {t.guests}</p>
            {t.total_price && t.nightly_rate && t.fee &&
              <p>{t.number_of_nights} × {money(t.nightly_rate, t.currency)} + {money(t.fee, t.currency)} fee
                <strong> · {money(t.total_price, t.currency)} {t.currency}</strong></p>}
            <p className="text-xs text-gray-500 break-all">Reference {t.id}</p>
            {group === "past" && <WriteReview tripId={t.id} reviewed={t.reviewed} />}
            {group === "upcoming" && <>
              <p className="text-sm">Free cancellation before check-in day ({t.stay_timezone}).</p>
              {confirm === t.id ? <div className="space-x-4">
                <button disabled={pending} className="font-bold text-rose-700" onClick={() => cancel(t.id)}>Confirm cancellation</button>
                <button disabled={pending} className="underline" onClick={() => setConfirm("")}>Keep trip</button>
              </div> : <button disabled={pending} className="underline" onClick={() => setConfirm(t.id)}>Cancel booking</button>}
            </>}
          </div>
        </article>)}
      </section>;
    })}
  </main>;
}
