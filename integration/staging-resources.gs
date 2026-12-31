const STAGING_EVENTS = ['staging-qr-test', 'staging-website-test', 'staging-utc-test', 'staging-admin-test'];
const STAGING_SHEET_URL = 'https://docs.google.com/spreadsheets/d/1X7giI7UxKuv0-0t6eooAAGQ5phs2Wu-B7gf9nWb1JNs/edit';
const STAGING_PROOF_FOLDER = '1LltHY69Sfg4OKFRFY8MGBB6kgj31fT40';
const STAGING_EMAILS = ['24bk5a6201@stpetershyd.com', '23bk1a6215@stpetershyd.com'];

function stagingEvent_(supplied) {
  if (!STAGING_EVENTS.includes(supplied?.id) || supplied.registrationSheetUrl !== STAGING_SHEET_URL)
    throw new Error('Staging resources only.');
  return {
    id: supplied.id, registrationSheetUrl: STAGING_SHEET_URL,
    title: ({
      'staging-website-test': 'SPEC E-Cell website test',
      'staging-utc-test': 'SPEC E-Cell UTC scanner test',
      'staging-admin-test': 'SPEC E-Cell admin workflow test',
    })[supplied.id] || 'SPEC E-Cell staging test', status: 'Registration Open', isPaid: true,
    maxParticipants: 2,
  };
}

function initializeStagingProofFolder() {
  const folder = Drive.Files.get(STAGING_PROOF_FOLDER, {
    fields: 'shared,capabilities/canAddChildren',
  });
  if (folder.shared !== false || !folder.capabilities.canAddChildren)
    throw new Error('Expected a restricted writable staging folder.');
  PropertiesService.getScriptProperties().setProperty('PROOF_FOLDER_ID', STAGING_PROOF_FOLDER);
}
