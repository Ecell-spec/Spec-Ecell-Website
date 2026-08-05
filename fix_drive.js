const fs = require('fs');
let c = fs.readFileSync('site/js/admin.js', 'utf8');

const helper = `
// Automatically convert Google Drive view links to direct image links
function formatImageUrl(url) {
  if (!url) return '';
  const str = url.trim();
  const driveMatch = str.match(/\\/file\\/d\\/([a-zA-Z0-9_-]+)/) || str.match(/id=([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return 'https://drive.google.com/uc?export=view&id=' + driveMatch[1];
  }
  return str;
}
`;

if (!c.includes('function formatImageUrl')) {
  // Inject helper after const Loader
  c = c.replace(/const Loader = .*?;/, match => match + '\n\n' + helper);
  
  // Replace the image url parsing in forms
  c = c.replace(/bannerImage: form\.querySelector\('\\\[name="bannerImage"\\\]'\)\.value\.trim\(\)/g, "bannerImage: formatImageUrl(form.querySelector('[name=\"bannerImage\"]').value)");
  c = c.replace(/coverImage: form\.querySelector\('\\\[name="coverImage"\\\]'\)\.value\.trim\(\)/g, "coverImage: formatImageUrl(form.querySelector('[name=\"coverImage\"]').value)");
  c = c.replace(/photoUrl: form\.querySelector\('\\\[name="photoUrl"\\\]'\)\.value\.trim\(\)/g, "photoUrl: formatImageUrl(form.querySelector('[name=\"photoUrl\"]').value)");
  c = c.replace(/imageUrl: form\.querySelector\('\\\[name="imageUrl"\\\]'\)\.value\.trim\(\)/g, "imageUrl: formatImageUrl(form.querySelector('[name=\"imageUrl\"]').value)");
  c = c.replace(/setLogo"\)\.value\.trim\(\)/g, 'setLogo").value)');
  
  fs.writeFileSync('site/js/admin.js', c);
  console.log('Updated admin.js with formatImageUrl');
} else {
  console.log('Already updated');
}
