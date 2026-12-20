"use client";

import { FormEvent, useState } from "react";
import apiService from "@/app/services/apiService";

type Mode = "login" | "register" | "recover" | "resend" | "verify" | "reset";
const paths = {
  login: "login", register: "register", resend: "verify/resend",
  recover: "password/reset", verify: "verify", reset: "password/reset/confirm",
};
const buttons = {
  login: "Submit", register: "Create account", resend: "Send verification email",
  recover: "Send reset link", verify: "Verify email", reset: "Save new password",
};

export default function AccountForm({ initial }: { initial: Mode }) {
  const [mode, setMode] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function change(next: Mode) {
    setMode(next);
    setError("");
    setNotice("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (mode === "reset" || mode === "verify") values.key = location.hash.slice(1);
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await apiService.post("/api/auth/" + paths[mode] + "/", values);
      if (mode === "login") {
        window.location.assign(location.pathname.startsWith("/account/") ? "/" : location.pathname + location.search);
        return;
      }
      if (mode === "verify" || mode === "reset") {
        window.history.replaceState(null, "", location.pathname);
        setNotice(mode === "verify" ? "Email verified. Please log in." : "Password updated. Please log in.");
        setMode("login");
      } else {
        setNotice(mode === "recover"
          ? "If this account exists, check your email for a password reset link."
          : "Check your email for a verification link. Already verified? Log in below.");
        setMode("login");
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const field = "block w-full mt-1 rounded-lg border border-gray-400 px-4 py-3";
  return (
    <div className="space-y-4">
      {notice && <p role="status" className="text-green-800">{notice}</p>}
      <form key={mode} className="space-y-4" onSubmit={submit}>
        {mode !== "verify" && mode !== "reset" && (
          <label className="block">Email address
            <input className={field} type="email" required name="email" autoComplete="email" placeholder="Your e-mail address" />
          </label>
        )}
        {mode === "login" && (
          <label className="block">Password
            <input className={field} required type="password" autoComplete="current-password" name="password" placeholder="Your password" />
          </label>
        )}
        {(mode === "register" || mode === "reset") && [1, 2].map(n => (
          <label className="block" key={n}>{n === 1 ? "New password" : "Confirm password"}
            <input className={field} required type="password" minLength={8} autoComplete="new-password"
              name={(mode === "register" ? "password" : "new_password") + n} />
          </label>
        ))}
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button disabled={busy} className="w-full bg-rose-600 text-white font-semibold py-3 rounded-lg disabled:opacity-60">
          {busy ? "Please wait…" : buttons[mode]}
        </button>
      </form>
      <div className="flex flex-wrap gap-4 text-sm underline">
        {mode === "login" ? <>
          <button onClick={() => change("recover")}>Forgot password?</button>
          <button onClick={() => change("resend")}>Resend verification email</button>
        </> : <button onClick={() => change("login")}>Back to login</button>}
      </div>
    </div>
  );
}
