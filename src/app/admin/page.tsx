"use client";

import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";

export default function AdminPage() {
  const router = useRouter();

  const navigateToPublicSite = (path?: string) => {
    router.push(path || "/");
  };

  return <AdminShell onExit={navigateToPublicSite} />;
}
