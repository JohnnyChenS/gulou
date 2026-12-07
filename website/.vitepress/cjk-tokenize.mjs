const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter
  ? new Intl.Segmenter('zh-CN', { granularity: 'word' })
  : null;

/**
 * Chinese-aware tokenizer shared between Node build-time indexing
 * and browser query-time tokenization in VitePress MiniSearch.
 */
export function cjkTokenize(text) {
  const str = String(text || '').toLowerCase();
  const tokens = [];

  if (segmenter) {
    for (const seg of segmenter.segment(str)) {
      if (!seg.isWordLike) continue;
      const word = seg.segment.trim();
      if (!word) continue;
      tokens.push(word);
      // Add 2-character CJK bigrams for multi-char Chinese compounds so
      // partial compound queries still hit accurately.
      if (/[\u4e00-\u9fff]/.test(word) && word.length > 2) {
        for (let i = 0; i < word.length - 1; i++) {
          tokens.push(word.slice(i, i + 2));
        }
      }
    }
    return tokens;
  }

  return str.split(/[\s\-_.,;:!?()[\]{}"'/\\|]+/).filter(Boolean);
}
