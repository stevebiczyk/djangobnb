"use client";

import { useState } from "react";
import useLoginModal from "@/app/hooks/useLoginModal";
import apiService from "../services/apiService";

export default function FavoriteButton({ propertyId, is_favorite, markFavorite }: {
  propertyId: string;
  is_favorite: boolean;
  markFavorite: (value: boolean) => void;
}) {
  const login = useLoginModal();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  return (
    <button type="button" aria-pressed={is_favorite} aria-label="Save home" aria-describedby={"stay-" + propertyId}
      className="absolute top-3 right-3 transition hover:scale-110 aria-pressed:text-red-600 rounded-full bg-white p-3 shadow" disabled={pending}
      onClick={async event => {
        event.stopPropagation();
        setPending(true);
        setError(false);
        try {
          const saved = await apiService.post(`/api/properties/${propertyId}/toggle_favorite/`, {});
          markFavorite(saved.is_favorite);
        } catch (reason) {
          if (reason instanceof Error && reason.message.includes("log in")) login.openModal();
          else setError(true);
        } finally {
          setPending(false);
        }
      }}>
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true"
        fill={is_favorite ? "#e11d48" : "none"} stroke="currentColor" strokeWidth={1.5}>
        <path d="M12 21C6 17 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 5-4 9-10 13Z" />
      </svg>
      {error && <span role="alert">Try again</span>}
    </button>
  );
}
