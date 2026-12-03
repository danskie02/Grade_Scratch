"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type LogoutButtonProps = {
  tone?: "onLight" | "onDark";
};

export function LogoutButton({ tone = "onLight" }: LogoutButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const classes =
    tone === "onDark"
      ? "border-[var(--mist)] text-[var(--mist)] hover:border-[var(--ticket)] hover:text-[var(--ticket)]"
      : "border-[var(--ink-faint)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]";

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className={`rounded-md border bg-transparent px-3 py-1.5 text-sm transition disabled:opacity-60 ${classes}`}
    >
      {loading ? "Signing out…" : "Sign out"}
    </button>
  );
}
