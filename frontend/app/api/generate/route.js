export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ detail: "Invalid JSON" }, { status: 400 });
  }

  const baseUrl = process.env.API_BASE_URL ?? "http://127.0.0.1:8000";
  try {
    const upstream = await fetch(new URL("/api/generate", baseUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
    });
    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return Response.json({ detail: "AI Gateway unavailable" }, { status: 502 });
  }
}
