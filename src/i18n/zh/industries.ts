import type { IndustriesStrings } from '../en/industries';

/**
 * Chinese copy — industries.
 *
 * ⚠ CLAUDE.md §12 — first-pass Chinese, not yet reviewed by a native speaker.
 * Typed against the English module: a missing, extra or misspelled key fails
 * `astro check`.
 */
export const industries: IndustriesStrings = {
  'meta.industries.title': '行业 — Treteone',
  'meta.industries.description':
    '为石油天然气、炼化、电力、水泥、制造、钢铁、矿业、给排水及公共设施提供工业供应与采购。',

  // ---- /industries page head ----------------------------------------------
  'industries.page.title': '按工况选型，而不是按目录。',
  'industries.page.lead':
    '同一个标称型号，用在渣浆里、酸性工况下或粉尘弥漫的窑线上，表现各不相同。下面列出各行业常询的物品，以及决定选型的工况信息。',
  'industries.rows.enquire': '询价',

  // ---- list labels ---------------------------------------------------------
  'industries.listLabel': '行业',

  // ---- design v3 ------------------------------------------------------------
  'industries.hero.title': '行业',
  'industries.hero.lead': '九个行业，各有各的工况。',
  'industries.statement':
    '同一个部件，在矿浆中、在酸性工况下、在多尘的窑线上，表现各不相同。所以我们不只问部件号，还会询问决定选型的工况数据。',
  'industries.sectors.heading': '分行业说明',
  'industries.fact.asked': '常见询价',
  'industries.fact.data': '我们需要的数据',
  'industries.closing.title': '没有您的行业？',
  'industries.closing.body': '工况数据比行业名称更重要。连同部件信息一起发来，后续交给我们。',
};
