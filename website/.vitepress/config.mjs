import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitepress';
import { cjkTokenize } from './cjk-tokenize.mjs';
import { SITE_INTEGRATIONS, SITE_ORIGIN } from './site-integrations.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sidebarPath = path.join(__dirname, 'generated', 'sidebar.json');
const sidebar = fs.existsSync(sidebarPath)
  ? JSON.parse(fs.readFileSync(sidebarPath, 'utf8'))
  : [];

const base = process.env.BASE_PATH || '/';
const cleanBase = base.replace(/\/$/, '');

const extraHead = [];
if (SITE_INTEGRATIONS.baiduSiteVerification) {
  extraHead.push(['meta', { name: 'baidu-site-verification', content: SITE_INTEGRATIONS.baiduSiteVerification }]);
}
if (SITE_INTEGRATIONS.bingSiteVerification) {
  extraHead.push(['meta', { name: 'msvalidate.01', content: SITE_INTEGRATIONS.bingSiteVerification }]);
}
if (SITE_INTEGRATIONS.googleSiteVerification) {
  extraHead.push(['meta', { name: 'google-site-verification', content: SITE_INTEGRATIONS.googleSiteVerification }]);
}
if (/^[a-zA-Z0-9_-]{8,64}$/.test(SITE_INTEGRATIONS.baiduTongjiId)) {
  const hmId = SITE_INTEGRATIONS.baiduTongjiId;
  extraHead.push([
    'script',
    {},
    `if (location.hostname === 'gulou.school' || location.hostname === 'www.gulou.school') {
  window._hmt = window._hmt || [];
  (function () {
    var hm = document.createElement('script');
    hm.src = 'https://hm.baidu.com/hm.js?${hmId}';
    hm.async = true;
    var s = document.getElementsByTagName('script')[0];
    s.parentNode.insertBefore(hm, s);
  })();
}`,
  ]);
}

function buildCanonicalUrl(relativePath) {
  const clean = String(relativePath || '').replace(/\\/g, '/');
  if (!clean || clean === 'index.md') return `${SITE_ORIGIN}/`;
  if (clean.endsWith('/index.md')) return `${SITE_ORIGIN}/${clean.slice(0, -'index.md'.length)}`;
  if (clean.endsWith('.md')) return `${SITE_ORIGIN}/${clean.slice(0, -3)}`;
  return `${SITE_ORIGIN}/${clean}`;
}

export default defineConfig({
  lang: 'zh-CN',
  title: '鼓楼',
  description: '覆盖全人生阶段的开放成长知识库 — 系统目录导航与全站检索',
  srcDir: './content',
  outDir: './site',
  base,
  cleanUrls: true,
  ignoreDeadLinks: false,

  sitemap: {
    hostname: SITE_ORIGIN,
    transformItems(items) {
      return items.filter(
        item =>
          !item.url.startsWith('paths/agent-mvp/') &&
          item.url !== 'paths/reading-progress',
      );
    },
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${cleanBase}/favicon.svg` }],
    ['link', { rel: 'icon', type: 'image/png', href: `${cleanBase}/favicon.png` }],
    ['link', { rel: 'apple-touch-icon', href: `${cleanBase}/logo.png` }],
    ...extraHead,
  ],

  transformHead({ pageData }) {
    if (pageData.isNotFound) return;
    const isHome = pageData.relativePath === 'index.md';
    const canonical = buildCanonicalUrl(pageData.relativePath);
    const title = isHome
      ? '鼓楼 — 覆盖全人生阶段的开放成长知识库'
      : `${pageData.title || '鼓楼'} | 鼓楼`;
    const description = (pageData.description || '覆盖全人生阶段的开放成长知识库 — 系统目录导航与全站检索').trim();
    const ogImage = `${SITE_ORIGIN}/logo-hero.png`;

    const jsonLd = isHome
      ? {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: '鼓楼成长知识库',
          alternateName: '鼓楼',
          url: `${SITE_ORIGIN}/`,
          inLanguage: 'zh-CN',
          description,
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: pageData.title || '鼓楼',
          description,
          inLanguage: 'zh-CN',
          mainEntityOfPage: canonical,
          publisher: {
            '@type': 'Organization',
            name: '鼓楼成长知识库',
            url: `${SITE_ORIGIN}/`,
            logo: {
              '@type': 'ImageObject',
              url: ogImage,
            },
          },
        };

    return [
      ['link', { rel: 'canonical', href: canonical }],
      ['meta', { property: 'og:site_name', content: '鼓楼成长知识库' }],
      ['meta', { property: 'og:locale', content: 'zh_CN' }],
      ['meta', { property: 'og:type', content: isHome ? 'website' : 'article' }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: canonical }],
      ['meta', { property: 'og:image', content: ogImage }],
      ['meta', { name: 'twitter:card', content: 'summary' }],
      ['script', { type: 'application/ld+json' }, JSON.stringify(jsonLd)],
    ];
  },

  markdown: {
    anchor: {
      level: [1, 2, 3, 4],
    },
    container: {
      tipLabel: '实用建议',
      warningLabel: '注意观察',
      dangerLabel: '紧急求助',
      cautionLabel: '紧急求助',
      infoLabel: '说明',
      noteLabel: '补充说明',
      importantLabel: '关键提醒',
      detailsLabel: '展开查看',
    },
    config(md) {
      const defaultCodeInline = md.renderer.rules.code_inline;
      md.renderer.rules.code_inline = (tokens, idx, options, env, self) => {
        const token = tokens[idx];
        if (token.content.includes('{{') || token.content.includes('}}')) {
          token.attrSet('v-pre', '');
        }
        return defaultCodeInline(tokens, idx, options, env, self);
      };
    },
  },

  themeConfig: {
    logo: {
      light: '/logo-light.svg',
      dark: '/logo-dark.svg',
      alt: '鼓楼',
    },
    siteTitle: '鼓楼',

    nav: [
      { text: '全站目录', link: '/directory' },
      { text: '0–18 岁育儿', link: '/stages/family/parenting/' },
      { text: '青春期自读', link: '/stages/14-18/' },
      { text: '差异化探索', link: '/interests/' },
      { text: '学习画像', link: '/paths/learning/profiles/' },
      { text: '资料来源', link: '/references/' },
    ],

    sidebar,

    outline: {
      level: [2, 3],
      label: '本页目录',
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },

    sidebarMenuLabel: '网站目录',
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '外观主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '全站搜索',
            buttonAriaLabel: '全站搜索',
          },
          modal: {
            displayDetails: '显示详细列表',
            resetButtonTitle: '清除搜索条件',
            backButtonTitle: '关闭搜索',
            noResultsText: '没有找到相关内容',
            footer: {
              selectText: '选择',
              selectKeyAriaLabel: '回车选择',
              navigateText: '切换',
              navigateUpKeyAriaLabel: '向上切换',
              navigateDownKeyAriaLabel: '向下切换',
              closeText: '关闭',
              closeKeyAriaLabel: 'ESC 关闭',
            },
          },
        },
        miniSearch: {
          options: {
            tokenize: cjkTokenize,
          },
          searchOptions: {
            fuzzy: 0.2,
            prefix: true,
            boost: { title: 4, text: 2, titles: 1 },
          },
        },
      },
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/JohnnyChenS/gulou' },
    ],

    footer: {
      message: '本站内容由 AI 辅助结合公开资料整理，仅供科普参考，医疗请遵医嘱 · <a href="/disclaimer">完整免责声明与使用须知</a> · CC BY-SA 4.0',
      copyright: '鼓楼成长知识库 · gulou.school',
    },
  },
});
