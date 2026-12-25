export const config = {
  api: {
    bodyParser: {
      sizeLimit: '60mb',
    },
  },
};

// المواقع المسموح لها باستدعاء هذه الواجهة من المتصفح
const ALLOWED_ORIGINS = [
  'https://mangaverse.top',
  'https://www.mangaverse.top',
  'https://mangaverse-one-lac.vercel.app',
];

// مفتاح Firebase العام (ظاهر أصلاً في صفحة الموقع) للتحقق من هوية المستخدم
const FIREBASE_API_KEY = 'AIzaSyAzRxV19fXvYjY_3LSmW2LVnIYrCbkaVOk';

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

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // لا رفع إلا لمستخدم مسجّل الدخول
  const user = await verifyFirebaseUser(req);
  if (!user) {
    return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
  }

  // 401 حتى يطابق سلوك r2-sign
  if (!user.emailVerified) {
    return res.status(401).json({ error: 'فعّل بريدك الإلكتروني أولاً' });
  }

  try {
    const { fileName, fileBase64 } = req.body || {};

    if (typeof fileName !== 'string' || typeof fileBase64 !== 'string' || !fileName || !fileBase64) {
      return res.status(400).json({ error: 'fileName و fileBase64 مطلوبان' });
    }

    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80);
    if (!/\.pdf$/i.test(safeName)) {
      return res.status(400).json({ error: 'يُسمح برفع ملفات PDF فقط' });
    }

    // التأكد أن المحتوى PDF فعلاً (يبدأ بـ %PDF)
    const head = Buffer.from(fileBase64.slice(0, 16), 'base64').toString('latin1');
    if (!head.startsWith('%PDF')) {
      return res.status(400).json({ error: 'الملف ليس PDF صالحاً' });
    }

    const GH_TOKEN  = process.env.GITHUB_TOKEN;
    const GH_OWNER  = 'younesouakka900-droid';
    const GH_REPO   = 'mangaverse-pdf';
    const GH_BRANCH = 'main';

    if (!GH_TOKEN) {
      return res.status(500).json({ error: 'GITHUB_TOKEN غير موجود' });
    }

    const uniqueName = `${Date.now()}_${safeName}`;
    const path = `files/${uniqueName}`;

    const ghRes = await fetch(
      `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/contents/${path}`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `token ${GH_TOKEN}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: `رفع: ${uniqueName}`,
          content: fileBase64,
          branch: GH_BRANCH,
        }),
      }
    );

    if (!ghRes.ok) {
      return res.status(500).json({ error: 'فشل الرفع' });
    }

    const cdnUrl = `https://mangaverse-one-lac.vercel.app/api/pdf-proxy?file=${uniqueName}`;
    return res.status(200).json({ url: cdnUrl });

  } catch (err) {
    return res.status(500).json({ error: 'خطأ غير متوقع' });
  }
}
