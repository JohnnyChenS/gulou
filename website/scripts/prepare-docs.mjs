#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import matter from 'gray-matter';

const require = createRequire(import.meta.url);
const { SLUG_MAP } = require('./slug-map.js');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT = path.resolve(__dirname, '../..');
const WEBSITE = path.resolve(__dirname, '..');
const CONTENT_OUT = path.join(WEBSITE, 'content');
const PUBLIC_OUT = path.join(CONTENT_OUT, 'public');
const GENERATED_DIR = path.join(WEBSITE, '.vitepress', 'generated');

const CONTENT_DIRS = ['stages', 'paths', 'interests', 'references'];
const SKIP = new Set(['.git', '.claude', '.sisyphus', 'node_modules', 'CLAUDE.md', 'CONTRIBUTING.md', '.DS_Store']);

const TITLE_OVERRIDES = {
  'stages/家庭期（25-45岁）/育儿指导/_index.md': '育儿指导总览',
  'stages/家庭期（25-45岁）/育儿指导/emergency-safety.md': '母婴急症求助卡',
  'stages/家庭期（25-45岁）/育儿指导/父母自身/_index.md': '父母支持总览',
  'roadmap.md': '项目路线图',
};

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function resolveMdPath(chineseRel) {
  const parts = toPosix(chineseRel).split('/');
  const resolved = parts.map((part, i) => {
    if (i === parts.length - 1) {
      if (part === '_index.md') return 'index.md';
      if (part.endsWith('.md')) {
        const base = part.slice(0, -3);
        return `${SLUG_MAP[base] || base}.md`;
      }
      return SLUG_MAP[part] || part;
    }
    return SLUG_MAP[part] || part;
  });
  return resolved.join('/');
}

function resolveUrlPath(chineseRel) {
  const mdPath = resolveMdPath(chineseRel);
  if (mdPath === 'index.md') return '/';
  if (mdPath.endsWith('/index.md')) {
    return '/' + mdPath.slice(0, -'index.md'.length);
  }
  if (mdPath.endsWith('.md')) {
    return '/' + mdPath.slice(0, -3);
  }
  return '/' + mdPath;
}

function safeMatter(raw, rel) {
  try {
    return matter(raw);
  } catch (err) {
    console.warn(`  ⚠ YAML parse warning in ${rel}: ${err.message.split('\n')[0]}`);
    return { data: {}, content: raw };
  }
}

function collectFiles(dir, base) {
  const mdFiles = [];
  const assetFiles = [];
  if (!fs.existsSync(dir)) return { mdFiles, assetFiles };

  function walk(current) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (SKIP.has(entry.name) || entry.name.startsWith('.')) continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith('.md')) {
        mdFiles.push({ full, rel: toPosix(path.relative(base, full)) });
      } else {
        assetFiles.push({ full, rel: toPosix(path.relative(base, full)) });
      }
    }
  }
  walk(dir);
  return { mdFiles, assetFiles };
}

