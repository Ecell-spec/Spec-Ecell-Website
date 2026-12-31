const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const books = new Map();
const messages = [];
const uploads = [];
const makeTab = () => {
  const rows = [];
  return {
    rows,
    appendRow: row => rows.push([...row]),
    setFrozenRows() {},
    getLastRow: () => rows.length,
    getMaxColumns: () => 26,
    getLastColumn: () => rows[0].length,
    getRange(row, col, height = 1, width = 1) {
      const values = () => rows.slice(row - 1, row - 1 + height).map(r =>
        Array.from({ length: width }, (_, i) => r[col - 1 + i] ?? ''));
      return {
        getValues: values,
        getDisplayValues: values,
        setNumberFormat() { return this; },
        getValue: () => values()[0][0],
        setValue: value => { rows[row - 1][col - 1] = value; },
        setValues: ([values]) => values.forEach((value, i) => { rows[row - 1][col - 1 + i] = value; }),
        createTextFinder: term => ({matchEntireCell: () => ({ findNext() {
          const i = values().findIndex(([value]) => value === term);
          return i < 0 ? null : {getRow: () => row + i};
        }})}),
      };
    },
  };
};
const context = vm.createContext({
  SpreadsheetApp: {flush() {}, openById(id) {
    if (!books.has(id)) books.set(id, new Map());
    const tabs = books.get(id);
    return {getSheetByName: name => tabs.get(name), insertSheet(name) {
      const tab = makeTab();
      tabs.set(name, tab);
      return tab;
    }};
  }},
  MailApp: {sendEmail: message => messages.push(message)},
  STAGING_PROOF_FOLDER: "test-private-folder",
  Drive: {Files: {get: () => ({shared:false}), create(metadata, blob) {
    uploads.push({id: metadata.parents[0], blob});
    return {id: 'proof', webViewLink: 'https://drive.example.test/private-proof'};
  }}, Permissions: {list: () => ({permissions:[{role:'owner'}]})}},
  PropertiesService: {getScriptProperties: () => ({getProperty: key => ({
    REGISTRATION_BRIDGE_SECRET: 'test-only', PROOF_FOLDER_ID: 'test-private-folder',
  })[key]})},
  LockService: {getScriptLock: () => ({waitLock() {}, releaseLock() {}})},
  Utilities: {
    getUuid: require('node:crypto').randomUUID,
    base64Decode: value => Buffer.from(value, 'base64'),
    newBlob: (bytes, mime) => ({bytes, mime, copyBlob() { return this; }, setName(name) { this.name = name; return this; }}),
  },
  ContentService: {MimeType: {JSON: 'json'}, createTextOutput: value => ({
    setMimeType: () => JSON.parse(value),
  })},
  stagingEvent_: event => event,
  STAGING_EMAILS: ['participant@example.test'],
  console,
});
for (const file of ['registrations.gs','bridge.gs']) vm.runInContext(fs.readFileSync(__dirname + '/' + file, 'utf8'), context);
module.exports = {context, books, messages, uploads};
const event = {id:'synthetic', title:'Test Event', status:'Registration Open', isPaid:true,
  registrationSheetUrl:'https://docs.google.com/spreadsheets/d/test-workbook/edit',
  customFields:[{label:'Team'}]};
const send = (body, secret = 'test-only') => context.doPost({
  postData: {contents: JSON.stringify({event, secret, ...body})},
});
const image = Buffer.from([137,80,78,71,13,10,26,10]).toString('base64');
const row = send({action:'register', registration:{email:'participant@example.test', fullName:'Example Participant',
  customResponses:{Team:'Example Team'}}, proof:{base64:image,mime:'image/png'}});
assert.equal(row.ok, true);
assert.equal(uploads[0].id, 'test-private-folder');
const tab = books.get('test-workbook').get('Registrations synthetic');
assert.equal(tab.rows[1][4], 'Payment unverified');
assert.equal(tab.rows[1][8], 'Example Team');
assert.equal(send({action:'sendPass',pass:row.pass,row:row.row,qr:image}).ok, true);
assert.equal(messages[0].attachments, undefined);
assert.ok(messages[0].inlineImages.entryQR);
assert.equal(messages[0].to, 'participant@example.test');
assert.equal(send({action:'attendance',pass:row.pass}, 'wrong').code, 'unauthorized');
assert.equal(send({action:'attendance',pass:row.pass,event:{...event,
  registrationSheetUrl:'https://docs.google.com/spreadsheets/d/other-workbook/edit'}}).status, 'invalid');
assert.equal(send({action:'attendance',pass:row.pass}).status, 'checked in');
const time = tab.rows[1][6];
assert.ok(time);
assert.equal(send({action:'attendance',pass:row.pass}).status, 'already checked in');
assert.equal(tab.rows[1][6], time);
console.log('Synthetic paid registration, proof, email request, event isolation and repeat scan passed.');
