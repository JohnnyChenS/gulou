export const SITE_ORIGIN = 'https://gulou.school';

/**
 * 站点外部集成配置（SEO 站长验证 & 百度统计）。
 * 支持两种方式填入：
 * 1) 在阿里云 ESA Pages / GitHub Actions 构建环境变量中设置同名变量（推荐）；
 * 2) 或直接把对应 ID 填入下方默认值引号内。
 * 注：统计 ID 与站长验证标签本身属于公开前端代码，不包含任何私密凭证。
 */
export const SITE_INTEGRATIONS = {
  // 百度统计 32 位站点 ID（https://hm.baidu.com/hm.js? 后面的字符串）
  baiduTongjiId: process.env.VITE_BAIDU_TONGJI_ID || '',
  // 百度搜索资源平台 HTML 标签验证（name="baidu-site-verification" 的 content）
  baiduSiteVerification: process.env.BAIDU_SITE_VERIFICATION || '',
  // Bing Webmaster Tools HTML 标签验证（name="msvalidate.01" 的 content）
  bingSiteVerification: process.env.BING_SITE_VERIFICATION || '',
  // Google Search Console HTML 标签验证（name="google-site-verification" 的 content）
  googleSiteVerification: process.env.GOOGLE_SITE_VERIFICATION || '',
};
