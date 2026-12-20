"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import api from "@/app/services/apiService";
import { money, type Trip } from "@/app/lib/booking";

type Photo = { id:number; url:string; alt:string };
type Home = {
  id:string; title:string; description:string; published:boolean; archived:boolean;
  city:string; country:string; country_code:string; price:string; currency:string; timezone:string;
  guests:number; bedrooms:number; bathrooms:number; category:string;
  amenities:string[]; images:Photo[]; image_url:string; image_alt:string;
};
type Dashboard = { homes:Home[]; trips:(Trip & {guest:string})[]; amenities:{id:number;name:string}[] };
const button = "text-sm font-semibold rounded-full px-4 py-2 border border-gray-300 hover:border-black disabled:opacity-40";
const field = "block w-full border border-gray-300 p-2 rounded-lg mt-1";
type Save = (data:unknown, photos?:boolean) => Promise<boolean>;

function Editor({home, amenities, save}: {home:Home; amenities:Dashboard["amenities"]; save:Save}) {
  const [photos, setPhotos] = useState([{id:0,url:home.image_url,alt:home.image_alt || home.title}, ...home.images]);
  function move(index:number, direction:number) {
    const copy = [...photos];
    const [photo] = copy.splice(index,1);
    copy.splice(index + direction,0,photo);
    setPhotos(copy);
  }
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    save({...Object.fromEntries(data), amenities:data.getAll("amenities").map(Number)});
  }
  return <div className="mt-5 border-t pt-5">
    <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
      <label className="sm:col-span-3">Title<input required className={field} name="title" defaultValue={home.title} /></label>
      <label className="sm:col-span-3">Description<textarea required rows={3} className={field} name="description" defaultValue={home.description} /></label>
      {(["city","country","country_code","timezone"] as const).map(name =>
        <label key={name} className="capitalize">{name.replace("_"," ")}<input className={field} required={name!=="city"} name={name} defaultValue={home[name]} /></label>)}
      <label>Category<select className={field} name="category" defaultValue={home.category}>
        <option value="beach">Beach</option><option value="cabins">Cabins</option>
        <option value="villas">Villas</option><option value="tiny_homes">Tiny homes</option>
      </select></label>
      <label>Currency<select className={field} name="currency" defaultValue={home.currency}>
        {["USD","GBP","EUR"].map(c=><option key={c}>{c}</option>)}
      </select></label>
      {(["price","guests","bedrooms","bathrooms"] as const).map(name =>
        <label key={name} className="capitalize">{name==="price" ? "Price per night" : name}
          <input className={field} name={name} type="number" min={name==="price" ? ".01" : "1"}
            step={name==="price" ? ".01" : "1"} defaultValue={home[name]} required /></label>)}
      <fieldset className="sm:col-span-3">
        <legend className="font-semibold mb-2">Amenities</legend>
        <div className="flex flex-wrap gap-3">{amenities.map(a=><label key={a.id}>
          <input type="checkbox" name="amenities" value={a.id} defaultChecked={home.amenities.includes(a.name)} /> {a.name}
        </label>)}</div>
      </fieldset>
      <button className={button}>Save changes</button>
    </form>
    <h3 className="font-semibold mt-6">Photos</h3>
    <p className="text-sm mb-3">The first photo is the cover. Save the order separately from listing details.</p>
    <ol className="flex gap-4 flex-wrap">{photos.map((p,i)=><li key={p.id}>
      <Image src={p.url} alt={p.alt} width={152} height={104} className="h-24 w-36 rounded-xl object-cover" />
      <button className={button} disabled={!i} type="button" aria-label={"Move photo " + (i+1) + " earlier"} onClick={()=>move(i,-1)}>←</button>
      <button className={button} disabled={i===photos.length-1} type="button" aria-label={"Move photo " + (i+1) + " later"} onClick={()=>move(i,1)}>→</button>
    </li>)}</ol>
    <button className={button+" mt-3"} onClick={()=>save({order:photos.map(p=>p.id)},true)}>Save photo order</button>
    <form className="flex items-end flex-wrap gap-3 mt-5 text-sm" onSubmit={e=>{
      e.preventDefault();
      save(new FormData(e.currentTarget),true);
    }}>
      <label className="min-w-0">New photo<input className={field} name="image" type="file" accept="image/*" required /></label>
      <label>Photo description<input className={field} name="alt" required maxLength={255} /></label>
      <button className={button}>Add photo</button>
    </form>
  </div>;
}

