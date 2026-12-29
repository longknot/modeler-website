# modeler.js website

Static Astro and Tailwind CSS homepage for [modelerjs.org](https://modelerjs.org).
The site builds independently of the library, playground and docs checkouts.

## Run locally

Use Node 24 (see `.node-version`). With fnm, run `fnm use 24` first.

```sh
npm ci
npm run dev
```

Open the URL printed by Astro. To test the static production output, run

```sh
npm run check
npx playwright install chromium
npm run test:browser
npm run preview
```

The browser test serves the existing `dist/` locally. Set `SHOTS` to an existing
directory to save desktop and mobile previews. The live example imports the
npm library only as it approaches the viewport. The source remains available
even when the browser cannot initialize a renderer.

## GitHub Pages

Set the repository's Pages source to **GitHub Actions**. The workflow validates
pull requests and deploys checked builds from main on push or manual dispatch.
Set the custom domain to `modelerjs.org` in Pages settings once DNS is ready.

| Repository variable | Default | Purpose |
| --- | --- | --- |
| `SITE_BASE` | `/` | For a project site before the domain switch, use `/modeler-website/` and rebuild. |
| `EXPANDED_SHOWCASE` | `false` | Set to `true` after the playground serves both `/showcase/yggdrasil/` and `/showcase/lilytide/`. Rebuild to feature them in place of Field Oak and Vesper IX. |

The playground, documentation and ChatGPT plugin URLs are in `src/links.ts`.
**Open in ChatGPT** opens the plugin listing. The **ChatGPT** navigation
link opens the installation and authoring guide.

## Content and maintenance

- The logo, favicon, type stack and theme colors follow modeler-docs.
- Showcase stills come from modeler-playground/public/showcase/previews
  and the Field Oak render from outputs/Field-Oak-Modeler.png.
- The nine-second silent preview uses the last four and first five seconds
  of outputs/vingslag-lens.mp4. The poster is a frame from that clip.
- The example, source viewer and download use `src/rosette.mdg`. Each
  setting should produce exactly one ring per petal.
- Keep `public/notices.txt` aligned with Modeler and Lucide upgrades.
  Scoped npm overrides use patched selector packages in Astro's SVG
  optimizer. Revisit these when upgrading Astro or SVGO.
