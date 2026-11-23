"use server";

import { redirect } from "next/navigation";
import { inventoryRequest, requestOrigin } from "./session";
import type { Locale } from "./messages";

export async function saveAsset(locale: Locale, id: string | null, form: FormData) {
  if (!await requestOrigin()) redirect(`/${locale}/assets?result=error`);
  const response = await inventoryRequest(id ? `/assets/${encodeURIComponent(id)}` : "/assets", {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: form.get("name"), address: form.get("address"), kind: form.get("kind") }),
  });
  redirect(`/${locale}/assets?result=${response?.ok ? "saved" : "error"}`);
}

export async function deleteAsset(locale: Locale, id: string, form: FormData) {
  if (!await requestOrigin() || form.get("confirm") !== "on") redirect(`/${locale}/assets?result=error`);
  const response = await inventoryRequest(`/assets/${encodeURIComponent(id)}`, { method: "DELETE" });
  redirect(`/${locale}/assets?result=${response?.ok ? "saved" : "error"}`);
}

export async function simulateDiscovery(locale: Locale, form: FormData) {
  if (!await requestOrigin()) redirect(`/${locale}/assets?result=error`);
  const dryRun = form.get("mode") !== "commit";
  const response = await inventoryRequest("/discovery", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cidr: form.get("cidr"), dry_run: dryRun }),
  });
  const result = response?.ok ? "saved" : response?.status === 429 ? "limited" : "error";
  redirect(`/${locale}/assets?result=${result}`);
}
