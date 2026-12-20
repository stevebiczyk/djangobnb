"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { addDays, differenceInCalendarMonths, addMonths, format, getDay, getDaysInMonth, parseISO, startOfMonth } from "date-fns";

export type Dates = { start_date: string; end_date: string };
export const emptyDates: Dates = { start_date: "", end_date: "" };

export default function Calendar({ today, value, occupied, onChange }: {
  today: string;
  value: Dates;
  occupied: Dates[];
  onChange: (dates: Dates) => void;
}) {
  const [offset, setOffset] = useState(() => value.start_date ? Math.max(0, differenceInCalendarMonths(parseISO(value.start_date), parseISO(today))) : 0);
  const month = addMonths(startOfMonth(parseISO(today)), offset);
  const start = value.start_date;
  const end = value.end_date;
  const choosingEnd = Boolean(start && !end);
  const first = (getDay(month) + 6) % 7;

  const [cursor, setCursor] = useState("");
  const grid = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef("");
  function unavailable(day: string) {
    // A guest may leave on the next guest's arrival day.
    return day < today || occupied.some(slot => choosingEnd && day > start
      ? start < slot.end_date && day > slot.start_date
      : day >= slot.start_date && day < slot.end_date);
  }
  const days = Array.from({length: getDaysInMonth(month)}, (_,i) =>
    format(addDays(month,i), "yyyy-MM-dd"));
  const entry = [end,start,...days].find(day => days.includes(day) && !unavailable(day));
  const tabStop = days.includes(cursor) && !unavailable(cursor) ? cursor : entry;

  useLayoutEffect(() => {
    if (pendingFocus.current) {
      grid.current?.querySelector<HTMLButtonElement>('[data-date="' + pendingFocus.current + '"]')?.focus();
      pendingFocus.current = "";
    }
  }, [cursor,offset]);

  function navigate(event: React.KeyboardEvent<HTMLButtonElement>, day: string) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const steps: Record<string,number> = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7};
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    let target = addDays(parseISO(day), step);
    // Limit jumps to the adjacent month. Month controls remain available for longer gaps.
    while (Math.abs(differenceInCalendarMonths(target,month)) <= 1) {
      const iso = format(target,"yyyy-MM-dd");
      if (iso < today) return;
      if (!unavailable(iso)) {
        pendingFocus.current = iso;
        setCursor(iso);
        setOffset(differenceInCalendarMonths(target,parseISO(today)));
        return;
      }
      target = addDays(target,step);
    }
  }

  return (
    <section aria-label="Stay dates" className="my-4">
      <div className="grid grid-cols-2 divide-x border border-gray-300 rounded-xl">
        {["Check-in", "Check-out"].map((label, i) => (
          <div key={label} className="py-3 px-3">
            <p className="text-[11px] uppercase tracking-wide font-bold">{label}</p>
            <p className="text-sm">{(i ? end : start) ? format(parseISO(i ? end : start), "d MMM yyyy") : "Add date"}</p>
          </div>
        ))}
      </div>
      <div className="my-3 flex items-center justify-between">
        <button type="button" className="size-11 text-xl disabled:opacity-20" disabled={!offset}
          aria-label="Previous month" onClick={() => setOffset(offset - 1)}>‹</button>
        <strong aria-live="polite">{format(month, "MMMM yyyy")}</strong>
        <button type="button" className="size-11 text-xl"
          aria-label="Next month" onClick={() => setOffset(offset + 1)}>›</button>
      </div>
      <p id="date-help" className="sr-only">Use left and right arrows for days, up and down for weeks. Enter selects.</p>
      <div ref={grid} className="grid grid-cols-7 text-center text-sm">
        {["Mo","Tu","We","Th","Fr","Sa","Su"].map(day =>
          <span key={day} className="pb-2 text-xs text-gray-500">{day}</span>)}
        {Array.from({ length: first }, (_, i) => <span key={"blank" + i} />)}
        {days.map((day,i) => {
          const checkout = choosingEnd && day > start;
          const disabled = unavailable(day);
          const selected = day === start || day === end;
          const color = selected ? "rounded-full bg-gray-900 text-white" :
            day > start && day < end ? "bg-rose-50" : "enabled:hover:bg-gray-100 rounded-full";
          return <button type="button" key={day} disabled={disabled} aria-pressed={selected}
            aria-label={(checkout || day === end ? "Check out " : "Check in ") + format(parseISO(day),"EEEE d MMMM yyyy")}
            data-date={day} tabIndex={day === tabStop ? 0 : -1}
            aria-current={day === today ? "date" : undefined}
            aria-describedby={!start && day === entry ? "date-help" : undefined}
            onFocus={() => setCursor(day)}
            onKeyDown={event => navigate(event,day)}
            className={"h-11 disabled:text-gray-500 disabled:line-through " + color}
            onClick={() => onChange(checkout ? { start_date: start, end_date: day }
              : { start_date: day, end_date: "" })}>{i + 1}</button>;
        })}
      </div>
      <div className="flex justify-between items-center pt-3 text-xs">
        <span aria-live="polite">{choosingEnd ? "Select check-out" : end ? "Dates selected" : "Select check-in"}</span>
        <button type="button" className="min-h-11 px-2 font-semibold underline" onClick={() => onChange(emptyDates)}>Clear dates</button>
      </div>
    </section>
  );
}
