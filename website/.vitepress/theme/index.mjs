import { h } from 'vue';
import DefaultTheme from 'vitepress/theme';
import PageMeta from './PageMeta.vue';
import GlobalDisclaimer from './GlobalDisclaimer.vue';
import { cjkTokenize } from '../cjk-tokenize.mjs';
import './custom.css';

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'doc-before': () => h(PageMeta),
      'doc-footer-before': () => h(GlobalDisclaimer),
    });
  },
  enhanceApp({ router, siteData }) {
    const search = siteData.value?.themeConfig?.search;
    if (search?.provider === 'local') {
      search.options = search.options || {};
      search.options.miniSearch = search.options.miniSearch || {};
      search.options.miniSearch.options = {
        ...search.options.miniSearch.options,
        tokenize: cjkTokenize,
      };
    }

    // 适配 VitePress 单页路由（SPA），避免百度统计漏记站内切页 PV
    if (typeof window !== 'undefined' && router) {
      let lastTrackedPath = `${window.location.pathname}${window.location.search}`;
      const prevOnAfterRouteChange = router.onAfterRouteChange;
      router.onAfterRouteChange = (to) => {
        if (typeof prevOnAfterRouteChange === 'function') {
          prevOnAfterRouteChange(to);
        }
        const host = window.location.hostname;
        if (host !== 'gulou.school' && host !== 'www.gulou.school') return;
        const nextPath = `${window.location.pathname}${window.location.search}` || to;
        if (nextPath && nextPath !== lastTrackedPath && Array.isArray(window._hmt)) {
          lastTrackedPath = nextPath;
          window._hmt.push(['_trackPageview', nextPath]);
        }
      };
    }
  },
};
