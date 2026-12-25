import crypto from 'crypto';

// إعدادات Cloudflare R2 (غير سرية). المفتاحان السريان في إعدادات Vercel فقط.
const ACCOUNT_ID  = '9bdc553abd184225fd2680777f16d062';
const BUCKET      = 'mangaverse-pdfs';
const PUBLIC_BASE = 'https://pub-f8fc4be6dfcb454eba8890357ce8f54f.r2.dev';
const MAX_SIZE    = 100 * 1024 * 1024; // 100MB

const ALLOWED_ORIGINS = [
  'https://mangaverse.top',
  'https://www.mangaverse.top',
  'https://mangaverse-one-lac.vercel.app',
];

// مفتاح Firebase العام (ظاهر أصلاً في صفحة الموقع) للتحقق من هوية المستخدم
const FIREBASE_API_KEY = 'AIzaSyAzRxV19fXvYjY_3LSmW2LVnIYrCbkaVOk';

const hmac = (key, data) => crypto.createHmac('sha256', key).update(data).digest();
const sha256hex = (d) => crypto.createHash('sha256').update(d).digest('hex');
const enc = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());

// توقيع رابط رفع مؤقت بصيغة AWS SigV4 (متوافقة مع R2)
function presign({ method, host, path, headers, accessKeyId, secretAccessKey, region, service, expires, amzDate }) {
  const date = amzDate.slice(0, 8);
  const scope = `${date}/${region}/${service}/aws4_request`;
  const allHeaders = { host, ...headers };
  const names = Object.keys(allHeaders).map((n) => n.toLowerCase()).sort();
  const signedHeaders = names.join(';');
  const canonicalHeaders = names.map((n) => `${n}:${String(allHeaders[n]).trim()}\n`).join('');

  const query = {
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${accessKeyId}/${scope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(expires),
    'X-Amz-SignedHeaders': signedHeaders,
  };
  const canonicalQuery = Object.keys(query).sort().map((k) => `${enc(k)}=${enc(query[k])}`).join('&');
  const canonicalUri = path.split('/').map(enc).join('/');

  const canonicalRequest = [method, canonicalUri, canonicalQuery, canonicalHeaders, signedHeaders, 'UNSIGNED-PAYLOAD'].join('\n');
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha256hex(canonicalRequest)].join('\n');

  const kDate = hmac('AWS4' + secretAccessKey, date);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign).digest('hex');

  return `https://${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

async function verifyFirebaseUser(req) {
  const h = req.headers.authorization || '';
  const idToken = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!idToken) return null;
  try {
    const r = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!r.ok) return null;
    const d = await r.json().catch(() => ({}));
    return d.users && d.users[0] ? d.users[0] : null;
  } catch (e) {
    return null;
  }
}

export default async function handler(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const user = await verifyFirebaseUser(req);
  if (!user) return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });

  // 401 حتى لا يلجأ المتصفح إلى طريقة الرفع الاحتياطية
  if (!user.emailVerified) return res.status(401).json({ error: 'فعّل بريدك الإلكتروني أولاً' });

  const { fileName, size, contentType } = req.body || {};
  if (typeof fileName !== 'string' || !fileName) {
    return res.status(400).json({ error: 'اسم الملف مطلوب' });
  }
  if (contentType !== 'application/pdf') {
    return res.status(400).json({ error: 'يُسمح برفع ملفات PDF فقط' });
  }
  if (!Number.isInteger(size) || !(size > 0) || size > MAX_SIZE) {
    return res.status(400).json({ error: 'حجم الملف غير مقبول (الحد 100MB)' });
  }

  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80);
  if (!/\.pdf$/i.test(safeName)) {
    return res.status(400).json({ error: 'يُسمح برفع ملفات PDF فقط' });
  }

  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  if (!accessKeyId || !secretAccessKey) {
    return res.status(500).json({ error: 'التخزين غير مُعدّ بعد' });
  }

  const key = `pdfs/${user.localId}/${Date.now()}_${safeName}`;
  const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');

  const uploadUrl = presign({
    method: 'PUT',
    host: `${ACCOUNT_ID}.r2.cloudflarestorage.com`,
    path: `/${BUCKET}/${key}`,
    // توقيع الحجم: يرفض R2 أي ملف يختلف حجمه عن المصرّح به
    headers: { 'content-type': 'application/pdf', 'content-length': String(size) },
    accessKeyId,
    secretAccessKey,
    region: 'auto',
    service: 's3',
    expires: 600,
    amzDate,
  });

  return res.status(200).json({ uploadUrl, publicUrl: `${PUBLIC_BASE}/${key}` });
}
