#!/usr/bin/env node
// Generates content/docs/integrations/api-reference.md from the vendored
// OpenAPI document (openapi/sysward-v2.json).
//
//   node scripts/gen-api-reference.mjs           write the page
//   node scripts/gen-api-reference.mjs --check   fail if the committed page differs
//
// npm run gen:api   and   npm run check:api   run the two modes.
// The spec keeps its key order (paths, parameters, properties), and so does the
// page. openapi/sysward-v2.json is converted from openapi/sysward-v2.yaml in the
// app repo with key order kept (the live openapi.json has sorted keys, so it is
// not used). To refresh: convert the YAML to JSON (2-space indent), replace
// openapi/sysward-v2.json, and run gen:api.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const specPath = join(root, "openapi", "sysward-v2.json");
const outPath = join(root, "content", "docs", "integrations", "api-reference.md");

const spec = JSON.parse(readFileSync(specPath, "utf8"));

// ---------------------------------------------------------------- schema helpers

function deref(node) {
  const seen = new Set();
  while (node && node.$ref) {
    if (seen.has(node.$ref)) throw new Error(`$ref loop at ${node.$ref}`);
    seen.add(node.$ref);
    const parts = node.$ref.replace(/^#\//, "").split("/");
    let cur = spec;
    for (const p of parts) {
      cur = cur?.[p.replace(/~1/g, "/").replace(/~0/g, "~")];
      if (cur === undefined) throw new Error(`unresolved $ref ${node.$ref}`);
    }
    node = cur;
  }
  return node;
}

// resolve returns a schema with $ref and allOf folded in.
function resolve(schema) {
  schema = deref(schema);
  if (!schema?.allOf) return schema;
  const { allOf, ...outer } = schema;
  const merged = { ...outer, properties: { ...(outer.properties ?? {}) }, required: [...(outer.required ?? [])] };
  for (const part of allOf) {
    const r = resolve(part);
    for (const [k, v] of Object.entries(r)) {
      if (k === "properties") Object.assign(merged.properties, v);
      else if (k === "required") merged.required.push(...v);
      else if (!(k in merged)) merged[k] = v;
    }
  }
  if (!Object.keys(merged.properties).length) delete merged.properties;
  if (!merged.required.length) delete merged.required;
  return merged;
}

function typeOf(schema) {
  const s = resolve(schema);
  let t = s.type ?? (s.properties ? "object" : "any");
  if (t === "array") {
    const item = s.items ? resolve(s.items) : {};
    t = `array of ${item.type ?? (item.properties ? "object" : "any")}`;
  } else if (t === "object" && s.additionalProperties && typeof s.additionalProperties === "object" && !s.properties) {
    t = `object (map of ${resolve(s.additionalProperties).type ?? "any"})`;
  }
  if (s.format) t += ` (${s.format})`;
  if (s.nullable) t += ", or null";
  return t;
}

function code(v) {
  return "`" + String(v).replace(/`/g, "'") + "`";
}

// sentence joins limit phrases into capitalised sentences: "One of `a`, `b`."
function sentence(parts) {
  return parts.filter(Boolean).map((s) => s.charAt(0).toUpperCase() + s.slice(1) + ".").join(" ");
}

function limitsOf(schema) {
  const s = resolve(schema);
  const items = s.type === "array" && s.items ? resolve(s.items) : null;
  const out = [];
  if (s.enum) out.push(`one of ${s.enum.filter((v) => v !== null).map(code).join(", ")}`);
  if (items?.enum) out.push(`each one of ${items.enum.map(code).join(", ")}`);
  if (s.default !== undefined) out.push(`default ${code(s.default)}`);
  if (s.minimum !== undefined) out.push(`minimum ${s.minimum}`);
  if (s.maximum !== undefined) out.push(`maximum ${s.maximum}`);
  if (s.minLength !== undefined) out.push(`at least ${s.minLength} character${s.minLength === 1 ? "" : "s"}`);
  if (s.maxLength !== undefined) out.push(`at most ${s.maxLength} characters`);
  if (s.minItems !== undefined) out.push(`at least ${s.minItems} item${s.minItems === 1 ? "" : "s"}`);
  if (s.maxItems !== undefined) out.push(`at most ${s.maxItems} items`);
  if (items?.minimum !== undefined) out.push(`each at least ${items.minimum}`);
  if (items?.maxLength !== undefined) out.push(`each at most ${items.maxLength} characters`);
  if (s.uniqueItems) out.push("no repeats");
  if (s.pattern) out.push(`pattern ${code(s.pattern)}`);
  if (s.not?.enum) out.push(`not ${s.not.enum.map(code).join(", ")}`);
  return sentence(out);
}

// cell makes text safe for one table cell.
function cell(text) {
  return String(text ?? "")
    .replace(/\s*\n\s*/g, " ")
    .replace(/\|/g, "\\|")
    .trim();
}

// prose turns a spec description into Markdown that fits under a ### heading:
// headings inside it become ####, trailing spaces go.
function prose(text) {
  return String(text ?? "")
    .replace(/^#{1,6}\s+(.*)$/gm, "#### $1")
    .replace(/[ \t]+$/gm, "")
    .trim();
}

function table(header, rows) {
  const lines = [`| ${header.join(" | ")} |`, `| ${header.map(() => "---").join(" | ")} |`];
  for (const r of rows) lines.push(`| ${r.map(cell).join(" | ")} |`);
  return lines.join("\n");
}

// Nested fields are listed down to this many levels (results[].jobs[].id is 3);
// deeper ones are in the OpenAPI document.
const MAX_DEPTH = 3;
let truncated = false;

// flatten lists the fields of an object schema, nested ones with dotted names.
function describe(desc, limits, note) {
  let d = String(desc ?? "").replace(/\s*\n\s*/g, " ").trim();
  if (d && !/[.!?:]$/.test(d)) d += ".";
  return [note, d, limits].filter(Boolean).join(" ");
}

function responseNote(required, nullable) {
  const out = [];
  if (!required) out.push("Not always present.");
  if (nullable) out.push("Can be null.");
  return out.join(" ");
}

function flatten(schema, prefix = "", trail = [], depth = 1, response = false) {
  const s = resolve(schema);
  const rows = [];
  const props = s.properties ?? {};
  const required = new Set(s.required ?? []);
  for (const [name, raw] of Object.entries(props)) {
    const p = resolve(raw);
    rows.push([
      code(prefix + name),
      typeOf(raw).replace(/, or null$/, ""),
      describe(p.description, limitsOf(raw), response ? responseNote(required.has(name), p.nullable) : required.has(name) ? "Required." : ""),
    ]);
    if (depth >= MAX_DEPTH) {
      if (p.properties || (p.type === "array" && p.items && resolve(p.items).properties)) truncated = true;
      continue;
    }
    const refName = raw.$ref ?? raw.allOf?.find((a) => a.$ref)?.$ref ?? raw.items?.$ref;
    if (refName && trail.includes(refName)) continue;
    const nextTrail = refName ? [...trail, refName] : trail;
    if (p.type === "array" && p.items) {
      const item = resolve(p.items);
      if (item.properties) rows.push(...flatten(p.items, `${prefix}${name}[].`, nextTrail, depth + 1, response));
    } else if (p.properties) {
      rows.push(...flatten(raw, `${prefix}${name}.`, nextTrail, depth + 1, response));
    }
  }
  return rows;
}

function fieldsTable(schema, response = false) {
  const s = resolve(schema);
  if (!s.properties) return null;
  truncated = false;
  const rows = flatten(schema, "", [], 1, response);
  const t = table(["Field", "Type", "Description"], rows);
  return truncated ? `${t}\n\nFields nested deeper than this are listed in the [OpenAPI document](https://sysward.com/api/v2/openapi.json).` : t;
}

// ---------------------------------------------------------------- operations

const METHODS = new Set(["get", "post", "put", "patch", "delete", "head", "options"]);

function operations() {
  const ops = [];
  for (const [path, item] of Object.entries(spec.paths)) {
    for (const method of Object.keys(item).filter((k) => METHODS.has(k))) {
      ops.push({ path, method, op: item[method], shared: item.parameters ?? [] });
    }
  }
  return ops;
}

function scopeOf({ method, op, path }) {
  if (Array.isArray(op.security) && op.security.length === 0) return null;
  if (method === "get") return ["read"];
  const both = /Needs\s+both\s+the\s+`(patch|manage)`\s+and\s+the\s+`(patch|manage)`\s+scope/.exec(op.description ?? "");
  if (both) return [both[1], both[2]];
  const m = /Needs\s+the\s+`(patch|manage)`\s+scope/.exec(op.description ?? "");
  if (!m) throw new Error(`${method.toUpperCase()} ${path}: cannot tell which scope this write needs`);
  return [m[1]];
}

const KNOWN_CODES = new Set(
  [...(resolve(spec.components.schemas.Problem).properties.code.description ?? "").matchAll(/`([a-z_]+)`/g)].map((m) => m[1]),
);
for (const c of ["report_in_progress", "invalid_acknowledgement", "forbidden_origin"]) KNOWN_CODES.add(c);

function codesOf(response) {
  const r = deref(response);
  const found = [];
  for (const m of (r.description ?? "").matchAll(/`([a-z_]+)`/g)) {
    if (KNOWN_CODES.has(m[1]) && !found.includes(m[1])) found.push(m[1]);
  }
  if (found.length) return found;
  const ex = r.content?.["application/problem+json"]?.example?.code;
  return ex ? [ex] : [];
}

function errorRows(op) {
  const rows = [];
  for (const [status, response] of Object.entries(op.responses ?? {})) {
    if (status.startsWith("2")) continue;
    const r = deref(response);
    const title = r.content?.["application/problem+json"]?.example?.title ?? "";
    rows.push([`${status}${title ? ` ${title}` : ""}`, codesOf(response).map(code).join(", "), r.description ?? ""]);
  }
  rows.sort((a, b) => parseInt(a[0], 10) - parseInt(b[0], 10));
  return rows;
}

function renderOperation(entry) {
  const { path, method, op, shared } = entry;
  const out = [];
  out.push(`### ${code(`${method.toUpperCase()} ${path}`)}`);
  // The summary opens the first paragraph of the description.
  const lead = `**${op.summary.replace(/[.:]$/, "")}.**`;
  const desc = op.description ? prose(op.description) : "";
  if (desc && /^[A-Za-z`*]/.test(desc)) out.push(`${lead} ${desc}`);
  else {
    out.push(lead);
    if (desc) out.push(desc);
  }

  const scope = scopeOf(entry);
  out.push(
    scope
      ? `**Required ${scope.length > 1 ? "scopes" : "scope"}:** ${scope.map(code).join(" and ")}`
      : "**Required scope:** none. No token is needed.",
  );

  const params = [...shared, ...(op.parameters ?? [])].map((p) => {
    const r = deref(p);
    return [code(r.name), `${typeOf(r.schema)} (${r.in})`, describe(r.description, limitsOf(r.schema), r.required ? "Required." : "")];
  });
  if (params.length) {
    out.push("**Parameters:**");
    out.push(table(["Name", "Type", "Description"], params));
  }

  const body = op.requestBody ? deref(op.requestBody) : null;
  if (body) {
    const json = body.content?.["application/json"];
    out.push(`**Request body** (JSON${body.required ? ", required" : ""}):`);
    if (body.description) out.push(prose(body.description));
    const ft = json ? fieldsTable(json.schema) : null;
    if (ft) out.push(ft);
    const examples = json?.examples
      ? Object.values(json.examples).map((e) => ({ summary: e.summary, value: e.value }))
      : json?.example !== undefined
        ? [{ summary: "Example", value: json.example }]
        : [];
    for (const e of examples) {
      out.push(`*${e.summary}:*`);
      out.push("```json\n" + JSON.stringify(e.value, null, 2) + "\n```");
    }
  }

  const successes = Object.entries(op.responses ?? {}).filter(([s]) => s.startsWith("2"));
  for (const [status, response] of successes) {
    const r = deref(response);
    out.push(`**Success response:** ${code(status)}${r.description ? ` — ${cell(r.description)}` : ""}`);
    if (r.headers && Object.keys(r.headers).length) {
      const rows = Object.entries(r.headers).map(([name, h]) => [code(name), deref(h).description ?? ""]);
      out.push(table(["Response header", "Description"], rows));
    }
    for (const [mediaType, media] of Object.entries(r.content ?? {})) {
      const schema = media.schema ? resolve(media.schema) : null;
      if (schema?.properties) {
        out.push(`Body (${code(mediaType)}):`);
        out.push(fieldsTable(media.schema, true));
      } else {
        out.push(`Body (${code(mediaType)}): ${cell(schema?.description ?? "")}`.trimEnd());
        if (typeof media.example === "string") {
          const lang = mediaType.includes("json") ? "json" : "bash";
          out.push("```" + lang + "\n" + prose(media.example) + "\n```");
        }
      }
    }
  }

  const errors = errorRows(op);
  if (errors.length) {
    out.push("**Errors:**");
    out.push(table(["Status", "Code", "When"], errors));
  }
  return out.join("\n\n");
}

// ---------------------------------------------------------------- page

function render() {
  const ops = operations();
  const byTag = new Map(spec.tags.map((t) => [t.name, []]));
  for (const e of ops) {
    const tag = e.op.tags?.[0];
    if (!byTag.has(tag)) throw new Error(`${e.method} ${e.path}: tag ${tag} is not declared`);
    byTag.get(tag).push(e);
  }

  const lines = [];
  lines.push(`---
# Generated by scripts/gen-api-reference.mjs from openapi/sysward-v2.json. Do not edit by hand: run \`npm run gen:api\`.
title: "API reference"
description: "Every operation of the SysWard REST API: paths, parameters, request bodies, responses, and error codes."
lead: "Every operation of the SysWard REST API, generated from its OpenAPI document."
date: 2026-12-07T00:00:00+00:00
lastmod: 2026-12-07T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "integrations"
weight: 7
toc: true
---

<!-- Generated by scripts/gen-api-reference.mjs from openapi/sysward-v2.json. Do not edit by hand: run \`npm run gen:api\`, and \`npm run check:api\` fails when this page is out of date. -->

This page lists every operation of the SysWard REST API (version ${spec.info.version}). For how to create a
token, authenticate, page through lists, and handle rate limits and errors, read the
[REST API guide](/docs/integrations/api/). The same description is available as an
[OpenAPI document](https://sysward.com/api/v2/openapi.json) for code generators and API tools.

All paths are relative to \`https://sysward.com/api/v2\`. Every operation except \`GET /openapi.json\` needs an
API token sent as \`Authorization: Bearer $SYSWARD_TOKEN\`. Each operation lists the scope it needs; every token has
\`read\`.`);

  for (const tag of spec.tags) {
    const entries = byTag.get(tag.name);
    if (!entries.length) continue;
    lines.push(`## ${tag.name}`);
    if (tag.description) lines.push(prose(tag.description));
    for (const e of entries) lines.push(renderOperation(e));
  }
  return lines.join("\n\n") + "\n";
}

const page = render();

if (process.argv.includes("--check")) {
  const current = existsSync(outPath) ? readFileSync(outPath, "utf8") : "";
  if (current !== page) {
    console.error("check:api: content/docs/integrations/api-reference.md is out of date. Run `npm run gen:api` and commit the result.");
    process.exit(1);
  }
  console.log(`check:api: OK (${operations().length} operations)`);
} else {
  writeFileSync(outPath, page);
  console.log(`gen:api: wrote ${outPath.slice(root.length)} (${operations().length} operations)`);
}
