import type { ProductsStrings } from '../en/products';

/**
 * Chinese copy — products.
 *
 * ⚠ CLAUDE.md §12 — first-pass Chinese, not yet reviewed by a native speaker.
 * Typed against the English module: a missing, extra or misspelled key fails
 * `astro check`.
 */
export const products: ProductsStrings = {
  'meta.products.title': '产品 — Treteone',
  'meta.products.description':
    '十二个工业产品大类：自动化、仪器仪表、电气、电机与传动、泵、压缩机、阀门、MRO备件等。',

  // ---- /products page head ------------------------------------------------
  'products.page.title': '工厂运转所需的一切，一份询价即可。',
  'products.page.lead':
    '这些大类用来判断您要的物品是否在我们的供应范围内。我们不备库存，每一项都按您提供的规格报价。',
  'products.rows.enquire': '询价',

  // ---- navy scope band ----------------------------------------------------
  'scope.band.title': '从一个零件到一整套系统',

  // ---- list labels ---------------------------------------------------------
  'products.listLabel': '产品大类',

  // ---- design v3 ------------------------------------------------------------
  'products.hero.title': '产品',
  'products.hero.lead': '十二个类别，从一个轴承到一整条生产线。',
  'products.statement':
    '我们不备库存。每一项都按您提供的规格报价：部件号、铭牌照片、数据表，或一整份清单。',
  'products.statement.trace': '我们如何追溯部件',
  'products.categories.heading': '产品类别',
  'products.categories.note': '不确定您的物品属于哪一类？发来部件号，我们来归类。',
  'products.closing.title': '发来一个部件号。',
  'products.closing.body':
    '也可以是铭牌照片、数据表或一整份清单。只需留下联系方式，提交后立即获得询价编号。',
};
