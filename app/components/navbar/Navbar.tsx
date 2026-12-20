import Link from "next/link";
import UserNav from "./UserNav";
import Destinations from "./Destinations";
import { getUserId } from "@/app/lib/actions";
import AddPropertyButton from "./AddPropertyButton";

export default async function NavBar() {
  const userId = await getUserId();
  return <nav className="mast">
    <div className="wrap flex items-center justify-between gap-2">
      <Link href="/" className="brand">
        <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true" fill="none"
          stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 29 17 6l16 27H7L23 13l14 21M17 33v-8h6v8"/>
          <circle cx="31" cy="8" r="4" fill="#db8644" stroke="none"/>
        </svg>
        Django BnB
      </Link>
      <Destinations signedIn={!!userId} />
      <div className="flex items-center gap-1 sm:gap-4">
        <AddPropertyButton userId={userId} />
        <UserNav userId={userId} />
      </div>
    </div>
  </nav>;
}
