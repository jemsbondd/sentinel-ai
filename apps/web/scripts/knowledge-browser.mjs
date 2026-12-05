// Browser flow for the AI Knowledge Center and Model Manager (Compose stack with AI_PROVIDER=mock).
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";

const web = process.env.WEB_URL ?? "http://127.0.0.1:3000";
const password = process.env.SMOKE_PASSWORD;
const shots = process.env.UI_SCREENSHOT_DIR;
const run = Date.now().toString(36);
let browser;

before(async () => { if (password) browser = await chromium.launch({ executablePath: process.env.BROWSER_BIN || undefined }); });
after(async () => { await browser?.close(); });

async function signIn(username, viewport = { width: 1440, height: 1000 }) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  await page.goto(web + "/en/sign-in");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(web + "/en");
  return { context, page };
}

async function shot(page, name) {
  if (!shots) return;
  await mkdir(shots, { recursive: true });
  await page.screenshot({ path: join(shots, name), fullPage: true });
}

test("admin uploads, asks with citations; viewer cannot upload", { skip: !password }, async () => {
  // smoke-user-other (admin of a second organization) keeps smoke-user under its login rate limit.
  const { context, page } = await signIn("smoke-user-other");
  try {
    await page.goto(web + "/en/knowledge");
    await assert.doesNotReject(page.getByRole("heading", { name: "AI Knowledge Center" }).waitFor());
    await page.getByText("Uploading documents does not train").waitFor();
    await page.getByLabel("File (PDF or TXT, up to 10 MB)").setInputFiles({
      name: `segment-${run}.txt`, mimeType: "text/plain",
      buffer: Buffer.from(`Helix${run} segment policy. Inbound traffic to Helix${run} is denied by default. Exceptions need an approved change ticket.`),
    });
    await page.getByLabel("Title (optional)").fill(`Helix${run} firewall policy`);
    await page.getByRole("button", { name: "Upload and index" }).click();
    await page.getByText("Document stored.").waitFor();
    await page.getByRole("cell", { name: new RegExp(`Helix${run} firewall policy`) }).waitFor();

    await page.getByLabel("Question").fill(`How is inbound traffic to Helix${run} handled?`);
    await page.getByRole("button", { name: "Ask", exact: true }).click();
    await page.getByRole("heading", { name: "Answer from retrieved knowledge" }).waitFor();
    assert.ok(await page.getByText("[S1]").first().isVisible());
    assert.ok(await page.getByText("Verified findings").isVisible());
    await shot(page, "knowledge-center-en.png");

    await page.goto(web + "/en/ai-models");
    await page.getByRole("heading", { name: "AI Model Manager" }).waitFor();
    assert.ok(await page.getByText("Mock (no model)").first().isVisible());
    await shot(page, "ai-model-manager-en.png");

    await page.goto(web + "/uz/knowledge");
    await page.getByRole("heading", { name: "AI bilimlar markazi" }).waitFor();
    await shot(page, "knowledge-center-uz.png");
  } finally {
    await context.close();
  }

  const viewer = await signIn("smoke-viewer", { width: 390, height: 844 });
  try {
    await viewer.page.goto(web + "/en/knowledge");
    await viewer.page.getByText("Only administrators can upload or delete documents.").waitFor();
    assert.equal(await viewer.page.getByLabel("File (PDF or TXT, up to 10 MB)").count(), 0);
    assert.equal(await viewer.page.getByRole("button", { name: "Upload and index" }).count(), 0);
    await shot(viewer.page, "knowledge-center-mobile-viewer.png");
  } finally {
    await viewer.context.close();
  }
});

test("activity log page streams events; viewer cannot delete", { skip: !password }, async () => {
  const { context, page } = await signIn("smoke-user-other");
  try {
    await page.goto(web + "/en/logs");
    await page.getByRole("heading", { name: "Activity log" }).waitFor();
    await page.getByRole("heading", { name: "Live" }).waitFor();
    await page.locator(".log-row").first().waitFor();
    await page.getByLabel("Search").fill("signed in");
    await page.waitForFunction(() => [...document.querySelectorAll(".log-row .log-msg")].every((n) => n.textContent.includes("signed in")));
    await page.getByRole("button", { name: "Pause" }).click();
    await page.getByRole("heading", { name: "Paused" }).waitFor();
    assert.equal(await page.getByRole("button", { name: "Delete log" }).count(), 1);
    await shot(page, "activity-log-en.png");
    await page.getByLabel("I understand, delete the log permanently").check();
    await page.getByRole("button", { name: "Delete log" }).click();
    await page.getByText("Log deleted.").waitFor();
    await page.getByText("There is no log file").waitFor();
  } finally {
    await context.close();
  }
  const viewer = await signIn("smoke-viewer", { width: 390, height: 844 });
  try {
    await viewer.page.goto(web + "/uz/logs");
    await viewer.page.getByRole("heading", { name: "Faoliyat logi" }).waitFor();
    await viewer.page.getByText("Logni faqat administrator o‘chira oladi.").waitFor();
    assert.equal(await viewer.page.getByRole("button", { name: "Logni o‘chirish" }).count(), 0);
    await shot(viewer.page, "activity-log-mobile-uz.png");
  } finally {
    await viewer.context.close();
  }
});
