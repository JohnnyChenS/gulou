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

const statusLabel = computed(() => {
  const s = frontmatter.value.reviewStatus;
  return s ? (STATUS_LABELS[s] || s) : '';
});

const isParentingOrHealth = computed(() => {
  const rel = String(frontmatter.value.sourceRel || '');
  return rel.startsWith('stages/家庭期') || rel.startsWith('paths/parenting');
});

const editUrl = computed(() => {
  const rel = frontmatter.value.sourceRel;
  if (!rel) return '';
  return `https://github.com/JohnnyChenS/gulou/blob/main/${encodeURI(rel)}`;
});

const hasMeta = computed(() =>
  Boolean(frontmatter.value.ageRange || statusLabel.value || frontmatter.value.sourceCheckNote),
);
</script>

<template>
  <div v-if="hasMeta" class="gulou-meta-bar">
    <div class="gulou-meta-pills">
      <span v-if="frontmatter.ageRange" class="gulou-pill">
        适用范围：{{ frontmatter.ageRange }}
      </span>
      <span
        v-if="statusLabel"
        class="gulou-pill"
        :class="frontmatter.reviewStatus === 'draft' ? 'gulou-pill-draft' : ''"
      >
        {{ statusLabel }}
      </span>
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

    <p v-if="isParentingOrHealth" class="gulou-health-hint">
      科普与照料参考，不替代临床诊疗；遇到急症或明显异常请优先联系医护。
    </p>
  </div>
</template>
