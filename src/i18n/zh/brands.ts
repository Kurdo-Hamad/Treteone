import type { BrandsStrings } from '../en/brands';

/**
 * Chinese copy — brands.
 *
 * ⚠ CLAUDE.md §12 — first-pass Chinese, not yet reviewed by a native speaker.
 * Typed against the English module: a missing, extra or misspelled key fails
 * `astro check`. Brand names are proper nouns and are not translated.
 */
export const brands: BrandsStrings = {
  'meta.brands.title': '我们可采购的品牌 — Treteone',
  'meta.brands.description':
    '客户常询价的制造商品牌。我们并非所列任何品牌的授权经销商、代理或合作伙伴。',

  // ---- brands -------------------------------------------------------------
  // §13 — 措辞固定为「我们可采购的品牌」，不得暗示授权、代理或合作关系。
  'brands.heading': '我们可采购的品牌',
  'brands.title': '买家点名询价的制造商。',
  'brands.lede':
    '可按专业类别筛选，或直接输入名称。此列表反映的是最常见的询价需求，而非我们可采购范围的上限——如果您需要的品牌不在其中，照样可以发来询价。',

  'brands.search.label': '搜索制造商',
  'brands.filter.label': '按专业类别筛选',
  'brands.group.all': '全部',
  'brands.group.auto': '自动化与仪器仪表',
  'brands.group.rotating': '旋转与机械设备',
  'brands.group.fluid': '气动与液压',
  'brands.showingAll': (n: number) => `显示全部 ${n} 个制造商`,
  'brands.showing': (shown: number | string, total: number) => `显示 ${shown} 个，共 ${total} 个`,

  'brands.none.title': '不在列表中？',
  'brands.none.body':
    '这并不代表我们无法采购。请发来制造商名称和部件号，我们会就供货情况回复您。',
  'brands.none.link': '发送询价',

  // ---- design v3 ------------------------------------------------------------
  'brands.hero.lead': '客户最常询价的制造商。',
  'brands.statement':
    '此列表反映的是最常见的询价需求，而非我们可采购范围的上限。如果您需要的制造商不在其中，照样发来询价。',
  'brands.group.count': (n: number | string) => `${n} 家制造商`,
  'brands.noMatch': '没有匹配的制造商。这并不代表我们无法采购。',
};
