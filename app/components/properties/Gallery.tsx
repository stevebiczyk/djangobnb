"use client";

import Image from "next/image";
import {useState} from "react";

type Photo = { url:string; alt:string };
export default function Gallery({photos}:{photos:Photo[]}) {
  const [current,select]=useState(0);
  function step(delta:number) {
    select(n=>(n+delta+photos.length)%photos.length);
  }
  return <section className={photos.length > 1 ? "lg:grid lg:grid-cols-[1fr_180px] lg:gap-4" : ""} aria-label="Property photos" onKeyDown={e=>{
    if (e.key==="ArrowRight" || e.key==="ArrowLeft") {
      e.preventDefault();
      step(e.key==="ArrowRight" ? 1 : -1);
    }
  }}>
    <div className="relative h-[32vh] md:h-[45vh] lg:min-h-[380px] overflow-hidden rounded-2xl bg-gray-100">
      <Image fill sizes="(min-width: 1280px) 1050px, 95vw" src={photos[current].url} alt={photos[current].alt} className="object-cover" />
      {photos.length>1 && <>
        <button aria-label="Previous photo" className="absolute top-1/2 -translate-y-1/2 left-3 rounded-full bg-white size-11 text-xl" onClick={()=>step(-1)}>‹</button>
        <button aria-label="Next photo" className="absolute top-1/2 -translate-y-1/2 right-3 rounded-full bg-white size-11 text-xl" onClick={()=>step(1)}>›</button>
        <span className="absolute bottom-4 right-4 bg-black/70 text-white rounded-full px-4 py-1" aria-live="polite">{current+1} / {photos.length}</span>
      </>}
    </div>
    {photos.length>1 && <div className="relative"><div className="flex gap-3 p-2 overflow-x-auto lg:flex-col lg:absolute lg:inset-0 lg:overflow-y-auto">
      {photos.map((p,i)=><button key={i} aria-label={"Show photo "+(i+1)} aria-pressed={i===current}
        className="rounded-lg shrink-0 aria-pressed:ring-2 ring-rose-600 ring-offset-2" onClick={()=>select(i)}>
        <Image width={180} height={120} src={p.url} alt={p.alt} className="object-cover rounded-lg w-24 h-16 lg:w-full lg:h-auto lg:aspect-[3/2]" />
      </button>)}
    </div></div>}
  </section>;
}
