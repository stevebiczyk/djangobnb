import { money } from "@/app/lib/booking";
import Image from "next/image";
import { PropertyType } from "./PropertyList";
import Link from "next/link";
import FavoriteButton from "../FavoriteButton";

interface PropertyProps {
  property: PropertyType;
  stay: string;
  markFavorite?: (is_favorite: boolean) => void;
}

const PropertyListItem: React.FC<PropertyProps> = ({
  property,
  markFavorite, stay,
}) => {


  return (
    <div className="relative">
      <Link className="block rounded-xl" href={"/properties/" + property.id + (stay ? "?" + stay : "")}>
      <div className="relative overflow-hidden aspect-[6/5] rounded-2xl">
        <Image
          fill
          src={property.image_url || "/default-image.jpg"}
          sizes="(max-width:639px) 100vw, (max-width:959px) 50vw, (max-width:1199px) 33vw, 25vw"
          className="hover:scale-105 duration-500 object-cover transition h-full w-full"
          alt={property.image_alt || property.title}
        />
      </div>
      <div className="mt-3">
        <p id={"stay-" + property.id} className="text-lg tracking-tight font-semibold">{property.title}</p>
        <p className="text-sm text-gray-600">{[property.city, property.country].filter(Boolean).join(", ")}</p>
      </div>
      <div className="mt-2">
        <p className="text-sm text-gray-700">
          <strong>{money(property.price, property.currency)}</strong>{" "}
          per night
          {property.rating != null && <span className="block mt-1">★ {property.rating.toFixed(1)} · {property.review_count} {property.review_count === 1 ? "review" : "reviews"}</span>}
        </p>
      </div>
      </Link>
        {markFavorite && (
          <FavoriteButton
            propertyId={property.id}
            is_favorite={property.is_favorite}
            markFavorite={(is_favorite: boolean) => markFavorite(is_favorite)}
          />
        )}
    </div>
  );
};
export default PropertyListItem;
