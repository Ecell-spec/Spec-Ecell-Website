const fs = require('fs');
let text = fs.readFileSync('c:/Users/Dell/Downloads/Spec-Ecell-Website/site/js/admin.js', 'utf8');
text = text.split('alert(" Action failed: \\ + err.message);').join('alert("Action failed: " + err.message);');
fs.writeFileSync('c:/Users/Dell/Downloads/Spec-Ecell-Website/site/js/admin.js', text);
