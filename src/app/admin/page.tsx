import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/AdminDashboard";
import { requireSession } from "@/lib/auth";

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center px-4 py-12 text-[var(--mist)]">
          Loading admin console…
        </main>
      }
    >
      <AdminPageContent />
    </Suspense>
  );
}

async function AdminPageContent() {
  const session = await requireSession("admin");
  if (!session) {
    redirect("/login");
  }

  return (
    <main className="flex flex-1 px-4 py-8 sm:py-12">
      <AdminDashboard adminName={session.username} />
    </main>
  );
}
