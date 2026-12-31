/* Apps Script server functions. Call only from authenticated server handlers.
 * event is the authoritative Firestore event, never the browser payload.
 * The registration handler supplies a validated payment proof blob when required.
 */
function eventSheet_(event) {
  const id = /^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)\/edit$/.exec(event.registrationSheetUrl || '');
  if (!id || !/^[\w-]{1,90}$/.test(event.id)) throw new Error('Event spreadsheet setup is incomplete.');
  const book = SpreadsheetApp.openById(id[1]);
  const name = 'Registrations ' + event.id;
  return book.getSheetByName(name) || book.insertSheet(name);
}

function withRegistrationLock_(operation) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const result = operation();
    SpreadsheetApp.flush();
    return result;
  } finally {
    lock.releaseLock();
  }
}

function sheetText_(value) {
  const text = String(value ?? '').slice(0, 2000);
  return /^[\s]*[=+@-]/.test(text) ? "'" + text : text;
}

function saveEventRegistration_(event, input, proofBlob) {
  return withRegistrationLock_(() => {
    const email = String(input.email || '').trim().toLowerCase();
    if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email)) throw new Error('Enter a valid email.');
    if (event.isPaid && !proofBlob) throw new Error('Payment proof is required.');
    const tab = eventSheet_(event);
    const fields = [...new Set((event.customFields || []).map(field => 'Answer: ' + field.label))];
    const fixed = ['Pass', 'Email', 'Name', 'Registered at', 'Payment status', 'Proof link', 'Checked in at', 'Email sent at'];
    if (!tab.getLastRow()) {
      tab.appendRow(fixed);
      tab.setFrozenRows(1);
    }
    const headers = tab.getRange(1, 1, 1, tab.getLastColumn()).getValues()[0];
    if (fixed.some((label, index) => headers[index] !== label)) throw new Error('Registration sheet headers were changed.');
    const newFields = fields.filter(field => !headers.includes(field));
    if (newFields.length) {
      const required = headers.length + newFields.length;
      if (required > tab.getMaxColumns()) tab.insertColumnsAfter(tab.getMaxColumns(), required - tab.getMaxColumns());
      tab.getRange(1, headers.length + 1, 1, newFields.length).setValues([newFields]);
      headers.push(...newFields);
    }
    const count = tab.getLastRow() - 1;
    const emails = count ? tab.getRange(2, 2, count, 1).getDisplayValues().flat() : [];
    if (emails.includes(email)) throw new Error('Already registered for this event.');
    if (Number(event.maxParticipants) > 0 && count >= Number(event.maxParticipants)) throw new Error('Event is full.');
    const pass = Utilities.getUuid();
    let proofUrl = '';
    if (event.isPaid) {
      const folderId = PropertiesService.getScriptProperties().getProperty('PROOF_FOLDER_ID');
      if (!folderId) throw new Error('Payment proof storage is not configured.');
      const file = Drive.Files.create(
        { name: pass, parents: [folderId] },
        proofBlob,
        { fields: 'id,webViewLink' }
      );
      const permissions = Drive.Permissions.list(file.id, { fields: 'permissions(id,type,role),nextPageToken' });
      if (permissions.nextPageToken) throw new Error('Could not verify proof privacy.');
      for (const permission of permissions.permissions) {
        if (permission.type === 'domain' || permission.type === 'anyone') Drive.Permissions.remove(file.id, permission.id);
      }
      const verified = Drive.Permissions.list(file.id, { fields: 'permissions(role),nextPageToken' });
      if (verified.nextPageToken || verified.permissions.some(permission => permission.role !== 'owner'))
        throw new Error('Proof must be owner-only.');
      proofUrl = file.webViewLink || 'https://drive.google.com/open?id=' + file.id;
    }
    const responses = input.customResponses || {};
    tab.appendRow([pass, sheetText_(email), sheetText_(input.fullName), new Date(),
      event.isPaid ? 'Payment unverified' : 'Free event', proofUrl, '', '',
      ...headers.slice(fixed.length).map(label => sheetText_(responses[label.slice(8)]))]);
    return { pass, row: tab.getLastRow() };
  });
}

function sendRegistrationPass_(event, row, qrBlob, expectedPass) {
  withRegistrationLock_(() => {
    const tab = eventSheet_(event);
    const [pass, email, , , status, , , sent] = tab.getRange(row, 1, 1, 8).getValues()[0];
    if (pass !== expectedPass || !email) throw new Error('Registration row changed.');
    if (sent) return;
    MailApp.sendEmail({
      to: email,
      subject: 'SPEC E-Cell entry pass: ' + event.title,
      body: 'Show the attached entry QR at check-in. Pass: ' + pass + '\nPayment status: ' + status,
      attachments: [qrBlob.setName('entry-qr.png')]
    });
    tab.getRange(row, 8).setValue(new Date());
  });
}

function markEventAttendance_(event, pass) {
  return withRegistrationLock_(() => {
    const tab = eventSheet_(event);
    const count = tab.getLastRow() - 1;
    if (count < 1) return { status: 'invalid' };
    const match = tab.getRange(2, 1, count, 1).createTextFinder(pass).matchEntireCell(true).findNext();
    if (!match) return { status: 'invalid' };
    const cell = tab.getRange(match.getRow(), 7);
    const previous = cell.getValue();
    if (previous) return { status: 'already checked in', checkedInAt: previous };
    const now = new Date();
    cell.setValue(now);
    return { status: 'checked in', checkedInAt: now };
  });
}
