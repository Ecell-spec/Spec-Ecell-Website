const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');
const {randomUUID} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const os = require('node:os');
const local = require('../integration/test-registration.cjs');
const existing = process.argv.includes('--verify-existing');
const fresh = process.argv.includes('--live-website');
const live = existing || fresh;
const file = path.join(os.tmpdir(), randomUUID() + '.json');
const sheet = 'https://docs.google.com/spreadsheets/d/1X7giI7UxKuv0-0t6eooAAGQ5phs2Wu-B7gf9nWb1JNs/edit';
const url = 'https://script.google.com/macros/s/AKfycby_lkY3sOd5NmnM0CwqpTu1Enm2DIoAkAGQ4QTHSPdwRMk93UCnpXxXRIWthkT9zjMi/exec';
const secret = live ? process.env.STAGING_REGISTRATION_BRIDGE_SECRET : 'test-only';
const utc = fresh && process.argv.includes('--utc');
const admin = fresh && process.argv.includes('--admin');
const route = process.env.STAGING_TEST_ROUTE;
const secondSheet = 'https://docs.google.com/spreadsheets/d/1P_bjWJ177uOkSuY9pLog8xriZT0h3kHCc9E4A-xkhvw/edit';
const eventId = route ? 'staging-route-' + route : existing ? 'staging-qr-test' : utc ? 'staging-utc-test' : admin ? 'staging-admin-test' : 'staging-website-test';
const token = randomUUID();
Object.assign(process.env, {STAGING_SHEET_URL:sheet, STAGING_SECOND_SHEET_URL:secondSheet, STAGING_REGISTRATION_BRIDGE_URL:url,
  STAGING_REGISTRATION_BRIDGE_SECRET:secret, STAGING_EVENT_ID:eventId, STAGING_OPERATOR_TOKEN:token,
  STAGING_CONFIG_PATH:file});
