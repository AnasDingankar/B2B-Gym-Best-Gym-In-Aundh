/* ==========================================================================
   B2B GYM — Production-ready static server + enquiry API (zero dependencies)
   Run: node server.js   (PORT env optional, default 3000)
   ========================================================================== */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const DATA_DIR = path.join(ROOT, 'data');
const DATA_FILE = path.join(DATA_DIR, 'enquiries.json');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon'
};

const send = (res, status, body, headers = {}) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
};

const readBody = req => new Promise((resolve, reject) => {
  let raw = '';
  req.on('data', chunk => {
    raw += chunk;
    if (raw.length > 16000) { reject(new Error('Payload too large')); req.destroy(); }
  });
  req.on('end', () => {
    try { resolve(raw ? JSON.parse(raw) : {}); } catch (_) { reject(new Error('Invalid JSON')); }
  });
  req.on('error', reject);
});

const isValidEmail = v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());
const cleanPhone = v => String(v || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  // Security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');

  if (req.method === 'POST' && url.pathname === '/api/enquiry') {
    try {
      const body = await readBody(req);
      const name = String(body.fullName || '').trim();
      const mobile = cleanPhone(body.mobile);
      if (name.length < 2 || !/^[6-9]\d{9}$/.test(mobile) || !isValidEmail(body.email)) {
        return send(res, 400, { ok: false, error: 'Please provide a valid name, 10-digit Indian mobile number and email.' });
      }
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const record = {
        id: crypto.randomUUID(),
        kind: body.kind === 'contact' ? 'contact' : 'membership',
        enquiryType: body.enquiryType || 'General',
        fullName: name.slice(0, 120),
        mobile,
        email: String(body.email || '').trim().slice(0, 160),
        fitnessGoal: String(body.fitnessGoal || '').slice(0, 120),
        program: String(body.program || '').slice(0, 120),
        preferredTime: String(body.preferredTime || '').slice(0, 80),
        message: String(body.message || '').slice(0, 1200),
        submittedAt: new Date().toISOString()
      };
      const existing = fs.existsSync(DATA_FILE) ? JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) : [];
      existing.push(record);
      fs.writeFileSync(DATA_FILE, JSON.stringify(existing, null, 2));
      return send(res, 201, { ok: true, id: record.id });
    } catch (err) {
      return send(res, 400, { ok: false, error: err.message || 'Could not process enquiry.' });
    }
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { ok: false, error: 'Method not allowed' });

  // Never serve server source or stored enquiry data
  const rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
  const safe = path.normalize(rel).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(ROOT, safe);
  if (!filePath.startsWith(ROOT) || safe.startsWith('/data') || safe === '/server.js' || safe.startsWith('/.git')) {
    return send(res, 403, { ok: false, error: 'Forbidden' });
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      // SPA-friendly fallback to index for unknown non-asset routes
      if (!path.extname(rel)) {
        return fs.createReadStream(path.join(ROOT, 'index.html'))
          .on('open', () => { res.writeHead(200, { 'Content-Type': MIME['.html'] }); })
          .pipe(res);
      }
      return send(res, 404, { ok: false, error: 'Not found' });
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=604800'
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`B2B Gym redesign running at http://${HOST}:${PORT}`);
});
