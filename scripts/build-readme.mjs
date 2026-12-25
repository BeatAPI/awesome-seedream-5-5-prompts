#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const dataPath = path.join(repoRoot, 'data', 'gallery-index.json');
const { categories, cases } = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const REPO = 'awesome-seedream-5-5-prompts';
const UTM_README = `utm_source=github&utm_medium=referral&utm_campaign=${REPO}`;
const UTM_CARD = `utm_source=github&utm_medium=referral&utm_campaign=${REPO}`;

function escHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderGrid(items, lang) {
  const cardGalleryUrl =
    lang === 'zh'
      ? `https://beatapi.io/zh/seedream-5-5-prompts?${UTM_CARD}`
      : `https://beatapi.io/seedream-5-5-prompts?${UTM_CARD}`;
  const webLabel = lang === 'zh' ? '在线画廊' : 'Web Gallery';

  const rows = [];
  for (let i = 0; i < items.length; i += 3) {
    const chunk = items.slice(i, i + 3);
    const cells = chunk.map((item) => {
      const targetHref = item.detailPath ? `./${item.detailPath}` : escHtml(item.sourceUrl);
      const title = escHtml(lang === 'zh' ? item.titleZh : item.titleEn);
      const creator = escHtml(lang === 'zh' ? item.creatorZh : item.creatorEn);
      const creatorHtml = item.sourceUrl
        ? `<a href="${escHtml(item.sourceUrl)}">${creator}</a>`
        : creator;
      let actionLabel;
      if (item.hasPrompt) {
        actionLabel = lang === 'zh' ? '完整提示词' : 'Full prompt';
      } else if (item.detailPath) {
        actionLabel = lang === 'zh' ? '查看详情' : 'Details';
      } else {
        actionLabel = lang === 'zh' ? '原帖' : 'Original post';
      }

      const tag = escHtml(lang === 'zh' ? item.tagZh : item.tagEn);
      const line3Parts = [tag];
      if (item.videoUrl) {
        const videoLabel = lang === 'zh' ? '播放视频' : 'Play video';
        line3Parts.push(`<a href="${escHtml(item.videoUrl)}">${videoLabel}</a>`);
      }
      line3Parts.push(`<a href="${cardGalleryUrl}">${webLabel}</a>`);

      return [
        '<td width="33%" valign="top">',
        `<a href="${targetHref}"><img src="${escHtml(item.image)}" alt="${title}" width="100%" /></a><br />`,
        `<a href="${targetHref}"><strong>${title}</strong></a><br />`,
        `${creatorHtml} · <a href="${targetHref}">${actionLabel}</a><br />`,
        `<sub>${line3Parts.join(' · ')}</sub>`,
        '</td>',
      ].join('\n');
    });
    while (cells.length < 3) {
      cells.push('<td width="33%"></td>');
    }
    rows.push(`<tr>\n${cells.join('\n')}\n</tr>`);
  }
  return `<table>\n${rows.join('\n')}\n</table>`;
}