const server = require('./local.cjs');
const qr = require('qrcode');
const emails = utc ? ['24bk5a6201@stpetershyd.com'] : ['24bk5a6201@stpetershyd.com','23bk1a6215@stpetershyd.com'];
const destination = route === 'b' ? secondSheet : sheet;
const event = {id:eventId,registrationSheetUrl:destination};
if (live && !secret) throw new Error('Missing staging credentials.');
if (!live) {
  local.context.STAGING_PROOF_FOLDER = '1LltHY69Sfg4OKFRFY8MGBB6kgj31fT40';
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../integration/staging-resources.gs'),'utf8'),local.context);
  local.context.PropertiesService.getScriptProperties = () => ({getProperty: key =>
    key === 'PROOF_FOLDER_ID' ? local.context.STAGING_PROOF_FOLDER : secret});
  local.context.formatStagingAttendance_ = event => {
    assert.equal(event.registrationSheetUrl,destination);
    return {gid: 12345};
  };
  global.fetch = async (_url, options) => Response.json(local.context.doPost({postData:{contents:options.body}}));
}
async function existingPass(email) {
  const response = await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({event,secret,action:'lookupSamplePass',email}),signal:AbortSignal.timeout(30000)});
  const data = await response.json();
  assert.ok(data.ok && data.pass);
  return qr.toBuffer(eventId + ':' + data.pass,{width:400});
}
async function run() {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
    const page = await browser.newPage();
    const address = 'http://127.0.0.1:' + server.address().port;
    const externalRequests = [];
    await page.route('**/*', route => {
      if (route.request().url().startsWith(address + '/')) return route.continue();
      externalRequests.push(route.request().url());
      return route.abort();
    });
    await page.goto(address + '/admin.html');
    await page.selectOption('#event', eventId);
    await page.fill('#token',token);
    if (route) {
      await page.fill('[name=sheetUrl]', route === 'a' ? secondSheet : sheet);
      await page.click('#admin button');
      await page.getByText('Use the approved workbook for this staging event.').waitFor();
      console.log('Wrong workbook rejected.');
    }
    await page.fill('[name=sheetUrl]',destination);
    await page.click('#admin button');
    await page.getByText('Staging sheet saved for this event.').waitFor();
    assert.equal(JSON.parse(fs.readFileSync(file))[eventId],destination);
    console.log('Admin saved staging sheet.');
    if (admin || route) {
      await page.click('#print button');
      await page.getByText('Print view ready.').waitFor();
      const href = await page.locator('#printLink').getAttribute('href');
      assert.ok(href.startsWith(destination + '?gid='));
      console.log('Print tab:',href);
    }
    const saved = new Set();
    if (fresh) {
      const response = await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({event,secret,action:'verifyWebsiteTest'}),signal:AbortSignal.timeout(30000)});
      const result = await response.json();
      assert.ok(result.ok);
      for (const row of result.rows) {
        assert.ok(emails.includes(row.email) && row.privateProof && row.sent && row.checkedIn);
        saved.add(row.email);
      }
    }
    const scannedTimes = new Map();
    for (const email of emails) {
      let png;
      if (existing || saved.has(email)) png = await existingPass(email);
      else {
        await page.selectOption('[name=email]',email);
        await page.fill('[name=fullName]','Synthetic participant');
        await page.setInputFiles('[name=proof]',{name:'synthetic.png',mimeType:'image/png',buffer:await qr.toBuffer('TEST ONLY')});
        const pending = page.waitForResponse(r => r.url() === address + '/register', {timeout:60000});
        await page.click('#register button');
        const registration = await (await pending).json();
        assert.equal(registration.emailSent,true,registration.error || 'Mail not accepted');
        console.log(email,'registered, QR email accepted, row',registration.row);
        await page.getByText('Registered. QR email sent.').waitFor();
        if (fresh) {
          png = Buffer.from(registration.qr, 'base64');
        } else {
          const msg = local.messages.at(-1);
          assert.equal(msg.to,email);
          assert.equal(msg.attachments,undefined);
          png = Buffer.from(msg.inlineImages.entryQR.bytes);
        }
      }
      await page.setInputFiles('#scanImage',{name:'entry.png',mimeType:'image/png',buffer:png});
      await page.getByText('QR read. Select Check in.').waitFor();
      const scan = async () => {
        const reply = page.waitForResponse(r => r.url() === address + '/attendance');
        await page.click('#scan button');
        return (await reply).json();
      };
      if (route) {
        await page.selectOption('#event',route === 'a' ? 'staging-route-b' : 'staging-route-a');
        await page.setInputFiles('#scanImage',{name:'entry.png',mimeType:'image/png',buffer:png});
        await page.getByText('QR read. Select Check in.').waitFor();
        const other = await scan();
        assert.ok(other.error);
        await page.selectOption('#event',eventId);
        await page.setInputFiles('#scanImage',{name:'entry.png',mimeType:'image/png',buffer:png});
        await page.getByText('QR read. Select Check in.').waitFor();
      }
      const first = await scan();
      assert.equal(first.status,existing || saved.has(email) ? 'already checked in' : 'checked in');
      const second = await scan();
      assert.equal(second.status,'already checked in');
      assert.equal(first.checkedInAt,second.checkedInAt);
      scannedTimes.set(email, first.checkedInAt);
      console.log(email,first.status,first.checkedInAt,'repeat timestamp matched');
    }
    if (fresh) {
      const response = await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({event,secret,action:'verifyWebsiteTest'}),signal:AbortSignal.timeout(30000)});
      const result = await response.json();
      assert.ok(result.ok && result.rows.length === emails.length);
      for (const row of result.rows) {
        assert.ok(emails.includes(row.email) && row.privateProof && row.sent && row.checkedIn);
        if (utc || admin) assert.equal(row.checkedInAt, scannedTimes.get(row.email));
        console.log(row);
      }
    }
    assert.ok(!externalRequests.some(url => /firebase|firestore|googleapis.*identitytoolkit/.test(url)));
    if (!live) {
      const rows = local.books.get(destination.split('/')[5]).get('Registrations '+eventId).rows;
      assert.equal(rows.length,3);
      assert.ok(rows.slice(1).every(r=>r[5] && r[6] && r[7]));
      assert.deepEqual(rows.slice(1).map(r=>r[1]), emails);
      assert.equal(local.uploads.length,3);
    }
  } finally {
    await browser.close();
    server.close();
    if (fs.existsSync(file)) fs.unlinkSync(file);
  }
}
run().catch(e=>{console.error(e.message);process.exitCode=1});
