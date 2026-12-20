export default function Categories({dataCategory, setCategory}: {
  dataCategory: string;
  setCategory: (category: string) => void;
}) {
  return <div className="grid grid-cols-2 gap-3 mb-6">
    {[["beach","Beach"],["villas","Villas"],["cabins","Cabins"],["tiny_homes","Tiny homes"]].map(([key,label]) =>
      <button key={key} type="button" aria-pressed={dataCategory===key} onClick={()=>setCategory(key)}
        className="p-4 border border-gray-300 rounded-xl aria-pressed:bg-rose-50 aria-pressed:border-rose-600">
        {label}
      </button>)}
  </div>;
}
