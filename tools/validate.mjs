#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'registry');
const MANIFEST_PATH = path.join(ROOT, 'manifest.json');

const ICONS_DIR = path.join(ROOT, '_icons');
const UNSAFE_SVG_RE = /<script\b|<foreignObject\b|\bon[a-z]+\s*=|javascript:/i;

const VERSION_RE = /^v?\d+(?:\.\d+)*$/i;
const ID_RE = /^[a-z0-9][a-z0-9._-]*$/;

function parseSemver(version) {
  const parts = String(version)
    .trim()
    .replace(/^[~^=<>vV\s]+/, '')
    .split('-')[0]
    .split('.')
    .map((p) => Number.parseInt(p.replace(/\D.*$/, ''), 10) || 0);
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

function compareSemverDesc(a, b) {
  const [aMaj, aMin, aPat] = parseSemver(a);
  const [bMaj, bMin, bPat] = parseSemver(b);
  return bMaj - aMaj || bMin - aMin || bPat - aPat;
}

function cleanHeadingTitle(raw) {
  return raw
    .trim()
    .replace(/\s+#+\s*$/, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugifyTopic(input) {
  const cleaned = cleanHeadingTitle(input).toLowerCase();
  const slug = cleaned
    .replace(/[\s/]+/g, '-')
    .replace(/[^\p{L}\p{N}._-]+/gu, '-')
    .replace(/-+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '');
  return slug || 'section';
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return null;
  const block = match[1];
  const body = raw.slice(match[0].length);
  const fields = new Map();
  for (const line of block.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const sep = line.indexOf(':');
    if (sep === -1) continue;
    const key = line.slice(0, sep).trim();
    const rawVal = line.slice(sep + 1).trim();
    fields.set(key, rawVal);
  }
  return { fields, body };
}

function stripQuotes(val) {
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    return val.slice(1, -1);
  }
  return val;
}

const errors = [];
const warnings = [];

if (!fs.existsSync(MANIFEST_PATH)) {
  console.error(`ERROR: Missing ${MANIFEST_PATH}`);
  process.exit(1);
}

let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
} catch (err) {
  console.error(`ERROR: Failed to parse manifest.json: ${err.message}`);
  process.exit(1);
}

if (!Array.isArray(manifest)) {
  console.error('ERROR: manifest.json must be a JSON array');
  process.exit(1);
}

