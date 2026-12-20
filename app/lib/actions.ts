import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { notFound } from "next/navigation";
import { ACCESS, backend } from "./session";

export const getUserId = cache(async (): Promise<string | null> => {
  const token = (await cookies()).get(ACCESS)?.value;
  if (!token) return null;
  const result = await backend("/api/auth/user/", { headers: { Authorization: "Bearer " + token } });
  return result.ok ? (await result.json()).id : null;
});

export const serverApi = {
  async get(path: string) {
    if (!/^\/api\/(auth|properties|chat)\/([a-f0-9-]+\/)?$/i.test(path)) notFound();
    const access = (await cookies()).get(ACCESS)?.value;
    const result = await backend(path, {
      headers: access ? { Authorization: "Bearer " + access } : {},
    });
    if ([401, 403, 404].includes(result.status)) notFound();
    if (!result.ok) throw new Error("Could not load the requested page.");
    return result.json();
  },
};
