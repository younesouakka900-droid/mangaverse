// api/sitemap.js — يولّد sitemap.xml تلقائيًا من أعمال المنصة
const PROJECT = 'mangaverse-69f6b';
const API_KEY = 'AIzaSyAzRxV19fXvYjY_3LSmW2LVnIYrCbkaVOk';
const SITE = 'https://www.mangaverse.top';

module.exports = async (req, res) => {
  const urls = [
    `<url><loc>${SITE}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>`,
    `<url><loc>${SITE}/about</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>`
  ];
  try {
    let token = '';
    for (let page = 0; page < 10; page++) {
      const u = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/works`
        + `?pageSize=300&mask.fieldPaths=title&key=${API_KEY}` + (token ? `&pageToken=${encodeURIComponent(token)}` : '');
      const r = await fetch(u);
      if (!r.ok) break;
      const j = await r.json();
      (j.documents || []).forEach(d => {
        const id = d.name.split('/').pop();
        if (!/^[A-Za-z0-9_-]+$/.test(id)) return;
        const last = (d.updateTime || '').slice(0, 10);
        urls.push(`<url><loc>${SITE}/work/${id}</loc>${last ? `<lastmod>${last}</lastmod>` : ''}<priority>0.7</priority></url>`);
      });
      token = j.nextPageToken || '';
      if (!token) break;
    }
  } catch (e) { /* نُرجع الصفحة الرئيسية على الأقل */ }
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`);
};