function extractH1(content) {
  const match = String(content || '').match(/^#\s+(.+?)\s*$/m);
  return match ? match[1].replace(/[`*_]/g, '').trim() : '';
}

function isSlugLikeAscii(str) {
  return typeof str === 'string' && /^[a-z0-9-]+$/i.test(str.trim());
}

function extractTitle(rel, fm, content) {
  if (TITLE_OVERRIDES[rel]) return TITLE_OVERRIDES[rel];
  const h1 = extractH1(content);
  const candidates = [fm.topic, fm.name, fm.stage_name, h1];
  for (const c of candidates) {
    if (c && String(c).trim() && !isSlugLikeAscii(String(c))) {
      return String(c).trim();
    }
  }
  if (h1) return h1;
  const base = path.basename(rel, '.md');
  return base === '_index' ? '总览' : base.replace(/[-_]+/g, ' ');
}

function extractDescription(fm, content) {
  if (fm.description) return String(fm.description).trim();
  const lines = String(content || '').split('\n');
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith('#') || t.startsWith('>') || t.startsWith('|') || t.startsWith('-') || t.startsWith('<') || t === '---') {
      continue;
    }
    return t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '').slice(0, 140);
  }
  return '鼓楼 — 覆盖全人生阶段的成长知识库';
}

function formatAgeRange(ageRange) {
  if (!ageRange) return '';
  return String(ageRange)
    .replace(/^prenatal-(\d+)m$/, '产前至 $1 个月')
    .replace(/^(\d+)-(\d+)([ym])$/, (_, start, end, unit) => `${start}–${end}${unit === 'y' ? '岁' : '个月'}`)
    .replace(/^(\d+)(?:y\+|\+y)$/, '$1 岁及以上');
}

function rewriteMarkdownLinks(content, sourceRel, allPagesByRel, brokenLinks) {
  // Split around fenced code blocks so code examples are never modified
  const segments = content.split(/(```[\s\S]*?```)/g);
  const sourceDir = path.posix.dirname(sourceRel);

  return segments.map((seg, idx) => {
    if (idx % 2 === 1) return seg; // inside fenced code block

    return seg.replace(/(!?\[[^\]]*\]\()([^)"'\s]+)((?:\s+"[^"]*")?\))/g, (match, prefix, rawTarget, suffix) => {
      if (prefix.startsWith('!')) return match; // keep image links as-is
      if (/^(https?:|mailto:|tel:|#)/i.test(rawTarget)) return match;

      const [pathAndQuery, hashPart] = rawTarget.split('#');
      const [rawPath] = pathAndQuery.split('?');
      if (!rawPath || !rawPath.endsWith('.md')) return match;

      let decoded;
      try {
        decoded = decodeURIComponent(rawPath);
      } catch {
        decoded = rawPath;
      }

      const resolvedRel = decoded.startsWith('/')
        ? path.posix.normalize(decoded.slice(1))
        : path.posix.normalize(path.posix.join(sourceDir, decoded));

      if (!allPagesByRel.has(resolvedRel)) {
        brokenLinks.push({ from: sourceRel, rawTarget, resolvedRel });
      }

      const targetUrl = resolveUrlPath(resolvedRel);
      const anchor = hashPart ? `#${hashPart}` : '';
      return `${prefix}${targetUrl}${anchor}${suffix}`;
    });
  }).join('');
}

function linkifyReference(refText) {
  const str = String(refText).trim();
  if (/\[[^\]]+\]\(https?:\/\//.test(str)) return str;
  return str.replace(/(https?:\/\/[^\s)<>]+)/g, '<$1>');
}

function appendReferencesSection(content, references) {
  if (!Array.isArray(references) || references.length === 0) return content;
  if (/^##\s+参考文献\s*$/m.test(content)) return content;
  const items = references
    .filter(r => typeof r === 'string' && r.trim())
    .map(r => `- ${linkifyReference(r)}`)
    .join('\n');
  if (!items) return content;
  return `${content.trimEnd()}\n\n## 参考文献\n\n${items}\n`;
}

function serializeFrontmatter(obj) {
  const lines = ['---'];
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined || value === null || value === '') continue;
    lines.push(`${key}: ${JSON.stringify(value)}`);
  }
  lines.push('---');
  return lines.join('\n');
}

