import type { PrivacyStrings } from '../en/privacy';

/**
 * Chinese copy — privacy.
 *
 * ⚠ CLAUDE.md §12 — first-pass Chinese, not yet reviewed by a native speaker,
 * and not reviewed by a lawyer.
 * Typed against the English module: a missing, extra or misspelled key fails
 * `astro check`.
 */
export const privacy: PrivacyStrings = {
  'meta.privacy.title': '隐私说明 — Treteone',
  'meta.privacy.description': '您发送询价时 Treteone 会收到哪些信息、这些信息的去向，以及如何要求删除。',

  'privacy.hero.title': '隐私说明',
  'privacy.hero.lead': '您发送询价时，我们会收到什么，以及这些信息的去向。',
  'privacy.heading': '您的询价会如何处理',

  'privacy.receive.title': '我们收到的信息',
  'privacy.receive.body':
    '您在询价表单中填写的内容，以及您上传的附件。只有联系方式为必填项，姓名、公司及其他内容均可不填。',
  'privacy.photos.title': '照片',
  'privacy.photos.body':
    '较大的照片会先在您的浏览器中缩小，然后再发送。这同时会去除照片中的隐藏信息，例如拍摄地点。较小的照片和其他文件按原样发送。',
  'privacy.use.title': '用途',
  'privacy.use.body': '用于了解您的需求、进行报价并回复您。',
  'privacy.where.title': '信息的去向',
  'privacy.where.body': (email: string) =>
    `表单会将您的询价以电子邮件形式发送至 ${email}。本网站不保留副本。有三家公司为我们提供服务：Cloudflare 运行本网站，Resend 发送邮件，Namecheap 提供我们的邮箱。它们可能在您所在的国家或地区以外处理这些信息。`,
  'privacy.keep.title': '保存时间',
  'privacy.keep.body': '在处理您的询价期间，相关信息会保存在我们的邮箱中，之后作为业务记录留存。',
  'privacy.tracking.title': 'Cookie 与跟踪',
  'privacy.tracking.body':
    '本网站不投放广告，不跟踪访客，自身也不设置 Cookie。Cloudflare 会处理您的 IP 地址等技术信息，以便传送并保护本网站。',
  'privacy.whatsapp.title': 'WhatsApp',
  'privacy.whatsapp.body': '如果您通过 WhatsApp 联系我们，WhatsApp 将按其自身的隐私政策处理您的消息。',
  'privacy.choices.title': '您的选择',
  'privacy.choices.body': (email: string) =>
    `如需了解我们保存了您的哪些信息，或要求更正、删除，请发送邮件至 ${email}。`,
};
