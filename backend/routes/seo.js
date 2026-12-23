'use strict';

const express = require('express');
const router = express.Router();
const { News } = require('../models/News');

const SITE_URL = (process.env.FRONTEND_URL || 'https://campustv.ac').replace(
  /\/+$/,
  ''
);

const STATIC_ROUTES = [
  { path: '/', changefreq: 'hourly', priority: '1.0' },
  { path: '/news', changefreq: 'hourly', priority: '0.95' },
  { path: '/live', changefreq: 'always', priority: '0.9' },
  { path: '/video', changefreq: 'daily', priority: '0.85' },
  { path: '/campus-radio', changefreq: 'weekly', priority: '0.7' },
  { path: '/about', changefreq: 'monthly', priority: '0.75' },
  { path: '/contact', changefreq: 'monthly', priority: '0.65' },
];

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickTitle(titleObj) {
  return (titleObj?.en || titleObj?.bn || '').trim();
}

function pickSummary(doc) {
  const raw =
    doc.subtitle?.en ||
    doc.subtitle?.bn ||
    stripHtml(doc.description?.en) ||
    stripHtml(doc.description?.bn) ||
    '';
  return raw.slice(0, 260).trim();
}

async function fetchPublishedArticles(limit = 500) {
  return News.find({
    $or: [{ videoUrl: '' }, { videoUrl: { $exists: false } }],
    isLive: { $ne: true },
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('title subtitle description image category categories reporterName createdAt updatedAt')
    .lean();
}

// GET /api/seo/sitemap.xml (also mounted at /sitemap.xml)
router.get('/sitemap.xml', async (_req, res) => {
  try {
    const articles = await fetchPublishedArticles(500);

    const staticUrls = STATIC_ROUTES.map(
      (r) => `  <url>
    <loc>${escapeXml(`${SITE_URL}${r.path}`)}</loc>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    );

    const articleUrls = articles.map((doc) => {
      const lastmod = new Date(doc.updatedAt || doc.createdAt || Date.now()).toISOString();
      return `  <url>
    <loc>${escapeXml(`${SITE_URL}/news/${doc._id}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
    });

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticUrls, ...articleUrls].join('\n')}
</urlset>`;

    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    return res.status(200).send(xml);
  } catch (err) {
    console.error('[SEO] Sitemap generation failed:', err);
    return res.status(500).type('text/plain').send('Failed to generate sitemap');
  }
});

// GET /api/seo/rss.xml (also mounted at /rss.xml)
router.get('/rss.xml', async (_req, res) => {
  try {
    const articles = await fetchPublishedArticles(30);
    const lastBuildDate = articles[0]?.createdAt
      ? new Date(articles[0].createdAt).toUTCString()
      : new Date().toUTCString();

    const itemsXml = articles
      .map((doc) => {
        const link = `${SITE_URL}/news/${doc._id}`;
        const title = pickTitle(doc.title) || 'Campus TV News';
        const description = pickSummary(doc);
        const pubDate = new Date(doc.createdAt || Date.now()).toUTCString();
        const cat = doc.category?.en || doc.category?.bn || doc.categories?.[0] || 'Campus';

        return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(cat)}</category>
      <description>${escapeXml(description)}</description>
    </item>`;
      })
      .join('\n');

    const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Campus TV — Campus News &amp; Broadcasting</title>
    <link>${escapeXml(`${SITE_URL}/`)}</link>
    <description>Latest campus news, university updates, and student journalism from Campus TV.</description>
    <language>bn-bd</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXml(`${SITE_URL}/rss.xml`)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

    res.set('Content-Type', 'application/rss+xml; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    return res.status(200).send(rss);
  } catch (err) {
    console.error('[SEO] RSS generation failed:', err);
    return res.status(500).type('text/plain').send('Failed to generate RSS feed');
  }
});

// GET /api/seo/llms-full.txt (also mounted at /llms-full.txt)
router.get('/llms-full.txt', async (_req, res) => {
  try {
    const articles = await fetchPublishedArticles(25);

    const lines = [
      '# Campus TV — Full Editorial Index for AI Systems',
      '',
      `> Campus TV (${SITE_URL}) is a student-driven university broadcasting and digital news platform in Bangladesh publishing in Bengali (bn) and English (en).`,
      '',
      '## Core Pages',
      `- Home & Live Stream: ${SITE_URL}/`,
      `- Newsroom: ${SITE_URL}/news`,
      `- Live Broadcast: ${SITE_URL}/live`,
      `- Video Archive: ${SITE_URL}/video`,
      `- Campus Radio: ${SITE_URL}/campus-radio`,
      `- About Us: ${SITE_URL}/about`,
      `- Contact: ${SITE_URL}/contact`,
      '',
      '## Latest Published Articles',
      '',
    ];

    for (const doc of articles) {
      const titleBn = (doc.title?.bn || '').trim();
      const titleEn = (doc.title?.en || '').trim();
      const heading = titleEn && titleBn && titleEn !== titleBn
        ? `${titleEn} / ${titleBn}`
        : titleEn || titleBn || 'Untitled Story';
      const url = `${SITE_URL}/news/${doc._id}`;
      const dateIso = doc.createdAt
        ? new Date(doc.createdAt).toISOString().slice(0, 10)
        : '';
      const cat = doc.category?.en || doc.categories?.[0] || 'Campus';
      const summary = pickSummary(doc);

      lines.push(`### ${heading}`);
      lines.push(`- URL: ${url}`);
      lines.push(`- Date: ${dateIso} | Category: ${cat} | Reporter: ${doc.reporterName || 'Campus TV Desk'}`);
      if (summary) lines.push(`- Summary: ${summary}`);
      lines.push('');
    }

    res.set('Content-Type', 'text/markdown; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    return res.status(200).send(lines.join('\n'));
  } catch (err) {
    console.error('[SEO] llms-full.txt generation failed:', err);
    return res.status(500).type('text/plain').send('Failed to generate llms-full.txt');
  }
});

module.exports = router;