function buildSidebarTree(allPagesByRel) {
  const placed = new Set();

  function pageItem(rel, customText) {
    const page = allPagesByRel.get(rel);
    if (!page) return null;
    placed.add(rel);
    return {
      text: customText || page.title,
      link: page.url,
    };
  }

  // Explicit logical Chinese reading order for key folders (unlisted files fall back to alpha)
  const FOLDER_ORDER = {
    'stages/家庭期（25-45岁）/育儿指导/0-3岁/日常护理/': [
      'holding-newborn-01.md',
      'feeding-guide-01.md',
      'burping-guide-01.md',
      'diaper-changing-01.md',
      'crying-checklist-01.md',
      'newborn-sleep-01.md',
      'colic-relief-01.md',
      'bathing-care-01.md',
      'newborn-skin-care-01.md',
      'vaccination-guide-01.md',
      'fever-and-febrile-seizure-01.md',
      'complementary-feeding-and-oral-care-01.md',
      'home-travel-safety-01.md',
      'toilet-readiness-01.md',
    ],
    'stages/家庭期（25-45岁）/育儿指导/0-3岁/身体能力/': [
      'gross-motor-01.md',
      'fine-motor-01.md',
      'oral-motor-01.md',
      'sensory-integration-01.md',
    ],
    'stages/家庭期（25-45岁）/育儿指导/0-3岁/认知与心理/': [
      'attachment-01.md',
      'emotional-co-regulation-01.md',
      'joint-attention-01.md',
      'object-permanence-01.md',
      'symbolic-thinking-01.md',
      'early-reading-01.md',
      'screen-time-01.md',
      'self-awareness-01.md',
      'toddler-autonomy-01.md',
      'toddler-social-play-01.md',
      'toddler-rules-boundaries-01.md',
    ],
    'stages/家庭期（25-45岁）/育儿指导/父母自身/产后调适/': [
      'parental-wellbeing-01.md',
      'sleep-deprivation-01.md',
      'postpartum-depression-01.md',
    ],
    'stages/家庭期（25-45岁）/育儿指导/父母自身/育儿压力/': [
      'parenting-anxiety-01.md',
      'perfectionism-trap-01.md',
      'comparison-anxiety-01.md',
    ],
    'stages/家庭期（25-45岁）/育儿指导/父母自身/关系维护/': [
      'couple-adjustment-01.md',
      'intergenerational-parenting-01.md',
      'parenting-support-network-01.md',
    ],
    'stages/家庭期（25-45岁）/育儿指导/父母自身/自我照顾/': [
      'parent-me-time-01.md',
      'identity-maintenance-01.md',
      'parent-health-01.md',
    ],
  };

  function folderItems(prefix, { exclude = [], sortFn } = {}) {
    const excludeSet = new Set(exclude);
    const priorityList = FOLDER_ORDER[prefix];
    const matching = Array.from(allPagesByRel.values()).filter(p => {
      if (!p.rel.startsWith(prefix)) return false;
      const rest = p.rel.slice(prefix.length);
      if (rest.includes('/')) return false;
      if (excludeSet.has(p.rel)) return false;
      return true;
    });
    matching.sort(sortFn || ((a, b) => {
      if (a.rel.endsWith('/_index.md')) return -1;
      if (b.rel.endsWith('/_index.md')) return 1;
      if (priorityList) {
        const nameA = a.rel.slice(prefix.length);
        const nameB = b.rel.slice(prefix.length);
        const idxA = priorityList.indexOf(nameA);
        const idxB = priorityList.indexOf(nameB);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
      }
      return a.rel.localeCompare(b.rel, 'en', { numeric: true });
    }));
    return matching.map(p => pageItem(p.rel)).filter(Boolean);
  }

  function ageGroupNode(ageDir, label, subfolders) {
    const base = `stages/家庭期（25-45岁）/育儿指导/${ageDir}/`;
    const items = [];
    const idx = pageItem(`${base}_index.md`, '本阶段总览');
    if (idx) items.push(idx);

    for (const [subDir, subLabel] of subfolders) {
      const subItems = folderItems(`${base}${subDir}/`);
      if (subItems.length > 0) {
        items.push({
          text: subLabel,
          collapsed: true,
          items: subItems,
        });
      }
    }

    const dev = pageItem(`${base}development-assessment.md`, '发展观察框架');
    if (dev) items.push(dev);

    // Include any leftover direct files in this age folder
    const rest = folderItems(base, {
      exclude: [`${base}_index.md`, `${base}development-assessment.md`],
    });
    items.push(...rest);

    return {
      text: label,
      collapsed: true,
      items,
    };
  }

  // 1. 育儿指导（0–18 岁，含 0–3 岁产前至三岁成长主线与全部分龄专题）
  const parentingBase = 'stages/家庭期（25-45岁）/育儿指导/';
  const parentSupportBase = `${parentingBase}父母自身/`;
  const parentSupportItems = [
    pageItem(`${parentSupportBase}_index.md`, '父母支持总览'),
    pageItem(`${parentSupportBase}parental-role-modeling-01.md`),
    ...[
      ['产前准备', '产前准备'],
      ['产后调适', '产后调适'],
      ['育儿压力', '育儿压力'],
      ['关系维护', '关系维护'],
      ['自我照顾', '自我照顾'],
    ].map(([dir, label]) => {
      const sub = folderItems(`${parentSupportBase}${dir}/`);
      return sub.length ? { text: label, collapsed: true, items: sub } : null;
    }),
  ].filter(Boolean);

  const parentingSection = {
    text: '育儿指导（0–18 岁）',
    collapsed: false,
    items: [
      pageItem(`${parentingBase}emergency-safety.md`, '🚨 母婴急症求助卡'),
      pageItem(`${parentingBase}_index.md`, '育儿指导总览'),
      ageGroupNode('0-3岁', '0–3 岁（产前–三岁）', [
        ['成长主线', '成长主线（15 章）'],
        ['日常护理', '日常护理'],
        ['认知与心理', '认知与心理'],
        ['身体能力', '身体能力'],
      ]),
      ageGroupNode('3-6岁', '3–6 岁（学龄前）', [
        ['认知与心理', '认知与心理'],
        ['身体能力', '身体能力'],
      ]),
      ageGroupNode('6-9岁', '6–9 岁（小学低年级）', [
        ['认知与心理', '认知与心理'],
        ['身体能力', '身体能力'],
      ]),
      ageGroupNode('9-12岁', '9–12 岁（小学高年级）', [
        ['认知与心理', '认知与心理'],
        ['身体能力', '身体能力'],
      ]),
      ageGroupNode('12-14岁', '12–14 岁（初中）', [
        ['认知与心理', '认知与心理'],
        ['身体能力', '身体能力'],
      ]),
      ageGroupNode('14-18岁', '14–18 岁（高中）', [
        ['认知与心理', '认知与心理'],
        ['身体能力', '身体能力'],
      ]),
      {
        text: '父母与照料者支持',
        collapsed: true,
        items: parentSupportItems,
      },
      {
        text: '选书与玩教具参考',
        collapsed: true,
        items: [
          pageItem(`${parentingBase}reading-materials.md`, '按年龄选书与共读'),
          pageItem(`${parentingBase}play-materials.md`, '按年龄选玩具与活动'),
        ].filter(Boolean),
      },
    ].filter(Boolean),
  };

  // 2. 青春期本人指南（14–18 岁，青少年自读视角）
  const teenBase = 'stages/青春期（14-18岁）/';
  const teenSelfSection = {
    text: '青春期本人指南（14–18 岁）',
    collapsed: true,
    items: [
      pageItem(`${teenBase}_index.md`, '青少年自读总览'),
      ...[
        ['身份探索', '自我与兴趣探索（四章）'],
        ['身体发育', '身体发育与精力'],
        ['心理健康', '心理健康与情绪自救'],
        ['人际关系', '同伴、恋爱与边界'],
        ['学业发展', '学业压力与沟通'],
      ].map(([dir, label]) => {
        const sub = folderItems(`${teenBase}${dir}/`);
        return sub.length ? { text: label, collapsed: true, items: sub } : null;
      }),
    ].filter(Boolean),
  };

  // 3. 成长特质、问题查阅与语言路径
  const questionsBase = 'paths/learning/questions/';
  const profilesBase = 'paths/learning/profiles/';
  const explorationSection = {
    text: '成长特质与问题查阅',
    collapsed: true,
    items: [
      {
        text: '看见每个孩子的不同（个体特质）',
        collapsed: true,
        items: [
          pageItem(`${profilesBase}_index.md`, '个体特质与学习画像总览'),
          pageItem(`${profilesBase}entry-modes-and-strengths.md`),
          pageItem(`${profilesBase}temperament-and-energy.md`),
          pageItem(`${profilesBase}motivation-drivers.md`),
          pageItem(`${profilesBase}asynchronous-development.md`),
        ].filter(Boolean),
      },
      {
        text: '从具体问题开始',
        collapsed: true,
        items: [
          pageItem(`${questionsBase}_index.md`, '问题查阅总览'),
          ...folderItems(questionsBase, { exclude: [`${questionsBase}_index.md`] }),
        ].filter(Boolean),
      },
    ].filter(Boolean),
  };

  // 4. 差异化探索与英语视野
  const youthDomains = [
    ['math-coding-and-ai', '数理直觉、编程与 AI 创造'],
    ['making-and-engineering', '动手制造、工程与设计思维'],
    ['expression-and-humanities', '表达、写作与人文观察'],
    ['science-and-nature', '自然科学与博物探究'],
    ['art-music-and-design', '视觉艺术、音乐与审美创作'],
    ['sports-and-outdoors', '运动体能、竞技与户外探索'],
    ['business-and-society', '财商实践、小微项目与社会参与'],
  ].map(([slug, label]) => {
    const base = `interests/${slug}/`;
    const items = [
      pageItem(`${base}_index.md`, '领域地图与火苗识别'),
      pageItem(`${base}starter-6-9.md`),
      pageItem(`${base}explorer-9-12.md`),
      pageItem(`${base}builder-12-18.md`),
    ].filter(Boolean);
    return items.length ? { text: label, collapsed: true, items } : null;
  }).filter(Boolean);

  const interestsSection = {
    text: '差异化探索与英语视野',
    collapsed: true,
    items: [
      pageItem('interests/_index.md', '差异化探索总览'),
      ...youthDomains,
      {
        text: '语言发展与英语全球视野',
        collapsed: true,
        items: [
          pageItem('interests/language/_index.md', '语言与英语视野总览'),
          pageItem('paths/language/english.md', '英语快速选起点'),
          pageItem('paths/language/mother-tongue.md', '母语发展速查路径'),
          {
            text: '英语与全球视野（0 岁–成年）',
            collapsed: true,
            items: [
              pageItem('interests/language/英语学习/beginner.md'),
              pageItem('interests/language/英语学习/intermediate.md'),
              pageItem('interests/language/英语学习/advanced.md'),
              pageItem('interests/language/英语学习/adult-vision.md'),
            ].filter(Boolean),
          },
          {
            text: '儿童母语发展',
            collapsed: true,
            items: [
              pageItem('interests/language/母语发展/0-3岁.md'),
              pageItem('interests/language/母语发展/3-6岁.md'),
              pageItem('interests/language/母语发展/学龄期（6-12岁）.md'),
            ].filter(Boolean),
          },
        ].filter(Boolean),
      },
    ].filter(Boolean),
  };

  // 5. 人生其他阶段（建设中）
  const lifeStagesSection = {
    text: '人生其他阶段（🚧 建设中）',
    collapsed: true,
    items: [
      pageItem('stages/_index.md', '人生阶段总览'),
      pageItem('stages/大学期（18-22岁）/_index.md', '大学期（18–22 岁 · 建设中）'),
      pageItem('stages/职场开始（22-28岁）/_index.md', '职场开始（22–28 岁 · 建设中）'),
      pageItem('stages/家庭期（25-45岁）/_index.md', '家庭期（25–45 岁 · 育儿已完备）'),
      pageItem('stages/职场发展（28-40岁）/_index.md', '职场发展（28–40 岁 · 建设中）'),
      pageItem('stages/中年期（40-60岁）/_index.md', '中年期（40–60 岁 · 建设中）'),
      pageItem('stages/老年期（60+岁）/_index.md', '老年期（60+ 岁 · 建设中）'),
      pageItem('stages/老年期（60+岁）/认知保持/brain-health-01.md', '老年脑健康与认知保持'),
    ].filter(Boolean),
  };

  // 6. 资料与证据库
  const referencesSection = {
    text: '资料与证据库',
    collapsed: true,
    items: [
      pageItem('references/_index.md', '资料与证据总览'),
      ...folderItems('references/', { exclude: ['references/_index.md'] }),
      pageItem('roadmap.md'),
    ].filter(Boolean),
  };

  // Internal/developer reference pages remain routable by direct link,
  // but stay out of the public reader sidebar & /directory sitemap.
  const INTERNAL_NON_SIDEBAR = new Set([
    'paths/agent-mvp/0-3-parenting-weekly-plan.md',
    'paths/reading-progress.md',
  ]);
  for (const rel of INTERNAL_NON_SIDEBAR) placed.add(rel);

  const sidebar = [
    {
      text: '快速导航',
      items: [
        { text: '全站目录总览', link: '/directory' },
        pageItem('paths/_index.md', '按处境选起点'),
        { text: '免责声明与使用须知', link: '/disclaimer' },
      ].filter(Boolean),
    },
    parentingSection,
    teenSelfSection,
    explorationSection,
    interestsSection,
    lifeStagesSection,
    referencesSection,
  ];

  // Auto-attach any unplaced pages so newly added docs are never orphaned
  const orphans = Array.from(allPagesByRel.values()).filter(p => !placed.has(p.rel));
  if (orphans.length > 0) {
    console.warn(`  ⚠ ${orphans.length} page(s) not explicitly placed; appending under 其他文档:`);
    orphans.forEach(p => console.warn(`    - ${p.rel}`));
    sidebar.push({
      text: '其他文档',
      collapsed: true,
      items: orphans.map(p => ({ text: p.title, link: p.url })),
    });
  }

  return sidebar;
}

