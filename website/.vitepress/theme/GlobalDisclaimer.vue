<script setup>
import { computed } from 'vue';
import { useData } from 'vitepress';

const { frontmatter, page } = useData();

const showDisclaimer = computed(() => {
  if (frontmatter.value.layout === 'home') return false;
  const rel = String(page.value.relativePath || '');
  if (rel === 'disclaimer.md' || rel === 'index.md') return false;
  return true;
});
</script>

<template>
  <aside v-if="showDisclaimer" class="gulou-global-disclaimer" aria-label="免责声明">
    <p>
      <strong>免责提示：</strong>
      本站内容由 <strong>AI 辅助</strong>基于公开权威资料整理，尚未完成临床专家逐条审定，仅供一般科普与思路参考。涉及疾病用药、急症、心理危机或法律问题请务必遵医嘱或求助专业机构；日常育儿与成长决策请结合个体与家庭实际自行判断。
      <a href="/disclaimer">查看完整免责声明与使用边界 →</a>
    </p>
  </aside>
</template>
