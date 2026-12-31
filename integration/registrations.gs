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
      if (folderId !== STAGING_PROOF_FOLDER || Drive.Files.get(folderId, { fields: 'shared' }).shared !== false)
        throw new Error('Proof folder is not private.');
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
      if (verified.nextPageToken || verified.permissions.length !== 1 || verified.permissions.some(permission => permission.role !== 'owner'))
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

function sendRegistrationPass_(event, row, qrBlob, expectedPass, resend) {
  withRegistrationLock_(() => {
    const tab = eventSheet_(event);
    const [pass, email, name, , status, , , sent] = tab.getRange(row, 1, 1, 8).getValues()[0];
    if (pass !== expectedPass || !email) throw new Error('Registration row changed.');
    if (sent && !resend) return;
    const escape = value => String(value ?? '').replace(/[&<>"']/g, ch =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
    const payment = status === 'Payment unverified'
      ? 'We received your payment proof. Your entry pass is active while the team verifies your payment.'
      : 'This event has no registration fee.';
    const title = String(event.title).replace(/[\r\n]+/g, ' ').trim();
    const qr = qrBlob.setName('SPEC-ECell-entry-pass.png');
    MailApp.sendEmail({
      to: email,
      name: 'SPEC E-Cell',
      subject: 'Your entry pass | ' + title,
      body: 'Hi ' + name + ',\n\nYou are registered for ' + title +
        '. Show the QR in this email at check-in.\n\n' +
        payment + '\n\nSee you there,\nSPEC E-Cell',
      htmlBody: `
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5efea;font-family:Arial,sans-serif;color:#261c1d">
          <tr><td align="center" style="padding:24px 12px">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#fff;border:1px solid #e1d4cf;border-radius:14px">
              <tr><td style="padding:24px;background:#7a212a;color:#fff;border-radius:13px 13px 0 0">
                <p style="margin:0 0 12px;font-size:12px;font-weight:bold;letter-spacing:2px">SPEC E-CELL</p>
                <h1 style="margin:0;font:30px Georgia,serif">Your entry pass</h1>
              </td></tr>
              <tr><td style="padding:24px;font-size:15px;line-height:1.55">
                <p style="margin:0 0 8px">Hi ${escape(name)},</p>
                <p style="margin:0 0 18px">You’re registered for <strong>${escape(title)}</strong>.</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e1d4cf;border-radius:10px">
                  <tr><td align="center" style="padding:18px">
                    <img src="cid:entryQR" width="200" height="200" alt="Your event check-in QR code" style="display:block;background:#fff;max-width:100%;height:auto">
                    <p style="margin:12px 0 0;font-weight:bold">Show this QR at check-in</p>
                    <p style="margin:3px 0 0;font-size:13px;color:#54464a">Save a screenshot if you’ll be offline.</p>
                  </td></tr>
                </table>
                <p style="margin:18px 0 0;padding:12px;background:#f8f0ea;border-radius:8px"><strong>Payment status:</strong> ${escape(payment)}</p>
                <p style="margin:18px 0 0;color:#54464a">See you there,<br><strong>SPEC E-Cell</strong><br>St. Peter’s Engineering College</p>
              </td></tr>
            </table>
          </td></tr>
        </table>`,
      inlineImages: { entryQR: qr },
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
    // Store UTC as text so Sheets cannot reinterpret the time in its own timezone.
    const now = new Date().toISOString();
    cell.setNumberFormat('@').setValue(now);
    return { status: 'checked in', checkedInAt: now };
  });
}
