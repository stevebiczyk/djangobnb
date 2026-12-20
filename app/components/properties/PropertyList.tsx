"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import api from "@/app/services/apiService";
import Link from "next/link";
import Icon from "../Icon";
import PropertyListItem from "./PropertyListItem";

export type PropertyType = {
  id: string; title: string; image_url?: string; image_alt?: string;
  category: string; city: string; country: string; price: string; currency: string;
  rating: number | null; review_count: number;
  published: boolean; is_favorite: boolean;
};
type Props = { browse?: boolean; landlord_id?: string | null; favorites?: boolean };
type Results = { data: PropertyType[]; favorites: string[]; count: number; pages: number;
  amenities: string[]; page: number };

const fields = ["q","start_date","end_date","guests","category","min_price","max_price","amenities","sort"];
const input = "w-full min-w-0 rounded-xl border border-gray-300 bg-white p-3 text-sm font-normal";
const btn = "rounded-full border border-gray-300 px-4 py-2 text-sm hover:border-gray-900 disabled:opacity-40";

function Search({ query, amenities, onSearch }: { onSearch: () => void; query: URLSearchParams; amenities: string[] }) {
  function submit(form: HTMLFormElement, explicit: boolean) {
    const values = new FormData(form);
    const next = new URLSearchParams();
    for (const field of fields) {
      const value = values.getAll(field).join(",").trim();
      if (value) next.set(field, value);
    }
    const target = next.size ? "/?" + next : "/";
    if (location.pathname + location.search === target) {
      if (explicit) document.getElementById("stay-count")?.focus();
      return;
    }
    if (explicit) onSearch();
    window.history.pushState(null, "", target);
  }
  const active = ["min_price","max_price","amenities"].some(key => query.has(key));
  const [open, toggle] = useState(active);
  const filtered = fields.some(key => query.has(key));
  return <form role="search" onSubmit={e => { e.preventDefault(); submit(e.currentTarget, Boolean((e.nativeEvent as SubmitEvent).submitter)); }}>
    <div className="scenery">
      <h1>Find your next <em>escape.</em></h1>
      <div className="finder">
        <label><Icon name="pin"/>Where
          <input name="q" type="search" aria-label="Search homes"
            placeholder="City, country or home" defaultValue={query.get("q") ?? ""} />
        </label>
        {["start_date","end_date"].map((name,i) =>
          <label key={name}><Icon name="date"/>{i ? "Check-out" : "Check-in"}
            <input type="date" name={name} defaultValue={query.get(name) ?? ""} />
          </label>)}
        <label><Icon name="people"/>Guests
          <input type="number" min="1" name="guests" placeholder="Add guests" defaultValue={query.get("guests") ?? ""} />
        </label>
        <button><Icon name="search"/>Search</button>
      </div>
    </div>
    <div className="toolbar">
      <input type="hidden" name="category" defaultValue={query.get("category") ?? ""} />
      <div className="categories">
        {([["","All homes"],["beach","Beach"],["villas","Villas"],["cabins","Cabins"],["tiny_homes","Tiny homes"]] as const).map(([value,title]) =>
          <button key={value} type="button"
            aria-pressed={(query.get("category") ?? "") === value} onClick={e => {
              const form = e.currentTarget.form!;
              (form.elements.namedItem("category") as HTMLInputElement).value = value;
              form.requestSubmit();
            }}><Icon name={value || "all"}/>{title}</button>)}
      </div>
      <button type="button" aria-expanded={open} aria-controls="more" onClick={()=>toggle(!open)}>
        <Icon name="filter"/>Filters{active && " · On"}
      </button>
      <label><Icon name="sort"/>
        <select name="sort" aria-label="Sort by" defaultValue={query.get("sort") ?? ""}
          onChange={e => e.currentTarget.form?.requestSubmit()}>
          <option value="">Name (A–Z)</option><option value="price">Lowest price</option><option value="-price">Highest price</option>
        </select>
      </label>
    </div>
    <div className="filters" id="more" hidden={!open}>
      <h2 className="font-semibold">Nightly price and amenities</h2>
      <div className="my-4 flex flex-wrap gap-3 text-sm">
        {["min_price","max_price"].map((field,i) => <label key={field} className="w-32">
          {i ? "Maximum" : "Minimum"}<input className={input} name={field} min="0" step=".01" type="number" defaultValue={query.get(field) ?? ""} />
        </label>)}
      </div>
      <div className="flex flex-wrap gap-4 text-sm">{amenities.map(name => <label key={name}>
        <input type="checkbox" name="amenities" value={name} defaultChecked={query.get("amenities")?.split(",").includes(name)} /> {name}
      </label>)}</div>
      <button className="mt-5 px-5 py-3 bg-rose-600 rounded-full text-white">Apply filters</button>
    </div>
    {filtered && <button type="button" className="mt-4 text-sm underline"
      onClick={() => window.history.pushState(null, "", "/")}>Clear filters</button>}
  </form>;
}

