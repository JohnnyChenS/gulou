#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import MiniSearch from 'minisearch';
import { cjkTokenize } from '../.vitepress/cjk-tokenize.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEBSITE = path.resolve(__dirname, '..');
const SITE = path.join(WEBSITE, 'site');
const SIDEBAR_PATH = path.join(WEBSITE, '.vitepress', 'generated', 'sidebar.json');

function assert(cond, msg) {
  if (!cond) {
    console.error(`  ✗ ${msg}`);
    process.exitCode = 1;
  }
}

console.log('Verifying built VitePress site...');

// 1. Core files & static assets
for (const file of ['index.html', 'directory.html', 'disclaimer.html', 'CNAME', 'robots.txt', 'sitemap.xml', 'favicon.svg', 'favicon.png', 'logo-light.svg', 'logo-dark.svg', 'logo.png', 'api/knowledge-index.json']) {
  assert(fs.existsSync(path.join(SITE, file)), `Missing built file: ${file}`);
}

// 1a. SEO sitemap & canonical sanity checks
const sitemapPath = path.join(SITE, 'sitemap.xml');
if (fs.existsSync(sitemapPath)) {
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const urlMatches = xml.match(/<loc>https:\/\/gulou\.school\/[^<]*<\/loc>/g) || [];
  assert(urlMatches.length >= 200, `Expected >= 200 URLs in sitemap.xml, got ${urlMatches.length}`);
  console.log(`  ✓ Sitemap verified (${urlMatches.length} URLs)`);
}
const homeHtmlPath = path.join(SITE, 'index.html');
if (fs.existsSync(homeHtmlPath)) {
  const homeHtml = fs.readFileSync(homeHtmlPath, 'utf8');
  assert(homeHtml.includes('rel="canonical"'), 'Home index.html missing canonical link');
  assert(homeHtml.includes('property="og:title"'), 'Home index.html missing OpenGraph og:title');
  assert(homeHtml.includes('application/ld+json'), 'Home index.html missing JSON-LD');
}

// 1b. Static knowledge index integrity (for AI agents & feed bots)
const indexPath = path.join(SITE, 'api', 'knowledge-index.json');
if (fs.existsSync(indexPath)) {
  try {
    const idx = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    assert(idx.schema_version === '1.0', `Unexpected knowledge-index schema_version: ${idx.schema_version}`);
    assert(Array.isArray(idx.pages) && idx.pages.length >= 200, `Expected >= 200 indexed pages, got ${idx.pages?.length}`);
    assert(idx.pages.length === idx.total_pages, 'knowledge-index total_pages mismatch');
    assert(idx.agent_ready_pages >= 30, `Expected >= 30 agent_ready_pages, got ${idx.agent_ready_pages}`);
    assert(idx.feed_eligible_pages >= 9, `Expected >= 9 feed_eligible_pages, got ${idx.feed_eligible_pages}`);
    const badCanon = idx.pages.filter(p => !String(p.canonical_url || '').startsWith('https://gulou.school/'));
    assert(badCanon.length === 0, `${badCanon.length} page(s) have invalid canonical_url`);
    console.log(
      `  ✓ Knowledge index verified (${idx.total_pages} pages, ` +
      `${idx.agent_ready_pages} agent-ready, ${idx.feed_eligible_pages} feed-eligible)`,
    );
  } catch (err) {
    assert(false, `Failed to parse api/knowledge-index.json: ${err.message}`);
  }
}

// 2. Sidebar links & label quality
assert(fs.existsSync(SIDEBAR_PATH), 'Missing generated sidebar.json');
const sidebar = JSON.parse(fs.readFileSync(SIDEBAR_PATH, 'utf8'));
const links = [];
function collectLinks(items) {
  for (const item of items) {
    if (item.link) links.push({ text: item.text, link: item.link });
    if (Array.isArray(item.items)) collectLinks(item.items);
  }
}
collectLinks(sidebar);
assert(links.length >= 180, `Expected >= 180 sidebar links, got ${links.length}`);

let missingHtml = 0;
let rawAsciiLabels = 0;
for (const { text, link } of links) {
  const clean = link.replace(/^\/+/, '');
  const htmlRel = clean === ''
    ? 'index.html'
    : clean.endsWith('/')
      ? `${clean}index.html`
      : `${clean}.html`;
  if (!fs.existsSync(path.join(SITE, htmlRel))) {
    console.error(`  ✗ Sidebar link missing built HTML: ${link} -> ${htmlRel}`);
    missingHtml++;
  }
  if (/^[a-z0-9 -]+$/.test(text.trim())) {
    console.error(`  ✗ Raw lowercase ASCII sidebar label: "${text}" (${link})`);
    rawAsciiLabels++;
  }
}
assert(missingHtml === 0, `${missingHtml} sidebar link(s) have no built HTML`);
assert(rawAsciiLabels === 0, `${rawAsciiLabels} sidebar label(s) are untranslated raw filenames`);

// 3. Local search index exists & retrieves real Chinese queries
const chunksDir = path.join(SITE, 'assets', 'chunks');
assert(fs.existsSync(chunksDir), 'Missing VitePress assets/chunks directory');
if (fs.existsSync(chunksDir)) {
  const searchChunks = fs.readdirSync(chunksDir).filter(f => f.includes('localSearchIndex'));
  assert(searchChunks.length > 0, 'Missing VitePress localSearchIndex chunk');
  if (searchChunks.length > 0) {
    const mod = await import(pathToFileURL(path.join(chunksDir, searchChunks[0])).href);
    const ms = MiniSearch.loadJSON(mod.default, {
      fields: ['title', 'titles', 'text'],
      storeFields: ['title', 'titles'],
      tokenize: cjkTokenize,
    });
    for (const term of ['发热', '拍嗝', '黄疸', '产后抑郁', '情绪调节', '差异化探索', '学习画像']) {
      const hits = ms.search(term, { prefix: true, fuzzy: 0.2, boost: { title: 4, text: 2, titles: 1 } });
      assert(hits.length > 0, `Search index returned 0 hits for query: ${term}`);
    }
    console.log(`  ✓ Search index verified (${searchChunks.length} chunk(s), real CJK queries matched)`);
  }
}

if (!process.exitCode) {
  console.log(`  ✓ All ${links.length} sidebar links verified against built HTML`);
  console.log('  ✓ Site verification passed!');
}
