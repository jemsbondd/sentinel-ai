"use server";

import { redirect } from "next/navigation";
import type { Locale } from "./messages";
import { inventoryRequest, requestOrigin } from "./session";

export async function scheduleMonitoring(locale: Locale, form: FormData) {
  if (!(await requestOrigin())) redirect(`/${locale}/monitoring?result=error`);
  const response = await inventoryRequest("/monitoring/schedule", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      enabled: form.get("enabled") === "on",
      interval_seconds: Number(form.get("interval")),
    }),
  });
  redirect(`/${locale}/monitoring?result=${response?.ok ? "saved" : "error"}`);
}

export async function acknowledgeAlert(locale: Locale, alertId: string) {
  if (!(await requestOrigin())) redirect(`/${locale}/monitoring?result=error`);
  const response = await inventoryRequest(
    `/monitoring/alerts/${encodeURIComponent(alertId)}/acknowledge`,
    { method: "POST" },
  );
  redirect(`/${locale}/monitoring?alert=${encodeURIComponent(alertId)}&result=${response?.ok ? "acknowledged" : "error"}`);
}

export async function saveCollector(locale: Locale, form: FormData) {
  if (!(await requestOrigin())) redirect(`/${locale}/monitoring?result=error`);
  const targets = Array.from(form.entries()).flatMap(([key, protocol]) =>
    key.startsWith("target:") && (protocol === "icmp" || protocol === "snmpv3")
      ? [{ address: key.slice(7), protocol }] : [],
  );
  const response = await inventoryRequest("/collector", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ enabled: form.get("enabled") === "on", targets }),
  });
  redirect(`/${locale}/monitoring?result=${response?.ok ? "saved" : "error"}`);
}
