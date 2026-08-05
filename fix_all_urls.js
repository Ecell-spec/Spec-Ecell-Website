const fs = require('fs');

// Fix all Google Drive URLs in Firestore
const projectId = 'e-cell-website-94d58';
const baseUrl = 'https://firestore.googleapis.com/v1/projects/' + projectId + '/databases/(default)/documents';

function convertUrl(url) {
  if (!url || url.includes('drive.google.com/thumbnail')) return null; // already fixed
  const driveMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || url.match(/id=([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return 'https://drive.google.com/thumbnail?sz=w1000&id=' + driveMatch[1];
  }
  return null;
}

async function fixCollection(collection, fieldName) {
  try {
    const res = await fetch(baseUrl + '/' + collection);
    const data = await res.json();
    if (!data.documents) { console.log(collection + ': no documents'); return; }
    
    for (const doc of data.documents) {
      const field = doc.fields[fieldName];
      if (field && field.stringValue) {
        const newUrl = convertUrl(field.stringValue);
        if (newUrl) {
          console.log('Fixing [' + collection + '] ' + doc.name.split('/').pop() + ' -> ' + newUrl);
          const patchBody = { fields: { ...doc.fields, [fieldName]: { stringValue: newUrl } } };
          const resp = await fetch('https://firestore.googleapis.com/v1/' + doc.name + '?updateMask.fieldPaths=' + fieldName, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patchBody)
          });
          const result = await resp.json();
          if (result.error) console.error('Error:', result.error.message);
          else console.log('  -> DONE');
        } else {
          console.log('Skipping [' + collection + '] ' + doc.name.split('/').pop() + ' (already correct or no drive link)');
        }
      }
    }
  } catch(e) { console.error(collection + ' error:', e.message); }
}

async function run() {
  console.log('=== Fixing all Google Drive URLs ===');
  await fixCollection('gallery', 'imageUrl');
  await fixCollection('team_members', 'photoUrl');
  await fixCollection('events', 'bannerImage');
  await fixCollection('blogs', 'coverImage');
  console.log('\n=== All done! ===');
}
run();
