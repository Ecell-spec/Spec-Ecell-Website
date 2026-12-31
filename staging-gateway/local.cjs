const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { timingSafeEqual } = require('node:crypto');
const QRCode = require('qrcode');

const { STAGING_SHEET_URL, STAGING_SECOND_SHEET_URL, STAGING_REGISTRATION_BRIDGE_URL, STAGING_REGISTRATION_BRIDGE_SECRET, STAGING_OPERATOR_TOKEN } = process.env;
const allowed = new Set(['24bk5a6201@stpetershyd.com', '23bk1a6215@stpetershyd.com']);
const sheet = /^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+\/edit$/.test(STAGING_SHEET_URL || '');
const bridgeUrl = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(STAGING_REGISTRATION_BRIDGE_URL || '');
if (!sheet || !bridgeUrl || !STAGING_REGISTRATION_BRIDGE_SECRET || !STAGING_OPERATOR_TOKEN) {
  throw new Error('Configure the dedicated staging sheet, Apps Script URL and both server-side tokens.');
}
const events = ['staging-qr-test', 'staging-website-test', 'staging-utc-test', 'staging-admin-test', 'staging-route-a', 'staging-route-b'];
const defaultEventId = process.env.STAGING_EVENT_ID || 'staging-admin-test';
if (!events.includes(defaultEventId)) throw new Error('Unknown test event.');
const configPath = process.env.STAGING_CONFIG_PATH;
if (!configPath) throw new Error('Configure private staging storage.');
const readConfig = () => fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath)) : {};
const operatorToken = Buffer.from('Bearer ' + STAGING_OPERATOR_TOKEN);
async function invoke(event, action, fields) {
  const response = await fetch(STAGING_REGISTRATION_BRIDGE_URL, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...fields, action, event, secret: STAGING_REGISTRATION_BRIDGE_SECRET }),
    signal: AbortSignal.timeout(20000),
  });
  const result = await response.json();
  if (!response.ok || !result.ok) throw new Error('Staging Google bridge rejected the operation.');
  return result;
}

const server = http.createServer(async (req, res) => {
  const reply = (status, result) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(result));
  };
  if (req.method === 'GET' && ['/', '/admin.html'].includes(req.url)) {
    const original = fs.readFileSync(path.join(__dirname, '../site/admin.html'), 'utf8');
    const head = original.slice(0, original.indexOf('</head>')).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    const preview = fs.readFileSync(path.join(__dirname, 'preview.html'), 'utf8').split('<body>')[1];
    res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; connect-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src data:"});
    return res.end(head + '</head><body>' + preview);
  }
  if (req.method === 'GET' && req.url === '/jsqr.js') {
    res.writeHead(200, {'Content-Type':'text/javascript'});
    return res.end(fs.readFileSync(require.resolve('jsqr')));
  }
  const auth = Buffer.from(req.headers.authorization || '');
  if (auth.length !== operatorToken.length || !timingSafeEqual(auth, operatorToken))
    return reply(401, { error: 'Operator authorization required.' });
  if (req.method !== 'POST' || !['/register', '/attendance', '/retry-email', '/configure', '/print'].includes(req.url))
    return reply(404, { error: 'Unknown route.' });
  try {
    let length = 0;
    const chunks = [];
    for await (const chunk of req) {
      length += chunk.length;
      if (length > 2900000) return reply(413, { error: 'Proof is too large.' });
      chunks.push(chunk);
    }
    const data = JSON.parse(Buffer.concat(chunks));
    const eventId = data.eventId || defaultEventId;
    if (!events.includes(eventId)) return reply(400, {error: 'Unknown staging event.'});
    const config = readConfig();
    const target = eventId === 'staging-route-b' ? STAGING_SECOND_SHEET_URL : STAGING_SHEET_URL;
    if (!/^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+\/edit$/.test(target || ''))
      return reply(409, {error: 'Configure the approved workbook for this staging event.'});
    const event = {id:eventId, registrationSheetUrl:config[eventId] === target ? target : null};
    if (req.url === '/configure') {
      const sheet = String(data.sheetUrl || '').trim().split(/[?#]/, 1)[0];
      if (sheet !== target) return reply(400, {error: 'Use the approved workbook for this staging event.'});
      config[eventId] = sheet;
      fs.writeFileSync(configPath, JSON.stringify(config), {mode: 0o600});
      return reply(200, {configured: true});
    }
    if (!event.registrationSheetUrl) return reply(409, {error: 'Save the staging event sheet first.'});
    if (req.url === '/print') {
      const result = await invoke(event, 'formatAttendance', {});
      return reply(200, {printUrl: event.registrationSheetUrl + '?gid=' + encodeURIComponent(result.gid)});
    }
    if (req.url === '/attendance') {
      const [id, pass, extra] = String(data.qrPayload || '').split(':');
      if (id !== eventId || extra !== undefined || !/^[0-9a-f-]{36}$/i.test(pass || ''))
        return reply(400, {error: 'Invalid staging QR.'});
      return reply(200, await invoke(event, 'attendance', { pass }));
    }
    let pass;
    let row;
    if (req.url === '/retry-email') {
      ({ pass, row } = data);
      if (!/^[0-9a-f-]{36}$/i.test(pass || '') || !Number.isSafeInteger(row) || row < 2)
        return reply(400, { error: 'Invalid saved staging pass.' });
    } else {
      if (!allowed.has(data.email) || typeof data.fullName !== 'string' ||
          !data.fullName.trim() || data.fullName.length > 100 || !data.proof)
        return reply(400, { error: 'Use an approved participant, a test name and a synthetic proof.' });
      ({ pass, row } = await invoke(event, 'register', {
        registration: { email: data.email, fullName: data.fullName }, proof: data.proof,
      }));
    }
    const qrPayload = event.id + ':' + pass;
    try {
      const qr = (await QRCode.toBuffer(qrPayload, {width: 400})).toString('base64');
      await invoke(event, 'sendPass', { pass, row, qr });
      return reply(200, { pass, row, qrPayload, qr, emailSent: true });
    } catch {
      return reply(200, { pass, row, qrPayload, emailSent: false });
    }
  } catch (error) {
    console.error('Staging:', error.message);
    return reply(502, { error: 'The staging request could not complete.' });
  }
});
if (require.main === module) server.listen(8793, '127.0.0.1', () => console.log('Staging gateway listening on loopback port 8793.'));
module.exports = server;
