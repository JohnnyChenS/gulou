<script setup>
import { computed } from 'vue';
import { useData } from 'vitepress';

const { frontmatter } = useData();

const STATUS_LABELS = {
  draft: '草稿（待专业复核）',
  planned: '规划中',
  reviewed: '已复核',
  published: '已发布',
};

const CONTENT_STATUS_LABELS = {
  wip: '🚧 建设中（当前仅框架概览）',
  partial: '🚧 部分建设中',
};

const statusLabel = computed(() => {
  const s = frontmatter.value.reviewStatus;
  return s ? (STATUS_LABELS[s] || s) : '';
});

const contentStatusLabel = computed(() => {
  const c = frontmatter.value.contentStatus;
  return c ? (CONTENT_STATUS_LABELS[c] || '') : '';
});

const isHealthOrSafety = computed(() => {
  const rel = String(frontmatter.value.sourceRel || '');
  return (
    rel.startsWith('stages/家庭期') ||
    rel.startsWith('stages/青春期') ||
    rel.startsWith('stages/老年期') ||
    rel.startsWith('interests/sports-and-outdoors') ||
    rel.startsWith('interests/making-and-engineering') ||
    rel.startsWith('interests/science-and-nature') ||
    rel.startsWith('interests/business-and-society')
  );
});

const editUrl = computed(() => {
  const rel = frontmatter.value.sourceRel;
  if (!rel) return '';
  return `https://github.com/JohnnyChenS/gulou/blob/main/${encodeURI(rel)}`;
});

const hasMeta = computed(() =>
  Boolean(
    frontmatter.value.ageRange ||
    statusLabel.value ||
    contentStatusLabel.value ||
    frontmatter.value.sourceCheckNote ||
    editUrl.value,
  ),
);
</script>

<template>
  <div v-if="hasMeta" class="gulou-meta-bar">
    <div class="gulou-meta-pills">
      <span v-if="frontmatter.ageRange" class="gulou-pill">
        适用范围：{{ frontmatter.ageRange }}
      </span>
      <span
        v-if="contentStatusLabel"
        class="gulou-pill gulou-pill-wip"
      >
        {{ contentStatusLabel }}
      </span>
      <span
        v-if="statusLabel"
        class="gulou-pill"
        :class="frontmatter.reviewStatus === 'draft' ? 'gulou-pill-draft' : ''"
      >
        {{ statusLabel }}
      </span>
      <a href="/disclaimer" class="gulou-pill gulou-pill-ai">
        AI 辅助整理 · 使用边界
      </a>
      <a
        v-if="editUrl"
        :href="editUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="gulou-meta-link"
      >
        查看源文件 ↗
      </a>
    </div>

    <details v-if="frontmatter.sourceCheckNote" class="gulou-source-note">
      <summary>来源核对说明</summary>
      <p>{{ frontmatter.sourceCheckNote }}</p>
    </details>

    <p v-if="isHealthOrSafety" class="gulou-health-hint">
      科普与思路参考，不替代临床诊疗、心理干预或法律意见；遇到急症或明显异常请优先联系专业人员（<a href="/disclaimer">详见免责声明</a>）。
    </p>
  </div>
</template>
