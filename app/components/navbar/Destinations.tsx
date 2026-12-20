"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import useLoginModal from "@/app/hooks/useLoginModal";
import Icon from "../Icon";

const pages = [
  ["/", "explore", "Explore"], ["/myfavorites", "heart", "Favorites"],
  ["/myreservations", "trips", "My trips"], ["/inbox", "mail", "Inbox"],
  ["/myproperties", "tiny_homes", "Hosting"],
] as const;

export default function Destinations({signedIn}: {signedIn: boolean}) {
  const path = usePathname();
  const login = useLoginModal();
  return <div className="destinations">
    {pages.map(([href, icon, title]) => {
      const label = <><Icon name={icon}/>{title}</>;
      if (!signedIn && href !== "/") {
        return href === "/myproperties" ? null :
          <button key={href} onClick={login.openModal}>{label}</button>;
      }
      return <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>;
    })}
  </div>;
}
