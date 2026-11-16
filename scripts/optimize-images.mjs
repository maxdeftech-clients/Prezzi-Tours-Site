import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
const output = "public/assets/optimized";
await fs.mkdir(output, { recursive: true });
const files = [];
async function collect(dir) {
  for (const item of await fs.readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, item.name);
    if (item.isDirectory()) {
      if (file !== output) await collect(file);
    } else if (/\.(png|jpe?g)$/i.test(file)) files.push(file);
  }
}
await collect("public/assets");
await collect("src/assets");
const manifest = {};
let before = 0,
  after = 0;
for (const file of files) {
  const source = await fs.readFile(file);
  const hash = crypto
    .createHash("sha256")
    .update(source)
    .digest("hex")
    .slice(0, 12);
  const meta = await sharp(source).metadata();
  if (!meta.width) continue;
  const widths = [
    ...new Set([320, 640, 1280, 1920].map((w) => Math.min(w, meta.width))),
  ].sort((a, b) => a - b);
  const variants = [];
  for (const width of widths) {
    const name = `${hash}-${width}.webp`,
      target = path.join(output, name);
    try {
      await fs.access(target);
    } catch {
      await sharp(source)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 80, alphaQuality: 100, effort: 5 })
        .toFile(target);
    }
    variants.push({ width, src: `/assets/optimized/${name}` });
  }
  const url = file.startsWith("public/") ? "/" + file.slice(7) : "/" + file;
  manifest[url] = { width: meta.width, height: meta.height, variants };
  before += source.length;
  after += (
    await fs.stat(
      path.join(output, `${hash}-${Math.min(1280, meta.width)}.webp`),
    )
  ).size;
}
await fs.writeFile(
  "src/data/imageManifest.json",
  JSON.stringify(manifest, null, 2) + "\n",
);
console.log(
  JSON.stringify({
    images: files.length,
    originalBytes: before,
    webpBytesAt1280: after,
    reductionPercent: Math.round((1 - after / before) * 100),
  }),
);
