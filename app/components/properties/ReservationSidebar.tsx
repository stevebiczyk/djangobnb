"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Calendar, { emptyDates, type Dates } from "../forms/Calendar";
import api, { ApiError } from "@/app/services/apiService";
import useLoginModal from "@/app/hooks/useLoginModal";
import { money, type Trip } from "@/app/lib/booking";

type Home = {
  id: string; landlord: { id: string }; guests: number;
  price: string; currency: string; today: string; timezone: string;
};
type Quote = {
  nightly_rate: string; currency: string; number_of_nights: number;
  fee: string; total_price: string; quote: string; request_id: string;
};
type Block = Dates & { id: string };

export default function ReservationSidebar({ property, userId, initial, party }: { property: Home; initial?: Dates; party:number; userId: string | null }) {
  const login = useLoginModal();
  const owner = property.landlord.id === userId;
  const base = "/api/properties/" + property.id + "/";
  const [dates, setDates] = useState(initial ?? emptyDates);
  const [guests, setGuests] = useState(party);
  const [occupied, setOccupied] = useState<Dates[] | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [receipt, setReceipt] = useState<Trip | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [revision, refresh] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([api.get(base + "reservations/"), owner ? api.get(base + "blocks/") : []])
      .then(([ranges, list]) => {
        if (active) { setOccupied(ranges); setBlocks(list); }
      }).catch(() => { if (active) setError("Could not load availability."); });
    return () => { active = false; };
  }, [base, owner, revision]);

  useEffect(() => {
    if (owner || !dates.end_date || !occupied) return;
    let active = true;
    api.post(base + "quote/", { ...dates, guests }).then(data => {
      if (active) setQuote({ ...data, request_id: crypto.randomUUID() });
    }).catch(reason => {
      if (!active) return;
      setError(reason.message);
      if (reason instanceof ApiError && reason.status === 409) {
        setDates(emptyDates);
        setOccupied(null);
        refresh(r => r + 1);
      }
    });
    return () => { active = false; };
  }, [base, owner, dates, guests, occupied]);

  function choose(next: Dates) {
    setError("");
    setDates(next);
    setQuote(null);
  }

  function reload() {
    setOccupied(null);
    setQuote(null);
    refresh(r => r + 1);
  }

  async function submit(release?: string) {
    if (!userId) return login.openModal();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (owner) {
        if (release) await api.post(base + "blocks/" + release + "/release/", {});
        else await api.post(base + "blocks/", dates);
      } else if (quote) {
        const data = await api.post(base + "booking/", {
          ...dates, guests, quote: quote.quote, request_id: quote.request_id,
        });
        setReceipt(data.reservation);
      }
      choose(emptyDates);
      reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Please try again.");
      if (reason instanceof ApiError && reason.status === 409) {
        if (owner) setDates(emptyDates);
        reload();
      }
    } finally {
      setBusy(false);
    }
  }

  const rate = quote?.nightly_rate ?? property.price;
  const currency = quote?.currency ?? property.currency;
  return (
    <aside id="availability" tabIndex={-1} className="lg:col-span-2 self-start rounded-2xl border border-gray-200 p-4 sm:p-6 shadow-lg">
      {receipt ? <div role="status" className="space-y-3">
        <h2 className="text-xl font-bold">Booking confirmed</h2>
        <p>{receipt.start_date} – {receipt.end_date} · Guests {receipt.guests}</p>
        <p>{money(receipt.total_price!, receipt.currency)} · No payment taken</p>
        <p className="text-xs break-all">Reference {receipt.id}</p>
        <Link className="block font-bold underline" href="/myreservations">View my trips</Link>
        <button className="underline" onClick={() => setReceipt(null)}>Choose another stay</button>
      </div> : <>
        <h2 className="text-xl font-semibold">{owner ? "Manage availability" :
          <>{money(rate, currency)} <span className="font-normal text-sm">per night</span></>}</h2>
        {error && <p role="alert" className="text-rose-800 mt-3">{error}{" "}
          {!occupied && <button onClick={() => { setError(""); reload(); }} className="underline">Retry</button>}
        </p>}
        {!occupied ? !error && <p>Loading availability…</p> :
        <fieldset disabled={busy} className="min-w-0">
          <Calendar today={property.today} occupied={occupied} value={dates} onChange={choose} />
          {!owner && <label className="flex justify-between items-center border border-gray-300 rounded-xl p-3">
            Guests
            <select className="min-h-11 min-w-16 px-3 rounded-lg bg-gray-50" value={guests} onChange={e => { choose(dates); setGuests(Number(e.target.value)); }}>
              {Array.from({ length: property.guests }, (_, i) => <option key={i}>{i + 1}</option>)}
            </select>
          </label>}
          <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">{quote
            ? `Total ${money(quote.total_price, currency)} ${currency} for ${quote.number_of_nights} ${quote.number_of_nights === 1 ? "night" : "nights"}, including fees.`
            : ""}</div>
          <div>
            {!owner && dates.end_date && !quote && !error && <p className="my-3">Calculating total…</p>}
            {quote && <div className="my-4 space-y-2">
            <p>{quote.number_of_nights} nights × {money(rate, currency)}</p>
            <p className="flex justify-between">Service fee (10%) <span>{money(quote.fee, currency)}</span></p>
            <p id="booking-total" className="flex justify-between border-t pt-3 font-bold">Total ({currency}) <span>{money(quote.total_price, currency)}</span></p>
          </div>}</div>
          <button className="w-full bg-rose-600 text-white rounded-xl py-3 my-3 font-semibold disabled:bg-gray-400"
            aria-describedby={quote ? "booking-total" : undefined}
            disabled={owner ? !dates.end_date : !quote} onClick={() => submit()}>
            {busy ? "Saving…" : owner ? "Block dates" : !userId ? "Log in to book" : "Confirm booking"}
          </button>
          {owner ? blocks.map(block => <div key={block.id} className="flex justify-between text-sm py-2">
            {block.start_date} – {block.end_date}
            <button className="underline" onClick={() => submit(block.id)}>Release</button>
          </div>) : <p className="text-sm text-gray-600">Demo stay · No payment taken. Cancel before check-in day in {property.timezone}.</p>}
        </fieldset>}
      </>}
    </aside>
  );
}
