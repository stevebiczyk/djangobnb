"use client";

import apiService from "@/app/services/apiService";
import MenuLink from "./navbar/MenuLink";

export default function LogoutButton() {
  async function logout() {
    await apiService.post("/api/auth/logout/", {});
    window.location.replace("/");
  }
  return <MenuLink label="Log Out" onClick={logout} />;
}
