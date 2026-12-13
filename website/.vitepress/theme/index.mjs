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
  enhanceApp({ siteData }) {
    const search = siteData.value?.themeConfig?.search;
    if (search?.provider === 'local') {
      search.options = search.options || {};
      search.options.miniSearch = search.options.miniSearch || {};
      search.options.miniSearch.options = {
        ...search.options.miniSearch.options,
        tokenize: cjkTokenize,
      };
    }
  },
};
