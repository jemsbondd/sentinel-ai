"use client";

import { useFormStatus } from "react-dom";

export function Submit({ label, pending }: { label: string; pending: string }) {
  const { pending: submitting } = useFormStatus();
  return <button className="button" disabled={submitting}>{submitting ? pending : label}</button>;
}
