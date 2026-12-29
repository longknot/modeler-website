import assert from "node:assert/strict";
import { preview } from "astro";
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";

const server = await preview({
  server: { host: "127.0.0.1" },
  logLevel: "error",
});
const url = "http://127.0.0.1:" + server.port + (process.env.SITE_BASE || "/");
let browser;
try {
  browser = await chromium.launch({
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  const page = await browser.newPage({
    viewport: { width: 1366, height: 900 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.on("console", (m) => {
    if (m.type() === "warning") console.warn(m.text().slice(0, 200));
  });
  const shot = async (name) => {
    if (process.env.SHOTS)
      await page.screenshot({
        path: process.env.SHOTS + "/" + name + ".png",
        fullPage: true,
      });
  };
  await page.goto(url);
  const video = page.locator("video");
  assert.equal(await video.evaluate((v) => v.paused && !v.src), true);
  await page.locator("#example").scrollIntoViewIfNeeded();
  await page.waitForSelector("#petals:enabled");
  const canvas = page.locator("canvas");
  // Count lit pixels from the composited frame, independent of GPU readback.
  async function renderedPixels() {
    const bytes = await canvas.screenshot();
    return page.evaluate(async (data) => {
      const image = new Image();
      image.src = "data:image/png;base64," + data;
      await image.decode();
      const sample = document.createElement("canvas");
      sample.width = image.width;
      sample.height = image.height;
      const ctx = sample.getContext("2d");
      ctx.drawImage(image, 0, 0);
      const rgba = ctx.getImageData(0, 0, image.width, image.height).data;
      let lit = 0;
      for (let i = 1; i < rgba.length; i += 4) if (rgba[i] > 90) lit++;
      return lit;
    }, bytes.toString("base64"));
  }
  const before = await renderedPixels();
  assert.ok(before > 1000, "the preview should contain a visible rosette");
  if (process.env.SHOTS)
    await canvas.screenshot({ path: process.env.SHOTS + "/before.png" });
  await shot("desktop");
  await page.locator("#petals").fill("18");
  await page.locator("output").getByText("18").waitFor();
  assert.ok(
    (await renderedPixels()) > before,
    "additional petals should fill more of the view",
  );
  if (process.env.SHOTS)
    await canvas.screenshot({ path: process.env.SHOTS + "/after.png" });
  const download = page.waitForEvent("download");
  await page.locator("#download").click();
  const file = await download;
  assert.equal(file.suggestedFilename(), "rosette.mdg");
  assert.equal(
    await readFile(await file.path(), "utf8"),
    await page.locator("pre code").textContent(),
  );
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  for (const button of await page.locator("[data-copy]").all()) {
    await button.click();
    await button.getByText("Copied").waitFor();
    assert.equal(
      await page.evaluate(() => navigator.clipboard.readText()),
      await button.getAttribute("data-copy"),
    );
  }
  await page.locator("#theme").click();
  await page.reload();
  assert.equal(await page.locator("html.dark").count(), 1);
  await page.locator("#example").scrollIntoViewIfNeeded();
  await page.waitForSelector("#petals:enabled");
  for (const width of [1440, 1024, 840, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(() => window.scrollTo(0, 0));
    const [playground, chatgpt] = await Promise.all(
      ["Open playground", "Open in ChatGPT"].map((name) =>
        page.locator(".hero").getByRole("link", { name }).boundingBox(),
      ),
    );
    assert.ok(playground && chatgpt, "Missing hero links at " + width);
    assert.equal(playground.y, chatgpt.y);
    assert.ok(playground.x + playground.width <= chatgpt.x);
    await shot("dark-" + width);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Overflow at " + width,
    );
  }
  await page.locator("#menu").click();
  assert.ok(await page.getByRole("navigation").isVisible());
  await page.keyboard.press("Escape");
  assert.ok(await page.getByRole("navigation").isHidden());
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForFunction(
    () => document.querySelector("video").currentTime > 0,
  );
  await page.getByRole("button", { name: "Pause preview" }).click();
  assert.ok(await video.evaluate((v) => v.paused));
  assert.deepEqual(errors, []);
  console.log(
    "Passed desktop, mobile, theme, navigation, video, MDG rendering and download checks.",
  );
} finally {
  await browser?.close();
  await server.stop();
}
