import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const MANIFEST = "export-manifest.json";
const OWNER = "kurzweil-scorecard";
export const digest = (data: Buffer | string) =>
  createHash("sha256").update(data).digest("hex");
export function validateBasePath(basePath: string) {
  if (!/^\/[a-z0-9][a-z0-9-]*$/.test(basePath))
    throw Error(
      "Expected a single GitHub Pages project path without a trailing slash",
    );
  return basePath;
}
export function filesIn(root: string): string[] {
  if (lstatSync(root).isSymbolicLink())
    throw Error("Symlinks are not allowed in a site bundle");
  return readdirSync(root, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      if (entry.isSymbolicLink())
        throw Error("Symlinks are not allowed in a site bundle");
      if (entry.isDirectory())
        return filesIn(join(root, entry.name)).map(
          (name) => `${entry.name}/${name}`,
        );
      if (!entry.isFile())
        throw Error("Only regular files are allowed in a site bundle");
      return [entry.name];
    });
}
export function validateBundle(
  root: string,
  publicRoot: string,
  basePath: string,
) {
  validateBasePath(basePath);
  const files = filesIn(root).filter((f) => f !== MANIFEST);
  const publicFiles = new Set(filesIn(publicRoot));
  const page =
    /^(?:(?:predictions|methodology|sources|categories|404|_not-found)\/)?(?:index\.(?:html|txt)|__next[\w.$-]*\.txt)$|^404\.html$/;
  const asset =
    /^_next\/static\/(?:[\w.-]+\/)+[\w.-]+\.(?:js|css|woff2?|ttf|svg)$/;
  const summary = /^evidence\/[A-Z0-9-]+\/summary\.json$/;
  for (const file of files) {
    const data = readFileSync(join(root, file));
    if (publicFiles.has(file)) {
      if (digest(data) !== digest(readFileSync(join(publicRoot, file))))
        throw Error(`Public download changed in export: ${file}`);
    } else if (
      !page.test(file) &&
      !asset.test(file) &&
      !summary.test(file) &&
      file !== "sitemap.xml" &&
      file !== "icon.svg" &&
      file !== "share-card.png"
    ) {
      throw Error(`Unexpected export file: ${file}`);
    }
    if (/\.(?:html|js|css|json|txt|md)$/.test(file)) {
      const text = data.toString("utf8");
      if (
        /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|ghp_[a-zA-Z0-9]{30,}|\/Users\/[a-zA-Z0-9_-]+\//.test(
          text,
        )
      )
        throw Error(`Private credential or local path pattern in ${file}`);
      if (file.endsWith(".html")) {
        // Next emits an origin preconnect; it is not a site navigation or asset URL.
        const links = text.replace(/<link\b[^>]*\brel="preconnect"[^>]*>/g, "");
        for (const match of links.matchAll(/(?:href|src)="(\/(?!\/)[^"]*)"/g)) {
          if (!match[1].startsWith(`${basePath}/`))
            throw Error(`Unprefixed URL ${match[1]} in ${file}`);
        }
      }
      if (/\.(?:html|js|txt)$/.test(file)) {
        const leakedDetail = text.match(
          /\/predictions\/(?:K\d+|(?:AUD|DEC|EXE)-\d+)\b/,
        );
        if (leakedDetail)
          throw Error(
            `Internal record page reference ${leakedDetail[0]} leaked into ${file}`,
          );
      }
    }
  }
  for (const required of [
    "index.html",
    "sitemap.xml",
    "share-card.png",
    "predictions/index.html",
    "methodology/index.html",
    "sources/index.html",
    "categories/index.html",
    "404.html",
    ...publicFiles,
  ]) {
    if (!files.includes(required))
      throw Error(`Missing export file: ${required}`);
  }
  const records = JSON.parse(
    readFileSync(join(publicRoot, "data/predictions.json"), "utf8"),
  );
  if (!Array.isArray(records.predictions) || !records.predictions.length)
    throw Error("Missing exported record inventory");
  const intake = JSON.parse(
    readFileSync(
      join(publicRoot, "data/releases/v0.1/predictions.json"),
      "utf8",
    ),
  );
  if (!Array.isArray(intake.predictions) || !intake.predictions.length)
    throw Error("Missing original intake inventory");
  const canonicalIds = records.predictions.map((r: { id: string }) => r.id);
  const intakeIds = intake.predictions.map((r: { id: string }) => r.id);
  for (const id of canonicalIds) {
    if (!files.includes(`evidence/${id}/summary.json`))
      throw Error(`Missing record output: evidence/${id}/summary.json`);
    if (files.includes(`predictions/${id}/index.html`))
      throw Error(`Internal record HTML page should not be exported: ${id}`);
  }
  for (const id of intakeIds) {
    if (!files.includes(`evidence/${id}/summary.json`))
      throw Error(`Missing intake summary: evidence/${id}/summary.json`);
    if (files.includes(`predictions/${id}/index.html`))
      throw Error(`Legacy intake HTML page should not be exported: ${id}`);
  }
  if (
    !files.some((f) => f.endsWith(".js")) ||
    !files.some((f) => f.endsWith(".css"))
  )
    throw Error("Missing scripts or styles");
  return files;
}
export function createManifest(
  root: string,
  basePath: string,
  review: { asOf: string; fullAuditAsOf: string; updatedIds: string[] },
) {
  const files = Object.fromEntries(
    filesIn(root)
      .filter((f) => f !== MANIFEST)
      .map((f) => [f, digest(readFileSync(join(root, f)))]),
  );
  writeFileSync(
    join(root, MANIFEST),
    JSON.stringify(
      {
        owner: OWNER,
        version: 1,
        basePath: validateBasePath(basePath),
        researchSnapshot: review.asOf,
        fullAuditAsOf: review.fullAuditAsOf,
        updatedIds: review.updatedIds,
        files,
      },
      null,
      2,
    ) + "\n",
  );
}
