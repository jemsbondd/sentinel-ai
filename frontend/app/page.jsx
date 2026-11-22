"use client";

import { useState } from "react";

export default function Home() {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const prompt = new FormData(event.currentTarget).get("prompt").trim();
    setResult(null);
    setError("");

    if (!prompt) {
      setError("Enter a prompt first.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      if (!response.ok) {
        setError("The gateway could not complete the request. Try again.");
        return;
      }
      setResult(await response.json());
    } catch {
      setError("The gateway could not be reached. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main>
      <h1>Sentinel AI</h1>
      <p>The local demo returns your prompt as the response.</p>
      <form onSubmit={submit}>
        <label htmlFor="prompt">Prompt</label>
        <textarea id="prompt" name="prompt" required maxLength={4000} rows={5} />
        <button disabled={pending}>{pending ? "Sending…" : "Send prompt"}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {result && (
        <section aria-live="polite">
          <h2>Response</h2>
          <p>Provider: {result.provider}</p>
          <div className="response">{result.text}</div>
        </section>
      )}
    </main>
  );
}
