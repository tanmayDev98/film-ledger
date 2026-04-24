/**
 * Pure helpers for classifying and grouping films.
 * No React, no storage — safe to use anywhere.
 */

export const REGION_LABEL = {
  usa: 'Hollywood (USA)',
  uk: 'British Cinema',
  bollywood: 'Bollywood',
  intl: 'International',
};

export const REGION_SHORT = {
  usa: 'USA',
  uk: 'UK',
  bollywood: 'Bollywood',
  intl: 'Intl',
};

export function regionSlug(val) {
  const s = String(val || '').toLowerCase();
  if (s.includes('usa') || s.includes('hollywood')) return 'usa';
  if (s.includes('british') || s === 'uk' || s.includes('united kingdom')) return 'uk';
  if (s.includes('bollywood') || s.includes('hindi')) return 'bollywood';
  if (s.includes('international') || s === 'intl') return 'intl';
  return s || 'usa';
}

export function decadeOf(year) {
  return Math.floor(year / 10) * 10;
}

export function yearSpan(list) {
  if (!list.length) return '';
  const sorted = list.slice().sort((a, b) => a.year - b.year);
  const first = sorted[0].year;
  const last = sorted[sorted.length - 1].year;
  return first === last ? String(first) : `${first}\u2013${last}`;
}

export function sortByYearThenTitle(a, b) {
  return (a.year || 0) - (b.year || 0) || String(a.title).localeCompare(b.title);
}

/** Build {key: [films]} groups preserving the key's insertion order. */
export function groupBy(list, keyFn) {
  const out = {};
  for (const m of list) {
    const k = keyFn(m);
    if (k == null) continue;
    (out[k] ||= []).push(m);
  }
  return out;
}

/** Pick the most common value of `field` across a list of films. */
export function mostCommon(list, field) {
  const c = {};
  for (const m of list) {
    const v = m[field];
    if (v) c[v] = (c[v] || 0) + 1;
  }
  return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || null;
}
