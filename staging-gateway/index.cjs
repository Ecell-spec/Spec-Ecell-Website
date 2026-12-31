const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const QRCode = require('qrcode');

const projectId = 'spec-e-cell-staging';
const deployedProject = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;
if (deployedProject && deployedProject !== projectId) {
  throw new Error('This gateway can only run in SPEC E-Cell Staging.');
}
initializeApp({ projectId });
const bridgeUrl = defineSecret('STAGING_REGISTRATION_BRIDGE_URL');
const bridgeSecret = defineSecret('STAGING_REGISTRATION_BRIDGE_SECRET');
const samples = new Set(['24bk5a6201@stpetershyd.com', '23bk1a6215@stpetershyd.com']);

async function getEvent(id) {
  if (id !== 'staging-qr-test') throw new HttpsError('invalid-argument', 'Unknown staging event.');
  const doc = await getFirestore().collection('events').doc(id).get();
  if (!doc.exists) throw new HttpsError('not-found', 'Publish the staging event first.');
  return { ...doc.data(), id };
}

async function bridge(event, action, payload) {
  const url = new URL(bridgeUrl.value());
  if (url.protocol !== 'https:' || url.hostname !== 'script.google.com' ||
      !/^\/macros\/s\/[\w-]+\/exec$/.test(url.pathname)) {
    throw new HttpsError('failed-precondition', 'Invalid staging bridge URL.');
  }
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, action, event, secret: bridgeSecret.value() }),
    signal: AbortSignal.timeout(20000),
  });
  const result = await response.json();
  if (!response.ok || !result.ok) throw new HttpsError('failed-precondition', 'Google operation failed.');
  return result;
}

exports.stagingRegistration = onCall({
  secrets: [bridgeUrl, bridgeSecret], maxInstances: 1,
}, async ({data, auth}) => {
  if (!auth || auth.token.email_verified !== true)
    throw new HttpsError('unauthenticated', 'Sign in with a verified staging account.');
  if (data?.action === 'register') {
    const email = String(auth.token.email || '').toLowerCase();
    const fullName = String(data.fullName || '').trim();
    if (!samples.has(email) || !fullName || fullName.length > 100)
      throw new HttpsError('invalid-argument', 'Use an approved staging participant and enter a name.');
    const proof = data.proof;
    if (proof && (typeof proof.base64 !== 'string' || proof.base64.length > 2800000))
      throw new HttpsError('invalid-argument', 'The proof image is too large.');
    const event = await getEvent(data.eventId);
    const result = await bridge(event, 'register', {
      registration: { email, fullName, customResponses: data.customResponses || {} }, proof,
    });
    const pass = result.pass;
    const qrPayload = event.id + ':' + pass;
    try {
      const qr = (await QRCode.toBuffer(qrPayload)).toString('base64');
      await bridge(event, 'sendPass', { pass, row: result.row, qr });
      return { pass, qrPayload, emailSent: true };
    } catch {
      return { pass, qrPayload, emailSent: false };
    }
  }
  if (data?.action === 'attendance') {
    if (auth.token.email !== 'ecell.spec@stpetershyd.com')
      throw new HttpsError('permission-denied', 'Only the staging organizer can check in.');
    const match = /^(staging-qr-test):([0-9a-f-]{36})$/i.exec(String(data.qrPayload || ''));
    if (!match) throw new HttpsError('invalid-argument', 'Invalid staging QR.');
    return bridge(await getEvent(match[1]), 'attendance', { pass: match[2] });
  }
  throw new HttpsError('invalid-argument', 'Unknown staging action.');
});
