import { getUserId } from "@/app/lib/actions";
import ContactButton from "@/app/components/ContactButton";
import Image from "next/image";

import PropertyList from "@/app/components/properties/PropertyList";
import { serverApi as apiService } from "@/app/lib/actions";



const LandlordDetailPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const userId = await getUserId();
  const landlord = await apiService.get(`/api/auth/${id}/`);


  return (
    <main className="max-w-[1500px] mx-auto px-6 pb-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <aside className="col-span-1 mb-4">
          <div className="flex flex-col items-center p-6 rounded-xl border border-gray-300 shadow-xl">
            {landlord.avatar_url ? <Image
              src={landlord.avatar_url}
              width={200}
              height={200}
              alt={landlord.name || "Host"}
              className="rounded-full"
            /> : <span className="size-24 bg-rose-50 text-rose-700 rounded-full grid place-items-center text-3xl">{landlord.name?.[0] || "H"}</span>}
            <h1 className="mt-6 text-2xl">{landlord.name || "Host"}</h1>
            <ContactButton userId={userId} hostId={id} />

          </div>
        </aside>
        <div className="col-span-1 md:col-span-3 pl-0 md:pl-6">
          <h2 className="text-xl font-semibold mb-4">Homes hosted by {landlord.name || "this host"}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <PropertyList landlord_id={id} />
          </div>
        </div>
      </div>
    </main>
  );
};
export default LandlordDetailPage;
