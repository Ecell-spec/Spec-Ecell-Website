/* Place alongside registrations.gs. Invoke server-to-server only. */
function doPost(e) {
  const reply = result => ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
  try {
    const settings = PropertiesService.getScriptProperties();
    const secret = settings.getProperty('REGISTRATION_BRIDGE_SECRET');
    const body = JSON.parse(e.postData.contents);
    if (!secret || body.secret !== secret) return reply({ ok: false, code: 'unauthorized' });
    const event = stagingEvent_(body.event);
    if (!event || !/^[\w-]{1,90}$/.test(event.id || '')) return reply({ ok: false, code: 'invalid_event' });
    if (body.action === 'attendance') {
      if (typeof body.pass !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.pass))
        return reply({ ok: false, code: 'invalid_pass' });
      return reply({ ok: true, ...markEventAttendance_(event, body.pass) });
    }
    if (body.action === 'register') {
      if (!['Registration Open', 'Live'].includes(event.status))
        return reply({ ok: false, code: 'registration_closed' });
      if (!STAGING_EMAILS.includes(body.registration?.email)) return reply({ ok: false, code: 'invalid_participant' });
      const proof = event.isPaid ? registrationProof_(body.proof) : null;
      return reply({ ok: true, ...saveEventRegistration_(event, body.registration, proof) });
    }
    if (body.action === 'lookupSamplePass') {
      if (!STAGING_EMAILS.includes(body.email)) return reply({ ok: false, code: 'invalid_participant' });
      const tab = eventSheet_(event);
      const count = tab.getLastRow() - 1;
      const found = count > 0 && tab.getRange(2, 2, count, 1).createTextFinder(body.email).matchEntireCell(true).findNext();
      if (!found) return reply({ ok: false, code: 'missing_registration' });
      const row = found.getRow();
      return reply({ ok: true, row, pass: tab.getRange(row, 1).getValue() });
    }
    if (body.action === 'sendPass') {
      if (!Number.isSafeInteger(body.row) || body.row < 2 || !/^[0-9a-f-]{36}$/i.test(body.pass || ''))
        return reply({ ok: false, code: 'invalid_pass' });
      const qr = registrationProof_({ mime: 'image/png', base64: body.qr });
      sendRegistrationPass_(event, body.row, qr, body.pass, body.resend === true);
      return reply({ ok: true });
    }
    return reply({ ok: false, code: 'invalid_action' });
  } catch (err) {
    console.error('Registration bridge failed', err.name);
    return reply({ ok: false, code: 'operation_failed' });
  }
}

function registrationProof_(file) {
  const base64 = file && file.base64;
  if (typeof base64 !== 'string' || base64.length > 2800000 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) throw new Error('Invalid image.');
  const bytes = Utilities.base64Decode(base64);
  const png = [137,80,78,71,13,10,26,10].every((byte, i) => (bytes[i] & 255) === byte);
  const jpeg = [255,216,255].every((byte, i) => (bytes[i] & 255) === byte);
  if (!((png && file.mime === 'image/png') || (jpeg && file.mime === 'image/jpeg')))
    throw new Error('Invalid image type.');
  return Utilities.newBlob(bytes, file.mime);
}
