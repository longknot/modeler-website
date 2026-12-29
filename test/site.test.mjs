import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { compileGeometry } from "@longknot/modeler";

const html = await readFile("dist/index.html", "utf8");
const source = await readFile("src/rosette.mdg", "utf8");

test("the rosette emits one complete ring per petal at every slider position", () => {
  const size = (count) => {
    const result = compileGeometry(
      source.replace("Petals = 12", "Petals = " + count),
    );
    assert.ok(result.ok, JSON.stringify(result.diagnostics));
    return result.geometry.positions.length;
  };
  const perRing = size(3) / 3;
  assert.ok(perRing > 0);
  for (let count = 4; count <= 24; count++)
    assert.equal(size(count), count * perRing);
});

test("internal navigation, scripts, images, video and notices exist in dist", async () => {
  const base = (process.env.SITE_BASE || "/").replace(/\/$/, "") + "/";
  const paths = [...html.matchAll(/(?:src|href|poster)="(\/[^"]*)"/g)].map(
    (match) => match[1],
  );
  assert.ok(paths.some((path) => path.endsWith(".mp4")));
  assert.ok(paths.some((path) => path.endsWith(".js")));
  for (const path of paths) {
    assert.ok(path.startsWith(base), path);
    const file = path.slice(base.length) || "index.html";
    assert.ok((await stat("dist/" + file)).isFile(), path);
  }
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(html, /https:\/\/modelerjs\.org\//);
});

test("the homepage offers both the ChatGPT plugin and its guide", () => {
  assert.ok(html.includes('href="https://chatgpt.com/plugins/plugins_6b1c3555571c819181c94e088d4f732c"'));
  assert.ok(html.includes('href="https://docs.modelerjs.org/docs/guides/chatgpt/"'));
});

test("featured links match the deployed playground generation", () => {
  assert.ok(html.includes('href="https://docs.modelerjs.org/docs/quickstart/"'));
  assert.ok(html.includes('href="https://playground.modelerjs.org/"'));
  const expanded = process.env.EXPANDED_SHOWCASE === "true";
  for (const title of expanded
    ? ["Lilytide", "Yggdrasil"]
    : ["Field Oak", "Vesper IX"]) {
    assert.ok(html.includes(">" + title + "<"));
  }
  for (const slug of [
    "halcyon",
    "vingslag",
    ...(expanded ? ["lilytide", "yggdrasil"] : ["vesper"]),
  ]) {
    assert.ok(html.includes("https://playground.modelerjs.org/showcase/" + slug + "/"));
  }
});