function buildEn() {
  const galleryUrl = `https://beatapi.io/seedream-5-5-prompts?${UTM_README}`;
  const apiUrl = `https://beatapi.io/seedream-5-5-api?${UTM_README}`;
  const pricingUrl = `https://beatapi.io/pricing?${UTM_README}`;
  const docsUrl = `https://beatapi.io/docs/quick-guide?${UTM_README}`;

  const promptCount = cases.filter((c) => c.hasPrompt).length;

  const byCat = new Map(categories.map((cat) => [cat.id, []]));
  for (const item of cases) {
    byCat.get(item.categoryId).push(item);
  }

  const navLinks = categories
    .map((cat) => `[${cat.en} (${byCat.get(cat.id).length})](#${cat.id})`)
    .join(' · ');

  const sections = categories.map((cat) => {
    const items = byCat.get(cat.id);
    return `<a id="${cat.id}"></a>\n\n## ${cat.en} (${items.length})\n\n${renderGrid(items, 'en')}`;
  });

  return [
    `<p align="center"><a href="${galleryUrl}"><img src="./assets/readme-hero.png" alt="Awesome Seedream 5.5 Prompts by BeatAPI" width="100%" /></a></p>`,
    '',
    '# Awesome Seedream 5.5 Prompts',
    '',
    `Source-attributed Seedream 5.5 images, prompts, editing chains, and model comparisons curated by [BeatAPI](${galleryUrl}). **${cases.length} examples · ${promptCount} complete prompts** — click any card to open its prompt, reference inputs, or original post.`,
    '',
    `**[Live Prompt Gallery](${galleryUrl})** · **[Use Seedream 5.5 API](${apiUrl})** · **[Pricing](${pricingUrl})** · **[API Docs](${docsUrl})** · [简体中文](./README.zh-CN.md) · [Contribute](./CONTRIBUTING.md)`,
    '',
    `**Browse by category:** ${navLinks}`,
    '',
    sections.join('\n\n'),
    '',
    '## Source and license',
    '',
    'Each case preserves the complete prompt published by its source, its corresponding media and any necessary reference inputs. Model attribution follows each creator’s description. Media is preserved as source-published versions or labeled uncropped compressed copies; original generation exports are not independently confirmed.',
    '',
    'Source credits and permission notes are on each case page. BeatAPI-authored documentation uses [MIT](./LICENSE); third-party material retains its own rights. The cover is illustrative artwork, not a Seedream result.',
    '',
    '## More galleries',
    '',
    '- [Nano Banana 3](https://beatapi.io/nano-banana-3-prompts) · [GitHub](https://github.com/BeatAPI/awesome-nano-banana-3-prompts)',
    '- [Fable 5.2](https://beatapi.io/fable-5-2-videos) · [GitHub](https://github.com/BeatAPI/awesome-fable-5-2-videos)',
    '- [Seedream 5.5](https://beatapi.io/seedream-5-5-prompts) · [GitHub](https://github.com/BeatAPI/awesome-seedream-5-5-prompts)',
    '- [GPT Image 2.6](https://beatapi.io/gpt-image-2-6-prompts) · [GitHub](https://github.com/BeatAPI/awesome-gpt-image-2-6-prompts)',
    '- [MiniMax H3 Image](https://beatapi.io/minimax-h3-image-prompts) · [GitHub](https://github.com/BeatAPI/awesome-minimax-h3-image-prompts)',
    '- [MiniMax H3 Video](https://beatapi.io/minimax-h3-prompts) · [GitHub](https://github.com/BeatAPI/awesome-minimax-h3-prompts)',
    '',
    `[BeatAPI](${galleryUrl}) · [Seedream 5.5 API](${apiUrl}) · [Pricing](${pricingUrl}) · [API Docs](${docsUrl})`,
    '',
  ].join('\n');
}

