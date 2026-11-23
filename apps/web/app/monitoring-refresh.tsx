"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function MonitoringRefresh({ label, pending }: { label: string; pending: string }) {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  return (
    <button className="button" type="button" disabled={refreshing}
      onClick={() => startTransition(() => router.refresh())}>
      {refreshing ? pending : label}
    </button>
  );
}