function countLinks(items) {
  let count = 0;
  for (const item of items) {
    if (item.link) count++;
    if (Array.isArray(item.items)) count += countLinks(item.items);
  }
  return count;
}

function renderDirectoryMarkdown(sidebar) {
  // Count exact public pages rendered in the directory (excluding /directory itself)
  const visibleSections = sidebar
    .map(section => {
      if (section.text === '快速导航') {
        const kept = (section.items || []).filter(i => i.link !== '/directory');
        return kept.length ? { ...section, text: '起点与导览', items: kept } : null;
      }
      return section;
    })
    .filter(Boolean);

  const visibleCount = countLinks(visibleSections);

  const lines = [
    '---',
    'title: 全站目录总览',
    'description: 鼓楼成长知识库完整系统目录，按主题与阶段一目了然浏览全站内容。',
    'search: false',
    '---',
    '',
    '# 全站目录总览',
    '',
    `这里列出鼓楼知识库全部 **${visibleCount} 篇**公开阅读文档。你可以直接从下方目录点击阅读，也可以随时在左侧目录树展开任意分支，或按 \`Cmd + K\`（Windows/Linux 为 \`Ctrl + K\`）全站搜索关键词。`,
    '',
  ];

  function renderItems(items, depth = 0) {
    if (depth === 1) {
      // Render direct leaf links before ### subgroups so leaves are never absorbed under a prior ### heading
      const leaves = items.filter(i => !(Array.isArray(i.items) && i.items.length > 0));
      const groups = items.filter(i => Array.isArray(i.items) && i.items.length > 0);
      for (const leaf of leaves) {
        if (leaf.link) lines.push(`- [${leaf.text}](${leaf.link})`);
      }
      for (const grp of groups) {
        const heading = grp.link ? `[${grp.text}](${grp.link})` : grp.text;
        lines.push('', `### ${heading}`, '');
        renderItems(grp.items, depth + 1);
        lines.push('');
      }
      return;
    }

    for (const item of items) {
      if (item.link === '/directory') continue;
      if (Array.isArray(item.items) && item.items.length > 0) {
        if (depth === 0) {
          const n = countLinks([item]);
          lines.push(`## ${item.text}（${n} 篇）`, '');
          if (item.link) lines.push(`- [**${item.text}**（总入口）](${item.link})`);
          renderItems(item.items, depth + 1);
          lines.push('');
        } else {
          const indent = '  '.repeat(depth - 2);
          const label = item.link ? `[${item.text}](${item.link})` : `**${item.text}**`;
          lines.push(`${indent}- ${label}`);
          renderItems(item.items, depth + 1);
        }
      } else if (item.link) {
        const indent = depth >= 2 ? '  '.repeat(depth - 2) : '';
        lines.push(`${indent}- [${item.text}](${item.link})`);
      }
    }
  }

  renderItems(visibleSections, 0);
  return lines.join('\n');
}

