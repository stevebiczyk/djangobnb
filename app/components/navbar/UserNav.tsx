"use client";

import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import MenuLink from "./MenuLink";
import useLoginModal from "@/app/hooks/useLoginModal";
import useSignupModal from "@/app/hooks/useSignupModal";
import LogoutButton from "../LogoutButton";

interface UserNavProps {
  userId?: string | null;
}

const UserNav: React.FC<UserNavProps> = ({ userId }) => {
  const router = useRouter();
  const loginModal = useLoginModal();
  const signupModal = useSignupModal();
  const [isOpen, setIsOpen] = useState(false);

  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    function dismiss(e: PointerEvent) {
      if (!panel.current?.contains(e.target as Node)) setIsOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [isOpen]);

  return (
    <div ref={panel} className="account relative"
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setIsOpen(false); }}
      onKeyDown={e => {
        if (e.key === "Escape") { setIsOpen(false); trigger.current?.focus(); }
      }}>
      <button ref={trigger} aria-label="Account menu" aria-controls={isOpen ? "account-options" : undefined} aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)} className="flex items-center">
        <svg
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          stroke="currentColor"
          className="w-6 h-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
          />
        </svg>

        <svg
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          stroke="currentColor"
          className="w-6 h-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
          />
        </svg>
      </button>

      {isOpen && (
        <div id="account-options" className="w-[220px] absolute top-[48px] border-gray-200 py-2 right-0 bg-white border rounded-xl shadow-md flex flex-col cursor-pointer">
          {userId ? (
            <>
              <MenuLink
                label="My Properties"
                onClick={() => {
                  setIsOpen(false);
                  router.push("/myproperties");
                }}
              />
              <MenuLink
                label="My Favorites"
                onClick={() => {
                  setIsOpen(false);
                  router.push("/myfavorites");
                }}
              />
              <MenuLink
                label="My Reservations"
                onClick={() => {
                  setIsOpen(false);
                  router.push("/myreservations");
                }}
              />
              <MenuLink label="Inbox" onClick={() => {
                setIsOpen(false);
                router.push("/inbox");
              }} />
              <LogoutButton />
            </>
          ) : (
            <>
              <MenuLink
                label="Log In"
                onClick={() => {
                  trigger.current?.focus();
                  setIsOpen(false);
                  loginModal.openModal();
                }}
              />
              <MenuLink
                label="Sign Up"
                onClick={() => {
                  trigger.current?.focus();
                  setIsOpen(false);
                  signupModal.openModal();
                }}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
};
export default UserNav;
