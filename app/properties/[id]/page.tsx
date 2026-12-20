import Reviews from "@/app/components/properties/Reviews";
import ContactButton from "@/app/components/ContactButton";
import Gallery from "@/app/components/properties/Gallery";
import Image from "next/image";
import ReservationSidebar from "@/app/components/properties/ReservationSidebar";
import { serverApi as apiService } from "@/app/lib/actions";
import { getUserId } from "@/app/lib/actions";
import Link from "next/link";

// const PropertyDetailPage = async ({ params }: { params: { id: string } }) => {
//   const property = await apiService.get(`/api/properties/${params.id}/`);
//   const userId = await getUserId();
type Params = Promise<{ id: string }>;

const PropertyDetailPage = async ({ params, searchParams }: { params: Params; searchParams: Promise<Record<string,string | string[] | undefined>> }) => {
  const { id } = await params;
  const res = await apiService.get(`/api/properties/${id}/`);
  const property = res?.data ?? res;
  const query = await searchParams;
  const start = String(query.start_date ?? "");
  const end = String(query.end_date ?? "");
  const valid = (s:string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
  const initial = valid(start) && valid(end) && start >= property.today && end > start
    ? { start_date:start, end_date:end } : undefined;
  const guests = Number(query.guests);
  const userId = await getUserId();

  return (
    <main className="wrap detail pb-12">
      {!property.published && <p className="font-bold mb-3">{property.archived ? "Archived" : "Draft"} · Private preview</p>}
      <Gallery photos={[{url:property.image_url,alt:property.image_alt || property.title}, ...property.images]} />
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-5 gap-7">
        <div className="lg:py-6 lg:pr-6 lg:col-span-3">
          <h1 className="mb-4 text-4xl">{property.title}</h1>
          <a href="#availability" className="lg:hidden mb-4 inline-block rounded-full px-5 py-3 bg-rose-600 text-white font-semibold">
            {userId === property.landlord.id ? "Manage dates" : "Check availability"}
          </a>
          <p>{[property.city, property.country].filter(Boolean).join(", ")}</p><span className="mb-6 block text-lg text-gray-600">
            {property.guests} guests - {property.bedrooms} bedrooms -{" "}
            {property.bathrooms} bathrooms
          </span>
          <hr />
          <Link
            href={property.published ? `/landlords/${property.landlord.id}` : "/myproperties"}
            className="py-6 flex items-center space-x-4"
          >
            {property.landlord.avatar_url && (
              <Image
                src={property.landlord.avatar_url}
                alt="Profile Picture"
                width={50}
                height={50}
                className="rounded-full"
              />
            )}
            <p>
              <strong>{property.landlord.name}</strong>{" "}
              is your host
            </p>
          </Link>
          {property.published && <ContactButton userId={userId} hostId={property.landlord.id} />}
          <hr />
          <p className="mt-6 leading-7 text-gray-700">{property.description}</p>
          {!!property.amenities.length && <section className="mt-6">
            <h2 className="font-semibold text-xl">Amenities</h2>
            <ul className="grid grid-cols-2 gap-2 mt-3">
              {property.amenities.map((name: string) => <li key={name} className="bg-rose-50 rounded-xl px-4 py-3">{name}</li>)}
            </ul>
          </section>}
          <Reviews rating={property.rating} reviews={property.reviews} />
          {property.image_credit && <p className="text-xs text-gray-600 mt-3">
            Illustrative photography from Unsplash ·{" "}
            {[property.image_credit, ...property.images.map((photo: {credit: string}) => photo.credit)]
              .filter(Boolean).map((id, index) => <a key={id} href={"https://images.unsplash.com/photo-" + id}
                className="underline mr-3" target="_blank" rel="noreferrer">Photo {index + 1}</a>)}
          </p>}
        </div>
        <ReservationSidebar key={id+start+end+guests} property={property} userId={userId}
          initial={initial} party={Number.isInteger(guests) && guests > 0 && guests <= property.guests ? guests : 1} />
      </div>
    </main>
  );
};
export default PropertyDetailPage;