function ListingResults({browse, landlord_id, favorites}: Props) {
  const params = useSearchParams();
  const pendingSearch = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const query = new URLSearchParams();
  if (browse) for (const key of fields) {
    const value = params.get(key);
    if (value) query.set(key, value);
  }
  if (favorites) query.set("is_favorites","true");
  if (landlord_id) query.set("landlord_id",landlord_id);
  query.set("page", params.get("page") || "1");
  query.set("page_size","10");
  const path = "/api/properties/?" + query;
  const [state,setState] = useState<{path:string; result?:Results; error?:string}>();
  const [options,setOptions] = useState<string[]>([]);
  const [refresh, reload] = useState(0);
  useEffect(() => {
    const update = () => reload(n => n + 1);
    window.addEventListener("pageshow", update);
    window.addEventListener("popstate", update);
    return () => {
      window.removeEventListener("pageshow", update);
      window.removeEventListener("popstate", update);
    };
  }, []);
  useEffect(() => {
    let active = true;
    api.get(path).then((result: Results) => {
      if (active) { setState({path,result}); setOptions(result.amenities); }
    }).catch(reason => { if (active) setState({path,error:reason.message}); });
    return () => { active = false; };
  },[path,refresh]);
  const result = state?.path === path ? state.result : undefined;
  useEffect(() => {
    if (!pendingSearch.current || state?.path !== path) return;
    pendingSearch.current = false;
    heading.current?.focus();
  }, [path,state]);
  const stay = new URLSearchParams();
  for (const field of ["start_date","end_date","guests"]) {
    const value = query.get(field);
    if (value) stay.set(field,value);
  }
  function move(page: number) {
    const next = new URLSearchParams(params.toString());
    next.set("page", String(page));
    window.history.pushState(null,"","?" + next);
    window.scrollTo(0,0);
  }
  return <>
    {browse && <div className="col-span-full">
      <Search onSearch={() => { pendingSearch.current = true; }} key={path} query={query} amenities={options} />
    </div>}
    {state?.path === path && state.error ? <p className="col-span-full" role="alert">{state.error}{" "}
      <button className="underline" onClick={() => reload(n=>n+1)}>Retry</button></p>
    : !result ? <p role="status">Finding stays…</p> : <>
      <h2 ref={heading} id="stay-count" tabIndex={-1} className="scroll-mt-6 col-span-full text-2xl font-semibold tracking-tight" aria-live="polite">
        {result.count} {result.count === 1 ? "stay" : "stays"}{query.get("q") ? " matching “" + query.get("q") + "”" : ""}
      </h2>
      {!result.data.length && <p className="col-span-full bg-gray-50 rounded-xl p-6">{favorites ? "No saved homes here yet." : "No matching stays. Try different dates or filters."} <Link className="underline" href="/">Explore all homes</Link></p>}
      {result.data.map(home => <PropertyListItem key={home.id} stay={stay.toString()}
        property={{...home,is_favorite:result.favorites.includes(home.id)}} markFavorite={saved => {
          if (favorites && !saved) { reload(n=>n+1); return; }
          setState({path,result:{...result,favorites:saved ? [...result.favorites,home.id] : result.favorites.filter(id=>id!==home.id)}});
        }} />)}
      {(result.pages > 1 || result.page > 1) && <div className="col-span-full flex justify-center items-center gap-4">
        <button className={btn} disabled={result.page <= 1} onClick={()=>move(result.page-1)}>Previous</button>
        <span>Page {result.page} of {result.pages}</span>
        <button className={btn} disabled={result.page >= result.pages} onClick={()=>move(result.page+1)}>Next</button>
      </div>}
    </>}
  </>;
}

export default function PropertyList(props: Props) {
  return <Suspense fallback={<p>Finding stays…</p>}><ListingResults {...props} /></Suspense>;
}
