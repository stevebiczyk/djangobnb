import { notFound } from "next/navigation";
import AccountForm from "@/app/components/modals/AccountForm";

export default async function Account({ params }: { params: Promise<{ mode: string }> }) {
  const { mode } = await params;
  if (mode !== "verify" && mode !== "reset") notFound();
  return (
    <main className="mx-auto mt-12 max-w-md px-6">
      <h1 className="mb-6 text-2xl font-semibold">
        {mode === "verify" ? "Verify your email" : "Choose a new password"}
      </h1>
      <AccountForm initial={mode} />
    </main>
  );
}