const availableIcons = new Set();
if (fs.existsSync(ICONS_DIR) && fs.statSync(ICONS_DIR).isDirectory()) {
  for (const entry of fs.readdirSync(ICONS_DIR, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.svg')) continue;
    const iconName = entry.name.slice(0, -4);
    const svgPath = path.join(ICONS_DIR, entry.name);
    const svgContent = fs.readFileSync(svgPath, 'utf8');
    if (!ID_RE.test(iconName)) {
      errors.push(`registry/_icons/${entry.name}: invalid icon filename`);
    }
    if (!/<svg[\s>]/i.test(svgContent)) {
      errors.push(`registry/_icons/${entry.name}: missing <svg> root element`);
    } else if (UNSAFE_SVG_RE.test(svgContent)) {
      errors.push(`registry/_icons/${entry.name}: contains unsafe SVG content (<script>, <foreignObject>, on*=, or javascript:)`);
    }
    availableIcons.add(iconName);
  }
} else {
  warnings.push('registry/_icons/: directory not found');
}

const seenIds = new Set();
const referencedFiles = new Set();
let totalTopics = 0;

for (const item of manifest) {
  const label = item?.id || JSON.stringify(item);

  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    errors.push(`manifest: entry must be an object (${label})`);
    continue;
  }

  for (const key of Object.keys(item)) {
    if (!['id', 'name', 'latest', 'versions', 'icon'].includes(key)) {
      warnings.push(`manifest [${label}]: unexpected field "${key}"`);
    }
  }

  if (typeof item.id !== 'string' || !ID_RE.test(item.id)) {
    errors.push(`manifest [${label}]: invalid "id" (expected lowercase URL-safe string)`);
    continue;
  }
  if (seenIds.has(item.id)) {
    errors.push(`manifest [${item.id}]: duplicate library id`);
    continue;
  }
  seenIds.add(item.id);

  if (typeof item.name !== 'string' || !item.name.trim()) {
    errors.push(`manifest [${item.id}]: missing or empty "name"`);
  }

  if (item.icon !== undefined) {
    if (typeof item.icon !== 'string' || !ID_RE.test(item.icon)) {
      errors.push(`manifest [${item.id}]: invalid icon "${item.icon}" (expected lowercase filename without .svg)`);
    } else if (!availableIcons.has(item.icon)) {
      errors.push(`manifest [${item.id}]: missing icon file registry/_icons/${item.icon}.svg`);
    }
  }

  if (!Array.isArray(item.versions) || item.versions.length === 0) {
    errors.push(`manifest [${item.id}]: "versions" must be a non-empty array`);
    continue;
  }

  const seenVersions = new Set();
  for (const v of item.versions) {
    if (typeof v !== 'string' || !VERSION_RE.test(v)) {
      errors.push(`manifest [${item.id}]: invalid version "${v}" (expected numeric/SemVer, never "latest")`);
      continue;
    }
    if (seenVersions.has(v)) {
      errors.push(`manifest [${item.id}]: duplicate version "${v}"`);
    }
    seenVersions.add(v);
  }

  if (typeof item.latest !== 'string' || !seenVersions.has(item.latest)) {
    errors.push(`manifest [${item.id}]: "latest" (${item.latest}) is missing from versions[]`);
  }

  const sorted = [...item.versions].sort(compareSemverDesc);
  if (sorted.some((v, idx) => v !== item.versions[idx])) {
    warnings.push(`manifest [${item.id}]: versions[] is not sorted newest-first (${sorted.join(', ')})`);
  }

  for (const ver of seenVersions) {
    const relPath = path.join(item.id, `${ver}.md`);
    const absPath = path.join(ROOT, relPath);
    referencedFiles.add(relPath);

    if (!fs.existsSync(absPath)) {
      errors.push(`${relPath}: file referenced in manifest.json does not exist`);
      continue;
    }

    const raw = fs.readFileSync(absPath, 'utf8');
    const parsed = parseFrontmatter(raw);
    if (!parsed) {
      errors.push(`${relPath}: missing YAML frontmatter`);
      continue;
    }

    const { fields, body } = parsed;
    for (const req of ['name', 'version', 'command', 'description']) {
      if (!fields.has(req) || !stripQuotes(fields.get(req))) {
        warnings.push(`${relPath}: frontmatter missing "${req}"`);
      }
    }

    if (fields.has('version')) {
      const rawVer = fields.get('version');
      const unquoted = stripQuotes(rawVer);
      if (rawVer === unquoted) {
        warnings.push(`${relPath}: frontmatter "version" should be quoted (version: "${unquoted}")`);
      }
      if (unquoted !== ver) {
        warnings.push(`${relPath}: frontmatter version "${unquoted}" does not match filename "${ver}"`);
      }
    }

    if (/\*\*Gotchas:\*\*/i.test(body)) {
      errors.push(`${relPath}: contains forbidden standalone **Gotchas:** section`);
    }

    let inFence = null;
    const seenSlugs = new Map();
    let curTitle = null;
    let curLen = 0;

    const flushTopic = () => {
      if (!curTitle) return;
      const estTokens = Math.round(curLen / 4);
      if (estTokens > 350) {
        warnings.push(`${relPath} [${curTitle}]: ~${estTokens} tokens (exceeds ~300-token guideline)`);
      }
    };

    for (const line of body.split(/\r?\n/)) {
      const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
      if (fenceMatch) {
        const marker = fenceMatch[1];
        if (!inFence) {
          inFence = { char: marker[0], len: marker.length };
        } else if (marker[0] === inFence.char && marker.length >= inFence.len) {
          inFence = null;
        }
        curLen += line.length + 1;
        continue;
      }

      if (!inFence) {
        const headingMatch = line.match(/^##\s+(.+)$/);
        if (headingMatch) {
          flushTopic();
          const title = cleanHeadingTitle(headingMatch[1]);
          const slug = slugifyTopic(title);
          if (seenSlugs.has(slug)) {
            errors.push(`${relPath}: duplicate topic slug "${slug}" ("${title}" collides with "${seenSlugs.get(slug)}")`);
          } else {
            seenSlugs.set(slug, title);
          }
          curTitle = title;
          curLen = 0;
          continue;
        }
      }

      if (curTitle) curLen += line.length + 1;
    }
    flushTopic();

    if (inFence) {
      errors.push(`${relPath}: unclosed code fence`);
    }
    if (seenSlugs.size === 0) {
      errors.push(`${relPath}: no ## topic sections found`);
    }

    totalTopics += seenSlugs.size;
    console.log(`  OK  registry/${relPath} (${seenSlugs.size} topics)`);
  }
}

// Warn about orphan library directories or unreferenced .md files inside registry/
for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name.startsWith('.') || entry.name.startsWith('_')) continue;
  const dirPath = path.join(ROOT, entry.name);
  for (const child of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (!child.isFile() || !child.name.endsWith('.md')) continue;
    const rel = path.join(entry.name, child.name);
    if (!referencedFiles.has(rel)) {
      warnings.push(`${rel}: markdown file is not referenced in manifest.json`);
    }
  }
}

if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) console.warn(`  WARN  ${w}`);
}

if (errors.length > 0) {
  console.error(`\nErrors (${errors.length}):`);
  for (const e of errors) console.error(`  FAIL  ${e}`);
  process.exit(1);
}

console.log(`\nOK: ${manifest.length} libraries, ${referencedFiles.size} version files, ${totalTopics} topics, ${availableIcons.size} icons.`);
