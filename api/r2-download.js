import crypto from 'crypto';

const ACCOUNT_ID = '9bdc553abd184225fd2680777f16d062';
const BUCKET     = 'mangaverse-pdfs';
const PUBLIC_HOST = 'pub-f8fc4be6dfcb454eba8890357ce8f54f.r2.dev';
const ALLOWED_ORIGINS = [
  'https://mangaverse.top',
  'https://www.mangaverse.top',
  'https://mangaverse-one-lac.vercel.app',
];

const hmac = (key, data) => crypto.createHmac('sha256', key).update(data).digest();
const sha256hex = (d) => crypto.createHash('sha256').update(d).digest('hex');
const enc = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());

// رابط GET موقّع (مدته 10 دقائق) يطلب من R2 إرسال الملف كمرفق للتنزيل
function presignGet({ host, path, extraQuery, accessKeyId, secretAccessKey, amzDate, expires }) {
  const date = amzDate.slice(0, 8);
  const region = 'auto', service = 's3';
  const scope = `${date}/${region}/${service}/aws4_request`;
  const headers = { host };
  const signedHeaders = 'host';
  const canonicalHeaders = `host:${host}\n`;

  const query = {
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${accessKeyId}/${scope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(expires),
    'X-Amz-SignedHeaders': signedHeaders,
    ...extraQuery,
  };
  const canonicalQuery = Object.keys(query).sort().map((k) => `${enc(k)}=${enc(query[k])}`).join('&');
  const canonicalUri = path.split('/').map(enc).join('/');

  const canonicalRequest = ['GET', canonicalUri, canonicalQuery, canonicalHeaders, signedHeaders, 'UNSIGNED-PAYLOAD'].join('\n');
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha256hex(canonicalRequest)].join('\n');

  const kSigning = hmac(hmac(hmac(hmac('AWS4' + secretAccessKey, date), region), service), 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign).digest('hex');
  return `https://${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

export default async function handler(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { fileUrl, fileName } = req.body || {};
  if (typeof fileUrl !== 'string') return res.status(400).json({ error: 'fileUrl مطلوب' });

  // نقبل فقط روابط ملفات الموقع داخل مجلد pdfs/ بلا محاولة الخروج من المجلد
  let u;
  try { u = new URL(fileUrl); } catch (e) { return res.status(400).json({ error: 'رابط غير صالح' }); }
  if (u.host !== PUBLIC_HOST || !u.pathname.startsWith('/pdfs/') || u.pathname.includes('..')) {
    return res.status(400).json({ error: 'رابط غير مسموح' });
  }
  const key = decodeURIComponent(u.pathname.slice(1));

  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  if (!accessKeyId || !secretAccessKey) return res.status(500).json({ error: 'التخزين غير مُعدّ' });

  const safe = String(fileName || 'book.pdf').replace(/[\r\n"]/g, '').slice(0, 150);
  const disposition = `attachment; filename*=UTF-8''${encodeURIComponent(safe)}`;
  const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');

  const url = presignGet({
    host: `${ACCOUNT_ID}.r2.cloudflarestorage.com`,
    path: `/${BUCKET}/${key}`,
    extraQuery: { 'response-content-disposition': disposition },
    accessKeyId, secretAccessKey, amzDate, expires: 600,
  });
  return res.status(200).json({ url });
}
