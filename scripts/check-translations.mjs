// Impide compilar (y, por tanto, publicar) si una entrada no tiene su versión inglesa.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const POSTS = process.argv[2] ?? "src/content/posts";
const EN = join(POSTS, "en");

const listPosts = dir =>
  readdirSync(dir).filter(f => /\.mdx?$/.test(f) && !f.startsWith("_"));

function read(path) {
  const text = readFileSync(path, "utf8");
  const [, front = "", body = ""] =
    text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/) ?? [];
  const field = name =>
    front.match(new RegExp(`^${name}:[ \\t]*(.*)$`, "m"))?.[1].trim();
  return {
    draft: field("draft") === "true",
    date: field("pubDatetime"),
    title: field("title"),
    body: body.trim(),
  };
}

const errors = [];
for (const file of listPosts(POSTS)) {
  const es = read(join(POSTS, file));
  if (es.draft) continue;

  const enPath = join(EN, file);
  if (!existsSync(enPath)) {
    errors.push(`${file}: falta la versión inglesa en ${enPath}`);
    continue;
  }
  const en = read(enPath);
  if (en.draft) errors.push(`${enPath}: sigue como borrador`);
  if (!en.body) errors.push(`${enPath}: no tiene contenido`);
  if (en.body === es.body) errors.push(`${enPath}: el texto está sin traducir`);
  if (en.title === es.title) errors.push(`${enPath}: el título está sin traducir`);
  if (en.date !== es.date) errors.push(`${enPath}: pubDatetime no coincide`);
}

for (const file of listPosts(EN)) {
  if (!existsSync(join(POSTS, file)))
    errors.push(`${join(EN, file)}: no tiene original en español`);
}

if (errors.length) {
  process.stderr.write(`No se puede publicar:\n- ${errors.join("\n- ")}\n`);
  process.exit(1);
}
process.stdout.write("Traducciones completas.\n");