const SITE_ORIGIN = 'https://gulou.school';

function inferScopeDomain(rel, agentUse) {
  if (agentUse && typeof agentUse.scope_domain === 'string' && agentUse.scope_domain.trim()) {
    return agentUse.scope_domain.trim();
  }
  if (rel.startsWith('interests/language/')) return 'language_vision';
  if (rel.startsWith('interests/')) return 'youth_exploration';
  if (rel.startsWith('paths/learning/profiles/')) return 'learner_profile';
  if (rel.startsWith('stages/家庭期（25-45岁）/育儿指导/')) return 'parenting';
  if (rel.startsWith('stages/青春期（14-18岁）/')) return 'youth_self';
  return 'personal_growth';
}

function buildKnowledgeIndex(allPagesByRel) {
  const pages = Array.from(allPagesByRel.values())
    .sort((a, b) => a.rel.localeCompare(b.rel, 'en'))
    .map(page => {
      const fm = page.fm || {};
      const agentUse = fm.agent_use && typeof fm.agent_use === 'object' ? fm.agent_use : null;
      const publishMeta = agentUse && agentUse.publish_meta && typeof agentUse.publish_meta === 'object'
        ? agentUse.publish_meta
        : null;
      const scopeDomain = inferScopeDomain(page.rel, agentUse);
      const fallbackId = page.url.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home';

      return {
        id: fm.id ? String(fm.id) : fallbackId,
        title: page.title,
        description: page.description,
        path: page.rel,
        url: page.url,
        canonical_url: `${SITE_ORIGIN}${page.url}`,
        stage: fm.stage != null ? String(fm.stage) : null,
        age_range: fm.age_range != null ? String(fm.age_range) : null,
        domain: fm.domain ? String(fm.domain) : null,
        topic: fm.topic ? String(fm.topic) : null,
        tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
        references: Array.isArray(fm.references) ? fm.references.map(String) : [],
        review_status: fm.review_status ? String(fm.review_status) : 'draft',
        scope_domain: scopeDomain,
        has_agent_use: Boolean(agentUse),
        eligible_for_feed: Boolean(publishMeta && publishMeta.eligible_for_feed),
        ...(agentUse ? { agent_use: agentUse } : {}),
      };
    });

  return {
    schema_version: '1.0',
    site_origin: SITE_ORIGIN,
    generated_at: new Date().toISOString(),
    allowed_scope_domains: [
      'parenting',
      'youth_self',
      'youth_exploration',
      'learner_profile',
      'language_vision',
      'personal_growth',
    ],
    total_pages: pages.length,
    agent_ready_pages: pages.filter(p => p.has_agent_use).length,
    feed_eligible_pages: pages.filter(p => p.eligible_for_feed).length,
    pages,
  };
}