export default function Hosting() {
  const [data,setData]=useState<Dashboard>();
  const [edit,setEdit]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  useEffect(()=>{
    let active=true;
    api.get("/api/properties/hosting/").then(value=>{if(active)setData(value);})
      .catch(reason=>{if(active)setError(reason.message);});
    return ()=>{active=false;};
  },[]);
  async function save(home:Home, values:unknown, photos=false) {
    setBusy(true); setError(""); setNotice("");
    try {
      const base="/api/properties/"+home.id+"/";
      const updated=photos ? await api.post(base+"photos/",values) : await api.patch(base,values);
      setData(old=>old && {...old, homes:old.homes.map(h=>h.id===home.id ? updated : h)});
      if (!photos) setEdit("");
      setNotice(updated.title+" saved.");
      return true;
    } catch(reason) {
      setError(reason instanceof Error ? reason.message : "Save failed.");
      return false;
    } finally {setBusy(false);}
  }
  return <main className="workspace max-w-5xl mx-auto px-5 pb-20">
    <h1 className="font-bold text-3xl mb-5">Hosting</h1>
    {error && <p role="alert" className="text-rose-700">{error}</p>}
    {!data ? !error && "Loading listings…" : <>
      <dl className="grid grid-cols-3 gap-2 mb-8">
        {([["Published", data.homes.filter(h=>h.published).length],
          ["Drafts", data.homes.filter(h=>!h.published && !h.archived).length],
          ["Stays", data.trips.length]] as const).map(([label,count]) =>
          <div key={label} className="rounded-2xl bg-rose-50 p-3 sm:p-5">
            <dt className="text-sm">{label}</dt>
            <dd className="text-3xl text-rose-700 font-semibold">{count}</dd>
          </div>)}
      </dl>
      <h2 className="font-semibold text-xl mb-2">Current and upcoming stays</h2>
      {!data.trips.length && <p>No upcoming bookings.</p>}
      {data.trips.map(t=><article key={t.id} className="border-l-4 border-rose-500 bg-rose-50 rounded-lg p-4 my-3">
        <strong>{t.property.title}</strong> · {t.start_date} – {t.end_date}
        <p>{t.guest || "Guest"} · Guests {t.guests} · {money(t.total_price!, t.currency)} {t.currency}</p>
        <p className="text-xs break-all">Reference {t.id}</p>
      </article>)}
      <h2 className="font-semibold text-xl mt-8 mb-4">My properties</h2>
      <p role="status">{notice}</p>
      {!data.homes.length && <p>Choose List a home to create a draft or publish your first stay.</p>}
      {data.homes.map(home=><fieldset key={home.id} disabled={busy} className="min-w-0 p-4 border border-gray-200 rounded-2xl mb-4">
        <div className="flex flex-wrap gap-4 items-center">
          <Image src={home.image_url} width={128} height={100} alt={home.image_alt || home.title} className="w-32 h-24 object-cover rounded-xl" />
          <div className="grow">
            <h3 className="text-lg font-bold">{home.title}</h3>
            <p>{home.published ? "Published" : home.archived ? "Archived" : "Draft"} · {money(home.price,home.currency)} per night</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link className={button} href={"/properties/"+home.id}>Preview & calendar</Link>
            <button className={button} onClick={()=>setEdit(edit===home.id ? "" : home.id)}>{edit===home.id ? "Close" : "Edit"}</button>
            {!home.published && <button className={button} onClick={()=>save(home,{published:true})}>Publish</button>}
            {!home.archived && <button className={button} onClick={()=>save(home,{archived:true})}>Archive</button>}
            {home.archived && <button className={button} onClick={()=>save(home,{archived:false,published:false})}>Restore draft</button>}
          </div>
        </div>
        {edit===home.id && <Editor key={home.image_url+home.images.map(i=>i.url).join()} home={home} amenities={data.amenities}
          save={(values,photos)=>save(home,values,photos)} />}
      </fieldset>)}
    </>}
  </main>;
}
