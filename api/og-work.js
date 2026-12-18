// api/og-work.js — يعيد صفحة صغيرة بوسوم المعاينة (عنوان/وصف/صورة) لكل عمل
// تُستخدم فقط عند طلب روابط /work/<id> من واتساب وفيسبوك وتويتر وتلغرام ومحركات البحث.
const PROJECT = 'mangaverse-69f6b';
const API_KEY = 'AIzaSyAzRxV19fXvYjY_3LSmW2LVnIYrCbkaVOk'; // مفتاح الويب العام نفسه المستخدم في الموقع
const SITE = 'https://www.mangaverse.top';
const FALLBACK_IMG = 'https://raw.githubusercontent.com/younesouakka900-droid/%D8%B9%D8%A7%D9%84%D9%85-%D8%A7%D9%84%D9%85%D8%A7%D9%86%D8%AC%D8%A7/main/og-image.jpg';

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function smallImage(url) {
  if (!url || !/^https:\/\//i.test(url)) return FALLBACK_IMG;
  // Cloudinary: صورة أخف وبصيغة JPG حتى تظهر المعاينة بسرعة
  if (url.includes('res.cloudinary.com') && url.includes('/upload/') && !url.includes('/upload/c_')) {
    return url.replace('/upload/', '/upload/c_limit,w_700,q_auto,f_jpg/');
  }
  return url;
}

module.exports = async (req, res) => {
  const id = String((req.query && req.query.id) || '').replace(/[^A-Za-z0-9_-]/g, '');
  let title = 'MangaVerse | عالمك لقراءة المانجا والقصص المصورة';
  let desc = 'عالم المانجا والروايات في مكان واحد! آلاف الأعمال من مبدعين عرب — اقرأ وانشر مجاناً';
  let image = FALLBACK_IMG;

  if (id) {
    try {
      const r = await fetch(
        `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/works/${id}?key=${API_KEY}`
      );
      if (r.ok) {
        const f = (await r.json()).fields || {};
        const g = k => (f[k] && f[k].stringValue) || '';
        if (g('title')) title = g('title') + ' — MangaVerse';
        if (g('desc')) desc = g('desc').replace(/\s+/g, ' ').trim().slice(0, 200);
        image = smallImage(g('coverUrl'));
      }
    } catch (e) { /* نبقى على القيم الافتراضية */ }
  }

  const url = `${SITE}/work/${id}`;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(`<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="UTF-8">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="index,follow">
<meta property="og:site_name" content="MangaVerse">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(image)}">
</head><body>
<h1>${esc(title)}</h1>
<p>${esc(desc)}</p>
<img src="${esc(image)}" alt="${esc(title)}" width="300">
<p><a href="${esc(url)}">${esc(title)}</a></p>
</body></html>`);
};