function main() {
  console.log('Preparing VitePress content from gulou-core...');

  // Clean generated directories
  fs.rmSync(CONTENT_OUT, { recursive: true, force: true });
  fs.mkdirSync(PUBLIC_OUT, { recursive: true });
  fs.mkdirSync(GENERATED_DIR, { recursive: true });

  // Copy static assets (CNAME, favicon, logo) into public/
  const staticDir = path.join(WEBSITE, 'static');
  if (fs.existsSync(staticDir)) {
    for (const file of fs.readdirSync(staticDir)) {
      if (file.startsWith('.')) continue;
      fs.copyFileSync(path.join(staticDir, file), path.join(PUBLIC_OUT, file));
    }
  }

  // Copy home.md -> content/index.md & disclaimer.md -> content/disclaimer.md
  fs.copyFileSync(path.join(WEBSITE, 'home.md'), path.join(CONTENT_OUT, 'index.md'));
  const disclaimerSrc = path.join(WEBSITE, 'disclaimer.md');
  if (fs.existsSync(disclaimerSrc)) {
    fs.copyFileSync(disclaimerSrc, path.join(CONTENT_OUT, 'disclaimer.md'));
  }

  // Collect all source markdown & asset files
  const allMd = [];
  const allAssets = [];
  for (const dir of CONTENT_DIRS) {
    const { mdFiles, assetFiles } = collectFiles(path.join(ROOT, dir), ROOT);
    allMd.push(...mdFiles);
    allAssets.push(...assetFiles);
  }
  const roadmapPath = path.join(ROOT, 'roadmap.md');
  if (fs.existsSync(roadmapPath)) {
    allMd.push({ full: roadmapPath, rel: 'roadmap.md' });
  }

  // Parse all pages first so we have a complete map for link resolution & sidebar
  const allPagesByRel = new Map();
  for (const file of allMd) {
    const raw = fs.readFileSync(file.full, 'utf8');
    const { data: fm, content } = safeMatter(raw, file.rel);
    const mdPath = resolveMdPath(file.rel);
    const url = resolveUrlPath(file.rel);
    const title = extractTitle(file.rel, fm, content);
    const description = extractDescription(fm, content);
    allPagesByRel.set(file.rel, {
      ...file,
      fm,
      content,
      mdPath,
      url,
      title,
      description,
    });
  }

  // Copy non-md assets (SVGs, images, etc.)
  for (const asset of allAssets) {
    const dest = path.join(CONTENT_OUT, resolveMdPath(asset.rel));
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(asset.full, dest);
  }

  // Transform and write markdown pages
  const brokenLinks = [];
  for (const page of allPagesByRel.values()) {
    const dest = path.join(CONTENT_OUT, page.mdPath);
    fs.mkdirSync(path.dirname(dest), { recursive: true });

    let body = rewriteMarkdownLinks(page.content, page.rel, allPagesByRel, brokenLinks);
    body = appendReferencesSection(body, page.fm.references);

    const cleanFm = {
      title: page.title,
      description: page.description,
      ageRange: formatAgeRange(page.fm.age_range),
      reviewStatus: page.fm.review_status || '',
      contentStatus: page.fm.content_status || '',
      sourceCheckNote: page.fm.source_check_note || '',
      sourceRel: page.rel,
    };

    const output = `${serializeFrontmatter(cleanFm)}\n\n${body.trimStart()}`;
    fs.writeFileSync(dest, output, 'utf8');
  }

  // Build systematic global sidebar tree
  const sidebar = buildSidebarTree(allPagesByRel);
  fs.writeFileSync(
    path.join(GENERATED_DIR, 'sidebar.json'),
    JSON.stringify(sidebar, null, 2),
    'utf8',
  );

  // Generate full-site directory page (/directory)
  const directoryMd = renderDirectoryMarkdown(sidebar);
  fs.writeFileSync(path.join(CONTENT_OUT, 'directory.md'), directoryMd, 'utf8');

  // Export static public knowledge index for AI agents & content distribution (/api/knowledge-index.json)
  const knowledgeIndex = buildKnowledgeIndex(allPagesByRel);
  const apiOutDir = path.join(PUBLIC_OUT, 'api');
  fs.mkdirSync(apiOutDir, { recursive: true });
  fs.writeFileSync(
    path.join(apiOutDir, 'knowledge-index.json'),
    JSON.stringify(knowledgeIndex, null, 2),
    'utf8',
  );

  console.log(`  ✓ Synced ${allPagesByRel.size} markdown pages and ${allAssets.length} assets`);
  console.log(`  ✓ Generated global sidebar tree & /directory sitemap`);
  console.log(
    `  ✓ Exported /api/knowledge-index.json (${knowledgeIndex.total_pages} pages, ` +
    `${knowledgeIndex.agent_ready_pages} agent-ready, ${knowledgeIndex.feed_eligible_pages} feed-eligible)`,
  );

  if (brokenLinks.length > 0) {
    console.warn(`  ⚠ Found ${brokenLinks.length} broken internal markdown link(s):`);
    for (const b of brokenLinks) {
      console.warn(`    - ${b.from} -> ${b.rawTarget} (resolved: ${b.resolvedRel})`);
    }
  } else {
    console.log('  ✓ Zero broken internal markdown links');
  }
}

main();
