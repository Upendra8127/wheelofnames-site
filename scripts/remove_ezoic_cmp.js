const fs = require('fs');
const path = require('path');

const targetFiles = [
    'index.html',
    'about-us.html',
    'disclaimer.html',
    'privacy-policy.html',
    'terms-and-conditions.html'
];

let totalCleaned = 0;

targetFiles.forEach(relPath => {
    const fullPath = path.resolve(__dirname, '..', relPath);
    if (!fs.existsSync(fullPath)) return;
    
    let content = fs.readFileSync(fullPath, 'utf8');
    const original = content;
    
    // Remove gatekeeper CMP and ezojs scripts
    content = content.replace(/\s*<script async="" src="https:\/\/cmp\.gatekeeperconsent\.com\/min\.js" data-cfasync="false"><\/script>/g, '');
    content = content.replace(/\s*<script async="" src="https:\/\/the\.gatekeeperconsent\.com\/cmp\.min\.js" data-cfasync="false"><\/script>/g, '');
    content = content.replace(/\s*<script async="" src="https:\/\/www\.ezojs\.com\/ezoic\/sa\.min\.js"><\/script>/g, '');
    content = content.replace(/\s*<script>window\.ezstandalone = window\.ezstandalone \|\| {}; ezstandalone\.cmd = ezstandalone\.cmd \|\| \[\];<\/script>/g, '');
    
    if (content !== original) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Cleaned Ezoic/CMP from ${relPath}`);
        totalCleaned++;
    }
});

console.log(`Total files cleaned: ${totalCleaned}`);
