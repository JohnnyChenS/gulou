#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const DEFENSIVE_PATTERNS = [
  { label: '不是…而是…', re: /不是[^。！？\n]{1,35}而是/g },
  { label: '不等于/不代表/不替代/不构成', re: /不(?:等于|代表|替代|构成|等同于|意味着|保证|承诺)/g },
  { label: '不要求/不必/不把…当成', re: /不(?:要求|强迫|把[^。！？\n]{1,15}(?:当成|当作))/g },
];

const JARGON_BLACKLIST = [
  '共同的观察语言',
  '形成可交接的循环',
  '把支持放进下一次生活',
  '稳定达标',
  '能力关卡',
  '### 理解检查',
];

function stripNonProse(body) {
  return body
    .replace(/```[\s\S]*?```/g, '')
    .replace(/<details[\s\S]*?<\/details>/gi, '')
    .replace(/^\|.*$/gm, '')
    .replace(/^#{1,6}\s+.*$/gm, '')
    .replace(/^---\s*$/gm, '');
}

function analyzeFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const { content } = matter(raw);

  // Stop before "### 需要时再查" / "## 参考文献" / "## 延伸探索" for prose analysis
  const mainBody = content.split(/\n#{2,3}\s+(?:需要时再查|参考文献|延伸探索)\s*\n/)[0];
  const clean = stripNonProse(mainBody);

  // Extract prose paragraphs (excluding pure list lines, alert headers, and markdown links)
  const rawBlocks = clean.split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
  const proseParagraphs = [];
  const allSentences = [];

  for (const block of rawBlocks) {
    // Strip blockquote marker for sentence analysis, skip alert title lines
    const lines = block
      .split('\n')
      .map(l => l.replace(/^>\s?/, '').trim())
      .filter(l => l && !/^\[!(?:CAUTION|WARNING|TIP|NOTE|IMPORTANT|INFO|DANGER)\]/i.test(l));

    const rawLines = block.split('\n').filter(l => l.trim());
    const isListBlock = rawLines.length > 0
      && /^([-*]|\d+\.)\s+/.test(rawLines[0].trim())
      && rawLines.every(l => /^([-*]|\d+\.)\s+/.test(l.trim()) || /^\s{2,}/.test(l));
    if (!isListBlock && !block.startsWith('>')) {
      const joined = lines
        .join('')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[*_`]/g, '')
        .trim();
      if (joined) proseParagraphs.push(joined);
    }

    for (const line of lines) {
      const cleaned = line
        .replace(/^([-*]|\d+\.)\s+/, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[*_`]/g, '')
        .trim();
      for (const s of cleaned.split(/[。！？]/)) {
        const t = s.trim();
        if (t.length >= 4) allSentences.push(t);
      }
    }
  }

  const avgSentenceLen = allSentences.length
    ? allSentences.reduce((acc, s) => acc + s.length, 0) / allSentences.length
    : 0;
  const longSentences = allSentences.filter(s => s.length > 45);
  const longSentenceRatio = allSentences.length ? longSentences.length / allSentences.length : 0;
  const longParagraphs = proseParagraphs.filter(p => p.length > 180);

  let defensiveCount = 0;
  const defensiveHits = [];
  for (const { label, re } of DEFENSIVE_PATTERNS) {
    const matches = mainBody.match(re) || [];
    if (matches.length) {
      defensiveCount += matches.length;
      defensiveHits.push(`${label} ×${matches.length}`);
    }
  }

  const jargonHits = JARGON_BLACKLIST.filter(term => content.includes(term));
  const hasListOrTable = /(?:^|\n)(?:[-*]|\d+\.|\|)\s+/m.test(mainBody);
  const hasCallout = /^>\s*\[!(?:CAUTION|WARNING|TIP|NOTE|IMPORTANT|DANGER)\]/mi.test(mainBody);

  const issues = [];
  if (avgSentenceLen > 30) {
    issues.push(`平均句长偏长: ${avgSentenceLen.toFixed(1)} 字（建议 ≤ 28 字）`);
  }
  if (longSentenceRatio > 0.2) {
    issues.push(`超过 45 字的长句偏多: ${longSentences.length}/${allSentences.length} (${(longSentenceRatio * 100).toFixed(0)}%，建议 ≤ 20%)`);
  }
  if (longParagraphs.length > 0) {
    issues.push(`存在 ${longParagraphs.length} 个超长自然段（> 180 字）`);
  }
  if (defensiveCount > 2) {
    issues.push(`防御性否定套话过多: ${defensiveCount} 次（${defensiveHits.join('，')}；建议 ≤ 2 次）`);
  }
  if (jargonHits.length > 0) {
    issues.push(`包含禁用元语言/套话: ${jargonHits.join('、')}`);
  }
  if (mainBody.length > 800 && !hasListOrTable) {
    issues.push('正文超过 800 字但缺少列表或表格，易形成阅读密文墙');
  }

  return {
    filePath,
    chars: mainBody.length,
    sentenceCount: allSentences.length,
    avgSentenceLen,
    longSentences,
    longParagraphs,
    defensiveCount,
    defensiveHits,
    jargonHits,
    hasListOrTable,
    hasCallout,
    issues,
  };
}

function main() {
  const targets = process.argv.slice(2).filter(arg => arg !== '--');
  if (targets.length === 0) {
    console.log('用法: npm run check:readability -- <markdown-file> [more-files...]');
    process.exit(1);
  }

  let failed = 0;
  for (const target of targets) {
    const abs = path.resolve(process.cwd(), target);
    const r = analyzeFile(abs);
    const status = r.issues.length === 0 ? 'PASS' : 'WARN';
    if (r.issues.length > 0) failed++;

    console.log(`\n[${status}] ${target}`);
    console.log(`  正文字数: ${r.chars} | 句数: ${r.sentenceCount} | 平均句长: ${r.avgSentenceLen.toFixed(1)} 字`);
    console.log(`  >45字长句: ${r.longSentences.length} | >180字大段: ${r.longParagraphs.length} | 防御套话: ${r.defensiveCount} | 列表/表格: ${r.hasListOrTable ? '有' : '无'} | 警示块: ${r.hasCallout ? '有' : '无'}`);

    if (r.issues.length > 0) {
      for (const issue of r.issues) console.log(`  ! ${issue}`);
      if (r.longSentences.length > 0) {
        console.log('  最长句子示例:');
        for (const s of r.longSentences.slice(0, 2)) {
          console.log(`    - (${s.length}字) ${s.slice(0, 75)}${s.length > 75 ? '…' : ''}`);
        }
      }
    }
  }

  if (failed > 0) process.exitCode = 1;
}

main();
