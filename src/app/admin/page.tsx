"use client";

import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";

export default function AdminPage() {
  const router = useRouter();

  const navigateToPublicSite = (hash?: string) => {
    router.push(hash ? `/#${hash}` : "/");
  };

  return <AdminShell onExit={navigateToPublicSite} />;
}
