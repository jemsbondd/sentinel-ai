import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Locale } from "./messages";

const cookieName = "sentinel_session";

function request(path: string, options: RequestInit = {}) {
  const api = process.env.SENTINEL_API_URL ?? "http://127.0.0.1:8000";
  return fetch(api + "/auth/" + path, {
    ...options,
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  }).catch(() => null);
}

function authorization(token: string) {
  return { Authorization: "Bearer " + token };
}

export async function currentSession(): Promise<{ username?: string; unavailable?: boolean } | null> {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const response = await request("me", { headers: authorization(token) });
  if (response?.status === 401) return null;
  if (!response?.ok) return { unavailable: true };
  return response.json();
}

export async function signIn(locale: Locale, form: FormData) {
  "use server";
  const username = form.get("username");
  const password = form.get("password");
  if (typeof username !== "string" || typeof password !== "string"
      || !username.trim() || username.length > 64 || !password || password.length > 256) {
    redirect(`/${locale}/sign-in?error=invalid`);
  }
  const response = await request("login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: username.trim(), password }),
  });
  if (!response?.ok) {
    const status = response?.status;
    const error = status === 401 || status === 422 ? "invalid" : status === 429 ? "limited" : "unavailable";
    redirect(`/${locale}/sign-in?error=${error}`);
  }

  const { access_token, expires_in } = await response.json();
  (await cookies()).set(cookieName, access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.SESSION_COOKIE_SECURE === "true",
    path: "/",
    maxAge: expires_in,
  });
  redirect(`/${locale}`);
}

export async function signOut(locale: Locale) {
  "use server";
  const store = await cookies();
  const token = store.get(cookieName)?.value;
  if (token) {
    const response = await request("logout", { method: "POST", headers: authorization(token) });
    if (!response?.ok && response?.status !== 401) {
      redirect(`/${locale}?error=unavailable`);
    }
  }
  store.delete(cookieName);
  redirect(`/${locale}`);
}
