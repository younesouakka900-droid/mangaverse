// يجلب ملف RSS من جهة الخادم (بديل موثوق عن وسيط allorigins الذي يتعطل كثيراً)
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const raw = req.query.url;
  let u;
  try { u = new URL(typeof raw === 'string' ? raw : ''); } catch (e) {
    return res.status(400).json({ error: 'رابط غير صالح' });
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return res.status(400).json({ error: 'رابط غير صالح' });
  if (/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.|\[?::1)/i.test(u.hostname)) {
    return res.status(400).json({ error: 'رابط غير مسموح' });
  }

  try {
    const r = await fetch(u.toString(), {
      redirect: 'follow',
      headers: { 'User-Agent': 'MangaVerse/1.0 (+https://mangaverse.top)', 'Accept': 'application/rss+xml, application/xml, text/xml, */*' },
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) return res.status(502).json({ error: 'تعذّر جلب الملف (' + r.status + ')' });
    const text = await r.text();
    if (text.length > 5 * 1024 * 1024) return res.status(413).json({ error: 'الملف كبير جداً' });
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600');
    return res.status(200).send(text);
  } catch (e) {
    return res.status(502).json({ error: 'تعذّر الاتصال بالمصدر' });
  }
}