function buildZh() {
  const galleryUrl = `https://beatapi.io/zh/seedream-5-5-prompts?${UTM_README}`;
  const apiUrl = `https://beatapi.io/zh/seedream-5-5-api?${UTM_README}`;
  const pricingUrl = `https://beatapi.io/zh/pricing?${UTM_README}`;
  const docsUrl = `https://beatapi.io/docs/quick-guide?${UTM_README}`;

  const promptCount = cases.filter((c) => c.hasPrompt).length;

  const byCat = new Map(categories.map((cat) => [cat.id, []]));
  for (const item of cases) {
    byCat.get(item.categoryId).push(item);
  }

  const navLinks = categories
    .map((cat) => `[${cat.zh} (${byCat.get(cat.id).length})](#${cat.id})`)
    .join(' · ');

  const sections = categories.map((cat) => {
    const items = byCat.get(cat.id);
    return `<a id="${cat.id}"></a>\n\n## ${cat.zh} (${items.length})\n\n${renderGrid(items, 'zh')}`;
  });

  return [
    `<p align="center"><a href="${galleryUrl}"><img src="./assets/readme-hero.png" alt="Seedream 5.5 提示词精选 — BeatAPI" width="100%" /></a></p>`,
    '',
    '# Seedream 5.5 提示词精选',
    '',
    `由 [BeatAPI](${galleryUrl}) 整理的 Seedream 5.5 作品、提示词、编辑链路与多模型对比。共收录 **${cases.length} 个案例 · ${promptCount} 条完整提示词**，点击任意卡片查看完整提示词、参考图或原始来源。`,
    '',
    `**[在线提示词画廊](${galleryUrl})** · **[调用 Seedream 5.5 API](${apiUrl})** · **[查看定价](${pricingUrl})** · **[API 文档](${docsUrl})** · [English](./README.md) · [参与贡献](./CONTRIBUTING.md)`,
    '',
    `**按分类浏览：** ${navLinks}`,
    '',
    sections.join('\n\n'),
    '',
    '## 来源与许可',
    '',
    '每条案例提供原文、创作者、素材和必要的参考图。项目所有者已确认素材使用授权；第三方素材不因此自动获得通用许可。仓库原创文档采用 [MIT 许可](./LICENSE)。封面是示意插画，不作为 Seedream 成品。',
    '',
    '## 更多案例库',
    '',
    '- [Nano Banana 3](https://beatapi.io/zh/nano-banana-3-prompts) · [GitHub](https://github.com/BeatAPI/awesome-nano-banana-3-prompts)',
    '- [Fable 5.2](https://beatapi.io/zh/fable-5-2-videos) · [GitHub](https://github.com/BeatAPI/awesome-fable-5-2-videos)',
    '- [Seedream 5.5](https://beatapi.io/zh/seedream-5-5-prompts) · [GitHub](https://github.com/BeatAPI/awesome-seedream-5-5-prompts)',
    '- [GPT Image 2.6](https://beatapi.io/zh/gpt-image-2-6-prompts) · [GitHub](https://github.com/BeatAPI/awesome-gpt-image-2-6-prompts)',
    '- [MiniMax H3 Image](https://beatapi.io/zh/minimax-h3-image-prompts) · [GitHub](https://github.com/BeatAPI/awesome-minimax-h3-image-prompts)',
    '- [MiniMax H3 Video](https://beatapi.io/zh/minimax-h3-prompts) · [GitHub](https://github.com/BeatAPI/awesome-minimax-h3-prompts)',
    '',
    `[BeatAPI](${galleryUrl}) · [Seedream 5.5 API](${apiUrl}) · [查看定价](${pricingUrl}) · [API 文档](${docsUrl})`,
    '',
  ].join('\n');
}

// Verify all referenced local detail files exist before writing
for (const item of cases) {
  if (item.detailPath) {
    const full = path.join(repoRoot, item.detailPath);
    if (!fs.existsSync(full)) {
      throw new Error(`Missing detail file: ${item.detailPath}`);
    }
  }
}

const checkOnly = process.argv.includes('--check');
const enOut = buildEn();
const zhOut = buildZh();
const enPath = path.join(repoRoot, 'README.md');
const zhPath = path.join(repoRoot, 'README.zh-CN.md');
if (checkOnly) {
  if (fs.readFileSync(enPath, 'utf8') !== enOut || fs.readFileSync(zhPath, 'utf8') !== zhOut) {
    throw new Error('README.md or README.zh-CN.md is out of date; run node scripts/build-readme.mjs');
  }
  console.log(`Checked README.md and README.zh-CN.md for ${REPO} (${cases.length} cases across ${categories.length} categories).`);
} else {
  fs.writeFileSync(enPath, enOut, 'utf8');
  fs.writeFileSync(zhPath, zhOut, 'utf8');
  console.log(`Built README.md and README.zh-CN.md for ${REPO} (${cases.length} cases across ${categories.length} categories).`);
}
